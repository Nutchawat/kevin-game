import { useMemo, useRef, useState } from 'react';
import { shuffle } from '../utils';
import { JIGSAW_CATEGORIES, CATEGORY_ICON, pictureDataUrl, pictureLabel, jigCatLabel } from '../mascots';
import { getImage } from '../imageRegistry';
import CritterIcon from '../components/CritterIcon';
import { sfxTap, sfxGood, sfxOops, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import Celebration from '../components/Celebration';

function JigsawPiece({ id, row, col, tile, full, bg, onPlace }) {
  const ref = useRef(null);
  const dragging = useRef(false);
  const activePointerId = useRef(null);
  const start = useRef({ x: 0, y: 0 });

  function onPointerDown(e) {
    if (dragging.current) return;
    ensureAudio();
    dragging.current = true;
    activePointerId.current = e.pointerId;
    start.current = { x: e.clientX, y: e.clientY };
    const el = ref.current;
    try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    el.style.transition = 'none';
    el.style.pointerEvents = 'none';
    el.classList.add('dragging');
  }

  function onPointerMove(e) {
    if (!dragging.current || e.pointerId !== activePointerId.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    ref.current.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
  }

  function springBack() {
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform .25s ease';
    el.style.transform = 'translate(0,0)';
    setTimeout(() => { if (el) el.style.transition = ''; }, 260);
  }

  function endDrag(e, isCancel) {
    if (!dragging.current || e.pointerId !== activePointerId.current) return;
    dragging.current = false;
    activePointerId.current = null;
    const el = ref.current;
    el.classList.remove('dragging');
    const dropTarget = (!isCancel && e.clientX != null) ? document.elementFromPoint(e.clientX, e.clientY) : null;
    el.style.pointerEvents = '';
    const slot = dropTarget && dropTarget.closest && dropTarget.closest('.jig-slot');
    if (slot && !slot.classList.contains('filled')) {
      if (parseInt(slot.dataset.index, 10) === id) {
        sfxGood();
        el.style.transition = 'none';
        el.style.transform = 'none';
        onPlace(id);
      } else {
        sfxOops();
        slot.classList.add('wrong');
        setTimeout(() => slot.classList.remove('wrong'), 400);
        springBack();
      }
    } else {
      springBack();
    }
  }

  function onLostPointerCapture(e) {
    if (!dragging.current || e.pointerId !== activePointerId.current) return;
    dragging.current = false;
    activePointerId.current = null;
    const el = ref.current;
    el.classList.remove('dragging');
    el.style.pointerEvents = '';
    springBack();
  }

  return (
    <button
      ref={ref}
      className="jig-piece"
      style={{
        width: tile,
        height: tile,
        backgroundImage: `url("${bg}")`,
        backgroundSize: `${full}px ${full}px`,
        backgroundPosition: `${-col * tile}px ${-row * tile}px`,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      onLostPointerCapture={onLostPointerCapture}
    />
  );
}

export default function JigsawGame() {
  const { t } = useLang();
  const [category, setCategory] = useState('monster');
  const [pictureId, setPictureId] = useState('terra');
  const [size, setSize] = useState(2);
  const [pickerStep, setPickerStep] = useState('category'); // 'category' | 'picture'
  const [started, setStarted] = useState(false);
  const [placedIds, setPlacedIds] = useState(() => new Set());
  const [won, setWon] = useState(false);
  const [roundKey, setRoundKey] = useState(0);

  const cat = JIGSAW_CATEGORIES.find((c) => c.id === category);
  const tile = size === 2 ? 140 : 92;
  const full = tile * size;
  const total = size * size;
  const bg = pictureDataUrl(pictureId);
  // .jig-board has a 4px gap between tracks and 4px padding (see index.css) —
  // its explicit width must include both or the grid overflows the rounded
  // background frame instead of matching it.
  const boardWidth = full + (size - 1) * 4 + 4 * 2;

  const order = useMemo(() => shuffle([...Array(total).keys()]), [roundKey, size]); // eslint-disable-line react-hooks/exhaustive-deps

  function selectCategory(id) {
    sfxTap();
    setCategory(id);
    setPictureId(JIGSAW_CATEGORIES.find((c) => c.id === id).items[0].id);
    setPickerStep('picture');
  }
  function backToCategories() {
    sfxTap();
    setPickerStep('category');
  }
  function selectPicture(id) {
    sfxTap();
    setPictureId(id);
    setPlacedIds(new Set());
    setWon(false);
    setRoundKey((k) => k + 1);
    setStarted(true);
  }
  function selectSize(s) { sfxTap(); setSize(s); }

  function changePicture() {
    sfxTap();
    setStarted(false);
    setPickerStep('picture');
  }
  function nextPlay() {
    const items = cat.items;
    const idx = items.findIndex((it) => it.id === pictureId);
    const next = items[(idx + 1) % items.length];
    setPictureId(next.id);
    setPlacedIds(new Set());
    setWon(false);
    setRoundKey((k) => k + 1);
  }

  function handlePlace(id) {
    setPlacedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      if (next.size === total) {
        setTimeout(() => setWon(true), 400);
      }
      return next;
    });
  }

  return (
    <>
      {!started && pickerStep === 'category' && (
        <div className="jig-controls">
          <div className="jig-cat-grid">
            {JIGSAW_CATEGORIES.map((c) => (
              <button key={c.id} className="chip-cat-big" onClick={() => selectCategory(c.id)}>
                {getImage('category', c.id)
                  ? <img className="chip-cat-big-icon" src={getImage('category', c.id)} alt="" draggable={false} />
                  : <span className="chip-cat-big-icon">{CATEGORY_ICON[c.id]}</span>}
                <span className="chip-cat-big-label">{jigCatLabel(c.id, t)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!started && pickerStep === 'picture' && (
        <div className="jig-controls">
          <div className="jig-row">
            <button className="chip jig-change-pic" onClick={backToCategories}>{t('jigChangeCategory')}</button>
            <button className={`chip chip-size ${size === 2 ? 'active' : ''}`} onClick={() => selectSize(2)}>
              <span className="chip-size-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                {Array.from({ length: 4 }, (_, i) => <span key={i} />)}
              </span>
              <span className="chip-size-label">{t('jigSizeBig')}</span>
            </button>
            <button className={`chip chip-size ${size === 3 ? 'active' : ''}`} onClick={() => selectSize(3)}>
              <span className="chip-size-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {Array.from({ length: 9 }, (_, i) => <span key={i} />)}
              </span>
              <span className="chip-size-label">{t('jigSizeSmall')}</span>
            </button>
          </div>
          <div className="pic-row-wrap">
            {cat.items.map((item) => (
              <button
                key={item.id}
                className={`chip-pic ${item.id === pictureId ? 'active' : ''}`}
                onClick={() => selectPicture(item.id)}
              >
                {item.kind === 'critter' && <CritterIcon item={{ slug: item.id, label: item.label, emoji: item.emoji, category: item.cat }} size={140} />}
                {item.kind === 'emoji' && <span style={{ fontSize: 100 }}>{item.id}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {started && (
        <div>
          <button className="chip jig-change-pic" onClick={changePicture}>{t('jigChangePic')}</button>

          <div className="jig-board" style={{ gridTemplateColumns: `repeat(${size}, ${tile}px)`, width: boardWidth }}>
            {Array.from({ length: total }, (_, i) => {
              const row = Math.floor(i / size), col = i % size;
              const filled = placedIds.has(i);
              return (
                <div key={i} className={`jig-slot${filled ? ' filled' : ''}`} style={{ width: tile, height: tile }} data-index={i}>
                  {filled && (
                    <div
                      className="jig-piece placed"
                      style={{
                        width: tile,
                        height: tile,
                        backgroundImage: `url("${bg}")`,
                        backgroundSize: `${full}px ${full}px`,
                        backgroundPosition: `${-col * tile}px ${-row * tile}px`,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="jig-tray" style={{ maxWidth: full + (size - 1) * 8 + 20, margin: '0 auto' }}>
            {order.filter((i) => !placedIds.has(i)).map((i) => {
              const row = Math.floor(i / size), col = i % size;
              return (
                <JigsawPiece key={i} id={i} row={row} col={col} tile={tile} full={full} bg={bg} onPlace={handlePlace} />
              );
            })}
          </div>

          {won && (
            <Celebration
              title={t('jigWinTitle')}
              subtitle={pictureLabel(pictureId) + ' ' + t('jigWinSuffix')}
              onReplay={nextPlay}
              replayLabel={t('jigNextPlay')}
              onMenu={changePicture}
            />
          )}
        </div>
      )}
    </>
  );
}
