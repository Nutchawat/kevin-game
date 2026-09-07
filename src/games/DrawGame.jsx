import { useEffect, useRef, useState } from 'react';
import { sfxTap, sfxPop, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import { getImage } from '../imageRegistry';
import { JIGSAW_ITEMS } from '../mascots';
import CritterIcon from '../components/CritterIcon';

const COLORS = ['#123524', '#E14A3B', '#FFC93C', '#2FA365', '#4FA6D8', '#7C5CFF', '#FF9ECF', '#8B5E34', '#FFFFFF'];

// A small always-fun set of extras, shown first in the sticker row.
const FAVORITE_ITEMS = [
  { kind: 'emoji', id: '⭐', label: 'Star' },
  { kind: 'emoji', id: '❤️', label: 'Heart' },
  { kind: 'emoji', id: '✨', label: 'Sparkle' },
  { kind: 'emoji', id: '🌈', label: 'Rainbow' },
  { kind: 'emoji', id: '☀️', label: 'Sun' },
  { kind: 'emoji', id: '🌸', label: 'Flower' },
];
// Kids preferred hunting through one long list over hopping between
// category tabs, so every sticker is shown flattened in a single row.
const STAMP_ITEMS = [...FAVORITE_ITEMS, ...JIGSAW_ITEMS];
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
// How many undo steps to keep. Each step snapshots the whole drawing layer,
// so this is capped rather than unbounded to keep memory in check.
const MAX_HISTORY = 25;
// A sticker "drag" shorter than this (px) is treated as a no-op tap rather
// than a move, so a plain tap on a sticker doesn't burn an undo step.
const DRAG_THRESHOLD = 3;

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
  { id: 'snow', label: 'Snow' },
  { id: 'spring', label: 'Spring' },
  { id: 'waterfall', label: 'Waterfall' },
  { id: 'rooftop', label: 'Rooftop' },
  { id: 'pirate-ship', label: 'Pirate Ship' },
  { id: 'house-candy', label: 'Candy House' },
  { id: 'christmas-village', label: 'Christmas Village' },
  { id: 'halloween', label: 'Halloween' },
  { id: 'shopping-mall', label: 'Shopping Mall' },
];

export default function DrawGame() {
  const { t } = useLang();
  const wrapRef = useRef(null);
  // Two stacked canvases: bgCanvas holds the picked scene (or plain paper),
  // fgCanvas is transparent and holds the child's brush/eraser strokes.
  // Stickers are NOT baked into either canvas — they're plain DOM elements
  // stacked on top (see `stickers` state below), so each one can be
  // individually hit-tested for dragging without any pixel math.
  const bgCanvasRef = useRef(null);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const modeRef = useRef('draw');
  const colorRef = useRef(COLORS[1]);
  const lineWidthRef = useRef(BRUSH_SIZES[2].width);
  const stampSizeRef = useRef(BRUSH_SIZES[2].stamp);
  const stampRef = useRef(null); // the currently armed sticker item, for the next single tap
  const stampImagesRef = useRef({}); // url -> preloaded Image, used only when flattening for save
  const backgroundImagesRef = useRef({}); // id -> preloaded Image
  const backgroundIdRef = useRef(null);
  const drawingRef = useRef(false);
  const strokeHistoryPushedRef = useRef(false); // guards against an empty tap eating an undo step
  const stickerUidRef = useRef(0);
  const historyRef = useRef([]); // stack of { imageData, stickers } snapshots taken before each change
  const dragRef = useRef(null); // in-flight sticker drag: { uid, pointerId, startX, startY, origX, origY, moved }
  const stripRef = useRef(null);
  const stripDragRef = useRef(null); // in-flight mouse drag-to-scroll on the sticker strip
  const lastWrapSizeRef = useRef({ w: 0, h: 0 }); // last size resetBoard actually ran for

  const [activeColorIdx, setActiveColorIdx] = useState(1);
  const [activeSize, setActiveSize] = useState(BRUSH_SIZES[2].width);
  const [eraseActive, setEraseActive] = useState(false);
  const [activeStamp, setActiveStamp] = useState(null); // the sticker armed for the next single placement
  const [stickers, setStickers] = useState([]); // placed stickers: { ...item, uid, x, y, size }
  const [backgroundId, setBackgroundId] = useState(null); // null = plain paper
  const [bgPickerOpen, setBgPickerOpen] = useState(false);
  // With 100+ stickers flattened into one row, most are off-screen until the
  // child scrolls — this tracks whether there's more to the right so a
  // fade can hint at it (otherwise the row just looks like it ends).
  const [canScrollStrip, setCanScrollStrip] = useState(false);

  function updateStripScrollState() {
    const el = stripRef.current;
    if (!el) return;
    setCanScrollStrip(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
  }

  // Touch already scrolls the strip natively; a mouse has no equivalent
  // horizontal gesture (no trackpad/shift+wheel assumed), so click-and-drag
  // scrolls it manually. Only mouse pointers take this path — touch/pen
  // pointers fall through to the browser's native scrolling untouched.
  function handleStripPointerDown(e) {
    if (e.pointerType !== 'mouse') return;
    const el = stripRef.current;
    if (!el) return;
    stripDragRef.current = { pointerId: e.pointerId, startX: e.clientX, startScrollLeft: el.scrollLeft, moved: false };
    // Deliberately NOT capturing the pointer yet: capturing here would
    // retarget the eventual click to this container instead of whichever
    // sticker button sits under the pointer, breaking plain clicks. Capture
    // only kicks in once movement past the threshold confirms a real drag.
  }
  function handleStripPointerMove(e) {
    const d = stripDragRef.current;
    const el = stripRef.current;
    if (!d || !el || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      d.moved = true;
      try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
    if (d.moved) el.scrollLeft = d.startScrollLeft - dx;
  }
  function handleStripPointerUp(e) {
    const d = stripDragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    stripDragRef.current = null;
    if (d.moved) {
      // Swallow the click that would otherwise fire on whichever sticker
      // button the mouse happens to be over, so a drag never accidentally
      // arms a sticker.
      document.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    }
  }

  useEffect(() => {
    updateStripScrollState();
    window.addEventListener('resize', updateStripScrollState);
    return () => window.removeEventListener('resize', updateStripScrollState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Preload every sticker image once so saving the drawing can flatten
  // stickers onto the export canvas without waiting on an <img> load.
  useEffect(() => {
    STAMP_ITEMS.forEach((item) => {
      if (item.kind !== 'critter') return;
      const url = getImage(item.cat, item.id);
      if (url && !stampImagesRef.current[url]) {
        const img = new Image();
        img.src = url;
        stampImagesRef.current[url] = img;
      }
    });
  }, []);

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

  // Resets the whole board: repaints both canvases at the current size and
  // drops any placed stickers + undo history (old snapshots would no longer
  // match the canvas's new pixel dimensions anyway).
  function resetBoard() {
    fitBgCanvas();
    fitFgCanvas();
    setStickers([]);
    historyRef.current = [];
    const wrap = wrapRef.current;
    if (wrap) lastWrapSizeRef.current = { w: wrap.clientWidth, h: wrap.clientHeight };
  }

  // Switching (or first picking) a background also resets the board — old
  // strokes/stickers drawn for a different scene would land in odd places.
  useEffect(() => {
    resetBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backgroundId]);

  // The canvas fills whatever space the flex layout gives it (see .draw-page
  // in index.css) rather than a fixed height, so re-fit whenever that
  // computed size actually changes (first layout, orientation). Guarded by
  // an actual width/height comparison — some browsers fire ResizeObserver
  // for reflows that don't change the box size at all, and a spurious reset
  // here would wipe a child's whole drawing for no visible reason.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (w === lastWrapSizeRef.current.w && h === lastWrapSizeRef.current.h) return;
      resetBoard();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pos(e) {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // Snapshots the drawing layer + placed stickers so `undo` can step back
  // to exactly this point. Call this BEFORE making a change.
  function pushHistory() {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current.push({ imageData, stickers });
    if (historyRef.current.length > MAX_HISTORY) historyRef.current.shift();
  }

  function undo() {
    if (historyRef.current.length === 0) return;
    ensureAudio(); sfxPop();
    const entry = historyRef.current.pop();
    const ctx = ctxRef.current;
    if (ctx) ctx.putImageData(entry.imageData, 0, 0);
    setStickers(entry.stickers);
  }

  function handlePointerDown(e) {
    ensureAudio();
    try { canvasRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const ctx = ctxRef.current;
    const p = pos(e);
    if (modeRef.current === 'stamp' && stampRef.current) {
      pushHistory();
      const item = stampRef.current;
      const newSticker = { ...item, uid: ++stickerUidRef.current, x: p.x, y: p.y, size: stampSizeRef.current };
      setStickers((prev) => [...prev, newSticker]);
      sfxPop();
      // Placing a sticker is a single-shot action: hand control straight
      // back to the brush so the next tap doesn't stack another sticker.
      modeRef.current = 'draw';
      stampRef.current = null;
      setActiveStamp(null);
      setEraseActive(false);
      return;
    }
    drawingRef.current = true;
    strokeHistoryPushedRef.current = false;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function handlePointerMove(e) {
    if (!drawingRef.current) return;
    if (!strokeHistoryPushedRef.current) {
      // Only snapshot once the stroke actually draws something, so a plain
      // tap-and-release doesn't waste an undo step.
      pushHistory();
      strokeHistoryPushedRef.current = true;
    }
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

  function handleStickerPointerDown(e, uid) {
    // Stop this from bubbling to the canvas underneath — landing on a
    // sticker should start a drag, never a brush stroke.
    e.stopPropagation();
    ensureAudio();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const sticker = stickers.find((s) => s.uid === uid);
    if (!sticker) return;
    pushHistory();
    dragRef.current = {
      uid,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: sticker.x,
      origY: sticker.y,
      moved: false,
    };
  }

  function handleStickerPointerMove(e) {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    d.moved = true;
    const nx = d.origX + dx;
    const ny = d.origY + dy;
    setStickers((prev) => prev.map((s) => (s.uid === d.uid ? { ...s, x: nx, y: ny } : s)));
  }

  function handleStickerPointerUp(e) {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (d.moved) {
      sfxTap();
    } else {
      // Nothing actually moved — drop the speculative snapshot taken on
      // pointer-down so a plain tap doesn't burn an undo step.
      historyRef.current.pop();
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
    stampRef.current = item;
    setActiveStamp(item);
  }
  function pickBackground(id) {
    ensureAudio(); sfxTap();
    backgroundIdRef.current = id;
    setBackgroundId(id);
    setBgPickerOpen(false);
  }

  // Flattens the scene + drawing layers + placed stickers into one image and
  // saves it straight to the device. Deliberately NOT using the OS share
  // sheet: it interrupts a child mid-play, and on mobile it can resize the
  // viewport (browser chrome hiding/showing), which used to spuriously
  // trigger the resize-driven resetBoard above and wipe the drawing.
  function saveDrawing() {
    ensureAudio(); sfxTap();
    const bg = bgCanvasRef.current;
    const fg = canvasRef.current;
    if (!bg || !fg) return;
    const dpr = window.devicePixelRatio || 1;
    const out = document.createElement('canvas');
    out.width = fg.width;
    out.height = fg.height;
    const ctx = out.getContext('2d');
    ctx.drawImage(bg, 0, 0, out.width, out.height);
    ctx.drawImage(fg, 0, 0, out.width, out.height);
    // Stickers are stored in CSS-pixel coordinates (matching the live,
    // dpr-transformed canvas), so scale by dpr before drawing them onto
    // this untransformed, device-pixel-sized export canvas.
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    stickers.forEach((s) => {
      const url = s.kind === 'critter' ? getImage(s.cat, s.id) : null;
      const img = url && stampImagesRef.current[url];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      } else {
        ctx.font = `${s.size}px serif`;
        ctx.fillText(s.emoji || s.id, s.x, s.y);
      }
    });
    ctx.restore();
    out.toBlob((blob) => {
      if (!blob) return;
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
      <div className="draw-main">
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
          {stickers.map((s) => (
            <div
              key={s.uid}
              className="draw-sticker"
              style={{ left: s.x, top: s.y, width: s.size, height: s.size }}
              onPointerDown={(e) => handleStickerPointerDown(e, s.uid)}
              onPointerMove={handleStickerPointerMove}
              onPointerUp={handleStickerPointerUp}
              onPointerCancel={handleStickerPointerUp}
            >
              {s.kind === 'critter'
                ? <CritterIcon item={{ slug: s.id, label: s.label, emoji: s.emoji, category: s.cat }} size={s.size} />
                : <span style={{ fontSize: s.size * 0.82 }}>{s.id}</span>}
            </div>
          ))}
        </div>
        <div className="draw-sidebar">
          <button
            className={`side-btn${bgPickerOpen ? ' active' : ''}`}
            onClick={() => { ensureAudio(); sfxTap(); setBgPickerOpen(true); }}
            aria-label={t('drawBackground')}
          >
            🖼️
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

          <button className="side-btn" onClick={undo} aria-label={t('drawUndo')}>
            <span style={{ fontSize: 22 }}>↩️</span>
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
      </div>

      <div className="draw-sticker-strip-wrap">
        <div
          className="draw-sticker-strip"
          role="group"
          aria-label={t('drawStickers')}
          ref={stripRef}
          onScroll={updateStripScrollState}
          onPointerDown={handleStripPointerDown}
          onPointerMove={handleStripPointerMove}
          onPointerUp={handleStripPointerUp}
          onPointerCancel={handleStripPointerUp}
        >
          {STAMP_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`chip-stamp-sm${activeStamp && activeStamp.id === item.id ? ' active' : ''}`}
              onClick={() => pickStamp(item)}
            >
              {item.kind === 'critter'
                ? <CritterIcon item={{ slug: item.id, label: item.label, emoji: item.emoji, category: item.cat }} size={80} />
                : <span style={{ fontSize: 60 }}>{item.id}</span>}
            </button>
          ))}
        </div>
        {canScrollStrip && <div className="draw-sticker-strip-more" aria-hidden="true" />}
      </div>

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
