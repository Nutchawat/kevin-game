import { useEffect, useRef, useState } from 'react';
import { sfxTap, sfxPop, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import { getImage } from '../imageRegistry';
import { JIGSAW_CATEGORIES, CATEGORY_ICON, jigCatLabel } from '../mascots';
import CritterIcon from '../components/CritterIcon';

const COLORS = ['#123524', '#E14A3B', '#FFC93C', '#2FA365', '#4FA6D8', '#7C5CFF', '#FF9ECF', '#8B5E34', '#FFFFFF'];

// A small always-fun "Favorites" category, kept separate from the
// illustrated categories so it isn't mixed into every one of them.
const FAVORITE_ITEMS = [
  { kind: 'emoji', id: '⭐', label: 'Star' },
  { kind: 'emoji', id: '❤️', label: 'Heart' },
  { kind: 'emoji', id: '✨', label: 'Sparkle' },
  { kind: 'emoji', id: '🌈', label: 'Rainbow' },
  { kind: 'emoji', id: '☀️', label: 'Sun' },
  { kind: 'emoji', id: '🌸', label: 'Flower' },
];
const STAMP_CATEGORIES = [
  { id: 'favorites', items: FAVORITE_ITEMS },
  ...JIGSAW_CATEGORIES,
];
// Four brush sizes share one "size" concept across draw/erase/stamp modes —
// picking a size sets both the stroke width and how big a placed sticker is.
const BRUSH_SIZES = [
  { width: 5, dot: 10, stamp: 40 },
  { width: 9, dot: 15, stamp: 56 },
  { width: 14, dot: 20, stamp: 76 },
  { width: 20, dot: 26, stamp: 100 },
];
const BRUSH_SIZE_LABEL_KEYS = ['drawBrushXSmall', 'drawBrushSmall', 'drawBrushMedium', 'drawBrushLarge'];
const CANVAS_BG = '#FFFDF6';

// Portrait scene backgrounds a child can draw on top of, prepared at
// src/assets/draw-room/<id>.jpg — see legacy-static/draw-room for sources.
const BACKGROUNDS = [
  { id: 'forest', label: 'Forest' },
  { id: 'deep-forest', label: 'Deep Forest' },
  { id: 'beach', label: 'Beach' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'lake', label: 'Lake' },
  { id: 'sky', label: 'Sky' },
  { id: 'mountain', label: 'Mountain' },
  { id: 'valcano', label: 'Volcano' },
  { id: 'farm', label: 'Farm' },
  { id: 'city', label: 'City' },
  { id: 'room', label: 'Room' },
  { id: 'night-sky', label: 'Night Sky' },
  { id: 'space', label: 'Space' },
];

function stampInfoFor(item) {
  if (item.kind === 'critter') return { emoji: item.emoji, url: getImage(item.cat, item.id) };
  return { emoji: item.id, url: null };
}

export default function DrawGame() {
  const { t } = useLang();
  const wrapRef = useRef(null);
  // Two stacked canvases: bgCanvas holds the picked scene (or plain paper),
  // fgCanvas is transparent and holds the child's strokes/stamps. Keeping
  // them separate lets the eraser punch real holes (destination-out) that
  // reveal the scene underneath instead of painting a flat white patch.
  const bgCanvasRef = useRef(null);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const modeRef = useRef('draw');
  const colorRef = useRef(COLORS[1]);
  const lineWidthRef = useRef(BRUSH_SIZES[0].width);
  const stampSizeRef = useRef(BRUSH_SIZES[0].stamp);
  const stampRef = useRef(null); // { emoji, url } for the currently selected stamp
  const stampImagesRef = useRef({}); // url -> preloaded Image
  const backgroundImagesRef = useRef({}); // id -> preloaded Image
  const backgroundIdRef = useRef(null);
  const drawingRef = useRef(false);

  const [activeColorIdx, setActiveColorIdx] = useState(1);
  const [activeSize, setActiveSize] = useState(BRUSH_SIZES[0].width);
  const [eraseActive, setEraseActive] = useState(false);
  const [activeStamp, setActiveStamp] = useState(null); // the picked item, for the trigger button preview
  const [stampCategory, setStampCategory] = useState('favorites');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [backgroundId, setBackgroundId] = useState(null); // null = plain paper
  const [bgPickerOpen, setBgPickerOpen] = useState(false);

  const cat = STAMP_CATEGORIES.find((c) => c.id === stampCategory) || STAMP_CATEGORIES[0];
  const stampItems = cat.items;

  useEffect(() => {
    cat.items.forEach((item) => {
      if (item.kind !== 'critter') return;
      const url = getImage(item.cat, item.id);
      if (url && !stampImagesRef.current[url]) {
        const img = new Image();
        img.src = url;
        stampImagesRef.current[url] = img;
      }
    });
  }, [cat]);

  // Preload every background once so switching (or the initial draw) never
  // shows a blank flash while the image is still in flight.
  useEffect(() => {
    BACKGROUNDS.forEach((b) => {
      const url = getImage('draw-room', b.id);
      if (url && !backgroundImagesRef.current[b.id]) {
        const img = new Image();
        img.onload = () => { if (backgroundIdRef.current === b.id) fitBgCanvas(); };
        img.src = url;
        backgroundImagesRef.current[b.id] = img;
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function fitBgCanvas() {
    const canvas = bgCanvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const img = backgroundId && backgroundImagesRef.current[backgroundId];
    if (img && img.complete && img.naturalWidth > 0) {
      // "cover" fit: crop to fill the canvas without distorting the scene.
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const sw = w / scale, sh = h / scale;
      const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      ctx.fillStyle = CANVAS_BG;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function fitFgCanvas() {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctxRef.current = ctx;
  }

  // Switching (or first picking) a background also clears the drawing —
  // old strokes drawn for a different scene would land in odd places.
  useEffect(() => {
    fitBgCanvas();
    fitFgCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backgroundId]);

  // The canvas fills whatever space the flex layout gives it (see .draw-page
  // in index.css) rather than a fixed height, so re-fit whenever that
  // computed size actually changes (first layout, resize, orientation).
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => {
      fitBgCanvas();
      fitFgCanvas();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pos(e) {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function handlePointerDown(e) {
    ensureAudio();
    try { canvasRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const ctx = ctxRef.current;
    const p = pos(e);
    if (modeRef.current === 'stamp' && stampRef.current) {
      ctx.globalCompositeOperation = 'source-over';
      const { emoji, url } = stampRef.current;
      const img = url && stampImagesRef.current[url];
      const stampSize = stampSizeRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, p.x - stampSize / 2, p.y - stampSize / 2, stampSize, stampSize);
      } else {
        ctx.font = `${stampSize}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, p.x, p.y);
      }
      sfxPop();
      return;
    }
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function handlePointerMove(e) {
    if (!drawingRef.current) return;
    const ctx = ctxRef.current;
    const p = pos(e);
    ctx.lineWidth = lineWidthRef.current;
    if (modeRef.current === 'erase') {
      // Punches a real hole in the (transparent) drawing layer, revealing
      // whatever scene sits on the background layer underneath.
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = colorRef.current;
    }
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function endStroke() {
    if (drawingRef.current) {
      drawingRef.current = false;
      sfxTap();
    }
  }

  function pickColor(c, idx) {
    ensureAudio(); sfxTap();
    colorRef.current = c;
    modeRef.current = 'draw';
    stampRef.current = null;
    setActiveColorIdx(idx);
    setEraseActive(false);
    setActiveStamp(null);
  }
  function pickSize(sizeOpt) {
    ensureAudio(); sfxTap();
    lineWidthRef.current = sizeOpt.width;
    stampSizeRef.current = sizeOpt.stamp;
    setActiveSize(sizeOpt.width);
  }
  function pickEraser() {
    ensureAudio(); sfxTap();
    modeRef.current = 'erase';
    stampRef.current = null;
    setEraseActive(true);
    setActiveStamp(null);
  }
  function pickStamp(item) {
    ensureAudio(); sfxTap();
    modeRef.current = 'stamp';
    stampRef.current = stampInfoFor(item);
    setActiveStamp(item);
    setPickerOpen(false);
  }
  function selectStampCategory(id) {
    ensureAudio(); sfxTap();
    setStampCategory(id);
  }
  function pickBackground(id) {
    ensureAudio(); sfxTap();
    backgroundIdRef.current = id;
    setBackgroundId(id);
    setBgPickerOpen(false);
  }
  function clearBoard() {
    ensureAudio(); sfxPop();
    fitFgCanvas();
  }

  // Flattens the scene + drawing layers into one image and hands it to the
  // OS share sheet (lets a child's parent pick "Save Image") where
  // supported, falling back to a plain file download otherwise.
  async function saveDrawing() {
    ensureAudio(); sfxTap();
    const bg = bgCanvasRef.current;
    const fg = canvasRef.current;
    if (!bg || !fg) return;
    const out = document.createElement('canvas');
    out.width = fg.width;
    out.height = fg.height;
    const ctx = out.getContext('2d');
    ctx.drawImage(bg, 0, 0, out.width, out.height);
    ctx.drawImage(fg, 0, 0, out.width, out.height);
    out.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'my-drawing.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch {
          // user cancelled, or share failed — fall through to a plain download
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-drawing.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  return (
    <div className="draw-page">
      <div className="draw-canvas-wrap" ref={wrapRef}>
        <canvas ref={bgCanvasRef} className="draw-bg-canvas" />
        <canvas
          ref={canvasRef}
          className="draw-fg-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onPointerLeave={endStroke}
        />
      </div>
      <div className="draw-sidebar">
        <button
          className={`side-btn${bgPickerOpen ? ' active' : ''}`}
          onClick={() => { ensureAudio(); sfxTap(); setBgPickerOpen(true); }}
          aria-label={t('drawBackground')}
        >
          🖼️
        </button>
        <button
          className="side-btn"
          onClick={() => { ensureAudio(); sfxTap(); setPickerOpen(true); }}
          aria-label={t('drawStickers')}
        >
          {activeStamp
            ? (activeStamp.kind === 'critter'
              ? <CritterIcon item={{ slug: activeStamp.id, label: activeStamp.label, emoji: activeStamp.emoji, category: activeStamp.cat }} size={26} />
              : <span style={{ fontSize: 22 }}>{activeStamp.id}</span>)
            : <span style={{ fontSize: 22 }}>🏷️</span>}
        </button>

        <div className="side-divider" />

        {BRUSH_SIZES.map((sizeOpt, idx) => (
          <button
            key={sizeOpt.width}
            className={`side-btn${activeSize === sizeOpt.width ? ' active' : ''}`}
            onClick={() => pickSize(sizeOpt)}
            aria-label={t(BRUSH_SIZE_LABEL_KEYS[idx])}
          >
            <span className="brush-dot" style={{ width: sizeOpt.dot, height: sizeOpt.dot }} />
          </button>
        ))}
        <button
          className={`side-btn${eraseActive ? ' active' : ''}`}
          onClick={pickEraser}
          aria-label={t('drawEraser')}
        >
          <span style={{ fontSize: 22 }}>🧹</span>
        </button>

        <div className="side-divider" />

        <button className="side-btn" onClick={clearBoard} aria-label={t('drawClear')}>
          <span style={{ fontSize: 22 }}>✨</span>
        </button>
        <button className="side-btn" onClick={saveDrawing} aria-label={t('drawSave')}>
          <span style={{ fontSize: 22 }}>📷</span>
        </button>

        <div className="side-divider" />

        <div className="side-colors">
          {COLORS.map((c, idx) => (
            <button
              key={c}
              className={`side-swatch${activeColorIdx === idx ? ' active' : ''}`}
              style={{ background: c }}
              onClick={() => pickColor(c, idx)}
            />
          ))}
        </div>
      </div>

      {pickerOpen && (
        <div className="sticker-sheet-scrim" onClick={() => setPickerOpen(false)}>
          <div className="sticker-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sticker-sheet-header">
              <span className="sticker-sheet-title">{t('drawStickers')}</span>
              <button className="icon-btn" onClick={() => setPickerOpen(false)} aria-label={t('backMenu')}>✕</button>
            </div>
            <div className="tool-row sticker-sheet-cats">
              {STAMP_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  className={`chip chip-cat${stampCategory === c.id ? ' active' : ''}`}
                  onClick={() => selectStampCategory(c.id)}
                >
                  <span className="chip-cat-icon">{CATEGORY_ICON[c.id]}</span>
                  <span className="chip-cat-label">{jigCatLabel(c.id, t)}</span>
                </button>
              ))}
            </div>
            <div className="sticker-sheet-grid">
              {stampItems.map((item) => (
                <button
                  key={item.id}
                  className={`chip-stamp${activeStamp && activeStamp.id === item.id ? ' active' : ''}`}
                  onClick={() => pickStamp(item)}
                >
                  {item.kind === 'critter'
                    ? <CritterIcon item={{ slug: item.id, label: item.label, emoji: item.emoji, category: item.cat }} size={76} />
                    : <span style={{ fontSize: 52 }}>{item.id}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {bgPickerOpen && (
        <div className="sticker-sheet-scrim" onClick={() => setBgPickerOpen(false)}>
          <div className="sticker-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sticker-sheet-header">
              <span className="sticker-sheet-title">{t('drawBackground')}</span>
              <button className="icon-btn" onClick={() => setBgPickerOpen(false)} aria-label={t('backMenu')}>✕</button>
            </div>
            <div className="bg-sheet-grid">
              <button
                className={`chip-bg chip-bg-plain${!backgroundId ? ' active' : ''}`}
                onClick={() => pickBackground(null)}
              >
                <span style={{ fontSize: 30 }}>📄</span>
              </button>
              {BACKGROUNDS.map((b) => {
                const url = getImage('draw-room', b.id);
                return (
                  <button
                    key={b.id}
                    className={`chip-bg${backgroundId === b.id ? ' active' : ''}`}
                    onClick={() => pickBackground(b.id)}
                  >
                    {url && <img src={url} alt={b.label} draggable={false} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
