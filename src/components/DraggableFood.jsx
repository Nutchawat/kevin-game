import { useRef } from 'react';
import { ensureAudio } from '../audio';

// A food/item button that can be dragged onto any element marked
// data-mouth-target. Mirrors the jigsaw piece's pointer-drag mechanics
// (capture the pointer, follow it visually, snap back if dropped
// anywhere else) — see JigsawGame.jsx for the original, well-tested version.
export default function DraggableFood({ className, onDrop, children }) {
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
    el.style.zIndex = '50';
    el.classList.add('dragging-food');
  }

  function onPointerMove(e) {
    if (!dragging.current || e.pointerId !== activePointerId.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    ref.current.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
  }

  function springBack() {
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform .25s ease';
    el.style.transform = 'translate(0,0)';
    setTimeout(() => { if (el) el.style.transition = ''; }, 260);
  }

  function reset() {
    dragging.current = false;
    activePointerId.current = null;
    const el = ref.current;
    if (!el) return;
    el.classList.remove('dragging-food');
    el.style.zIndex = '';
    el.style.pointerEvents = '';
  }

  function endDrag(e, isCancel) {
    if (!dragging.current || e.pointerId !== activePointerId.current) return;
    const point = (!isCancel && e.clientX != null) ? { x: e.clientX, y: e.clientY } : null;
    reset();
    // A geometric hit-test (rather than elementFromPoint) so the drop still
    // registers even if the release point lands in a visual gap between the
    // mouth-target's children (e.g. between the avatar and a floating bubble).
    // Returns the matched target's own data-mouth-target value (falsy if none)
    // — plain `data-mouth-target` (no value) reads back as the string "true",
    // so callers with just one target can still treat it as a plain boolean,
    // while callers with several (one per id) can tell which one was hit.
    let landed = null;
    if (point) {
      for (const el of document.querySelectorAll('[data-mouth-target]')) {
        const r = el.getBoundingClientRect();
        if (point.x >= r.left && point.x <= r.right && point.y >= r.top && point.y <= r.bottom) {
          landed = el.getAttribute('data-mouth-target');
          break;
        }
      }
    }
    onDrop(landed, springBack);
  }

  function onLostPointerCapture(e) {
    if (!dragging.current || e.pointerId !== activePointerId.current) return;
    reset();
    springBack();
  }

  return (
    <button
      ref={ref}
      className={className}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      onLostPointerCapture={onLostPointerCapture}
    >
      {children}
    </button>
  );
}
