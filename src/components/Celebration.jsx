import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n';
import { sfxGood } from '../audio';

const CONFETTI_COLORS = ['#FFC2B4', '#FFE9A8', '#D6CCFF', '#A6E6C6', '#AEE0F5'];
const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function makeConfetti() {
  if (reduceMotion) return [];
  return Array.from({ length: 26 }, (_, i) => ({
    key: i,
    left: Math.random() * 100 + '%',
    background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    animationDuration: 1.1 + Math.random() * 0.9 + 's',
    animationDelay: Math.random() * 0.3 + 's',
    transform: 'rotate(' + Math.floor(Math.random() * 360) + 'deg)',
  }));
}

export default function Celebration({ title, subtitle, onReplay, onMenu, replayLabel }) {
  const { t } = useLang();
  const played = useRef(false);

  useEffect(() => {
    if (!played.current) {
      sfxGood();
      played.current = true;
    }
  }, []);

  // Randomized once per mount (a fresh celebration is always a fresh component instance).
  const [confetti] = useState(makeConfetti);

  return (
    <div className="celebrate">
      {confetti.map((c) => (
        <span
          key={c.key}
          className="confetti"
          style={{
            left: c.left,
            background: c.background,
            animationDuration: c.animationDuration,
            animationDelay: c.animationDelay,
            transform: c.transform,
          }}
        />
      ))}
      <div className="celebrate-card">
        <div className="celebrate-icons">🎉🌟🎉</div>
        <h2>{title}</h2>
        <p>{subtitle || ''}</p>
        <div className="celebrate-actions">
          <button className="btn btn-sun" onClick={onReplay}><span aria-hidden="true">🔁</span> {replayLabel || t('replay')}</button>
          <button className="btn btn-ghost" onClick={onMenu}><span aria-hidden="true">🏠</span> {t('backMenu')}</button>
        </div>
      </div>
    </div>
  );
}
