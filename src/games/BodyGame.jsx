import { useState } from 'react';
import { pick } from '../utils';
import { sfxGood, sfxOops, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import { getImage } from '../imageRegistry';
import Celebration from '../components/Celebration';

const PART_DEFS = [
  { key: 'eye', part: 'eye', emoji: '👁️' },
  { key: 'ear', part: 'ear', emoji: '👂' },
  { key: 'nose', part: 'nose', emoji: '👃' },
  { key: 'tongue', part: 'mouth', emoji: '👅' },
  { key: 'mouth', part: 'mouth', emoji: '👄' },
  { key: 'teeth', part: 'mouth', emoji: '🦷' },
  { key: 'hand', part: 'hand', emoji: '✋' },
  { key: 'finger', part: 'hand', emoji: '☝️' },
  { key: 'foot', part: 'foot', emoji: '🦶' },
  { key: 'toe', part: 'foot', emoji: '🦶' },
  { key: 'leg', part: 'leg', emoji: '🦵' },
  { key: 'body', part: 'body', emoji: null },
  { key: 'tummy', part: 'tummy', emoji: null },
  { key: 'shoulder', part: 'shoulder', emoji: null },
  { key: 'face', part: 'face', emoji: null },
  { key: 'eyebrow', part: 'eyebrow', emoji: null },
  { key: 'hair', part: 'hair', emoji: null },
  { key: 'bottom', part: 'bottom', emoji: null },
];
const PART_WORD_TH = {
  eye: 'ตา', ear: 'หู', nose: 'จมูก', tongue: 'ลิ้น', mouth: 'ปาก', teeth: 'ฟัน',
  hand: 'มือ', finger: 'นิ้วมือ', foot: 'เท้า', toe: 'นิ้วเท้า', leg: 'ขา',
  body: 'ตัว', tummy: 'พุง', shoulder: 'ไหล่', face: 'หน้า', eyebrow: 'คิ้ว', hair: 'ผม', bottom: 'ก้น',
};

const TOTAL_PROMPTS = 6;

// Invisible hotspots laid over the character portrait, positioned as
// percentages of its box so they scale with it at any size. Ordered
// back-to-front: broad catch-alls (face, body) first, then increasingly
// specific regions, so a tap in an overlap always resolves to the more
// specific part (e.g. an eye tap inside the broader face area still hits
// "eye", since eye renders later/on top).
const HIT_REGIONS = [
  { part: 'face', left: 8, top: 10, width: 84, height: 39 },
  { part: 'body', left: 26, top: 46, width: 48, height: 27 },
  { part: 'shoulder', left: 12, top: 47, width: 18, height: 8 },
  { part: 'shoulder', left: 70, top: 47, width: 18, height: 8 },
  { part: 'tummy', left: 34, top: 60, width: 32, height: 17 },
  { part: 'bottom', left: 32, top: 73, width: 36, height: 6 },
  { part: 'leg', left: 26, top: 76, width: 18, height: 15 },
  { part: 'leg', left: 56, top: 76, width: 18, height: 15 },
  { part: 'foot', left: 12, top: 89, width: 28, height: 9 },
  { part: 'foot', left: 60, top: 89, width: 28, height: 9 },
  { part: 'hand', left: 1, top: 54, width: 20, height: 10 },
  { part: 'hand', left: 79, top: 54, width: 20, height: 10 },
  { part: 'hair', left: 40, top: 8, width: 20, height: 9 },
  { part: 'eyebrow', left: 27, top: 18, width: 16, height: 5 },
  { part: 'eyebrow', left: 57, top: 18, width: 16, height: 5 },
  { part: 'ear', left: 5, top: 27, width: 16, height: 22 },
  { part: 'ear', left: 79, top: 27, width: 16, height: 22 },
  { part: 'mouth', left: 37, top: 40, width: 26, height: 8 },
  { part: 'nose', left: 44, top: 32, width: 12, height: 7 },
  { part: 'eye', left: 27, top: 24, width: 18, height: 17 },
  { part: 'eye', left: 57, top: 24, width: 18, height: 17 },
];

function partClass(part, hitPart, wrongPart) {
  return ['bpart', part === hitPart && 'bpart-hit', part === wrongPart && 'bpart-wrong'].filter(Boolean).join(' ');
}

function BodyDiagram({ imgUrl, onPartClick, hitPart, wrongPart }) {
  return (
    <div className={`body-portrait${wrongPart ? ' wrong' : ''}`}>
      <img src={imgUrl} alt="" draggable={false} />
      {HIT_REGIONS.map((r, i) => (
        <button
          key={i}
          className={partClass(r.part, hitPart, wrongPart)}
          style={{ left: `${r.left}%`, top: `${r.top}%`, width: `${r.width}%`, height: `${r.height}%` }}
          aria-label={r.part}
          onClick={() => onPartClick(r.part)}
        />
      ))}
    </div>
  );
}

function freshPrompts() { return pick(PART_DEFS, TOTAL_PROMPTS); }

export default function BodyGame({ onMenu }) {
  const { t, lang } = useLang();
  const [prompts, setPrompts] = useState(freshPrompts);
  const [idx, setIdx] = useState(0);
  const [hitPart, setHitPart] = useState(null);
  const [wrongPart, setWrongPart] = useState(null);
  const [won, setWon] = useState(false);

  const imgUrl = getImage('know-my-body', 'character-2');

  function partWord(def) {
    return lang === 'th' ? PART_WORD_TH[def.key] : def.key;
  }

  function replay() {
    setPrompts(freshPrompts());
    setIdx(0);
    setHitPart(null);
    setWrongPart(null);
    setWon(false);
  }

  function handlePartClick(part) {
    ensureAudio();
    const current = prompts[idx].part;
    if (part === current) {
      sfxGood();
      setHitPart(current);
      setTimeout(() => setHitPart(null), 500);
      const nextIdx = idx + 1;
      if (nextIdx >= TOTAL_PROMPTS) {
        setTimeout(() => setWon(true), 500);
      } else {
        setTimeout(() => setIdx(nextIdx), 450);
      }
    } else {
      sfxOops();
      setWrongPart(part);
      setTimeout(() => setWrongPart(null), 400);
    }
  }

  const current = prompts[idx];

  return (
    <div className="body-page">
      <div className="shop-dots">
        {Array.from({ length: TOTAL_PROMPTS }, (_, i) => (
          <span key={i} className={`dot${i < idx ? ' done' : ''}`} />
        ))}
      </div>
      {/* Character + prompt centered together as one group, so the text
          sits right under the model's feet instead of pinned to the very
          bottom of the screen (the model can shift slightly with prompt
          text length — a much smaller wobble than the gap it replaces). */}
      <div className="body-content">
        <div className="body-diagram-wrap">
          <BodyDiagram imgUrl={imgUrl} onPartClick={handlePartClick} hitPart={hitPart} wrongPart={wrongPart} />
        </div>
        <div className="body-prompt">
          {current.emoji && <span className="hint">{current.emoji}</span>}
          <span className="word">{t('bodyTapPrefix')}{partWord(current)}</span>
        </div>
      </div>
      {won && (
        <Celebration
          title={t('bodyWinTitle')}
          subtitle={t('bodyWinSubtitle')}
          onReplay={replay}
          onMenu={onMenu}
        />
      )}
    </div>
  );
}
