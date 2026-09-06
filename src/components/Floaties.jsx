import { useCallback, useRef, useState } from 'react';

const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small floating emoji burst (e.g. hearts/sparkles rising and fading).
// Returns [renderedNodes, burst(emoji, x, y)] for a parent with position:relative.
export function useFloaties() {
  const [items, setItems] = useState([]);
  const nextId = useRef(0);

  const burst = useCallback((emoji, x, y) => {
    if (reduceMotion) return;
    const id = nextId.current++;
    setItems((cur) => [...cur, { id, emoji, x, y }]);
    setTimeout(() => {
      setItems((cur) => cur.filter((it) => it.id !== id));
    }, 1000);
  }, []);

  const nodes = items.map((it) => (
    <span key={it.id} className="floaty" style={{ left: it.x, top: it.y }}>{it.emoji}</span>
  ));

  return [nodes, burst];
}
