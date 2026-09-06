import { useState } from 'react';
import { pick } from '../utils';
import { sfxGood, sfxOops, ensureAudio } from '../audio';
import { useLang } from '../i18n';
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

function partClass(part, hitPart, wrongPart) {
  return ['bpart', part === hitPart && 'bpart-hit', part === wrongPart && 'bpart-wrong'].filter(Boolean).join(' ');
}

function BodyDiagram({ onPartClick, hitPart, wrongPart }) {
  const cls = (part) => partClass(part, hitPart, wrongPart);
  return (
    <svg viewBox="0 0 260 380" xmlns="http://www.w3.org/2000/svg">
      <ellipse className={cls('bottom')} cx="130" cy="292" rx="46" ry="20" fill="#E14A3B" onClick={() => onPartClick('bottom')} />
      <rect className={cls('leg')} x="76" y="290" width="34" height="72" rx="16" fill="#FF6B5B" onClick={() => onPartClick('leg')} />
      <rect className={cls('leg')} x="150" y="290" width="34" height="72" rx="16" fill="#FF6B5B" onClick={() => onPartClick('leg')} />
      <ellipse className={cls('foot')} cx="93" cy="366" rx="28" ry="15" fill="#E14A3B" onClick={() => onPartClick('foot')} />
      <ellipse className={cls('foot')} cx="167" cy="366" rx="28" ry="15" fill="#E14A3B" onClick={() => onPartClick('foot')} />
      <rect className={cls('body')} x="58" y="168" width="144" height="132" rx="42" fill="#FF6B5B" onClick={() => onPartClick('body')} />
      <circle className={cls('shoulder')} cx="66" cy="182" r="20" fill="#E14A3B" onClick={() => onPartClick('shoulder')} />
      <circle className={cls('shoulder')} cx="194" cy="182" r="20" fill="#E14A3B" onClick={() => onPartClick('shoulder')} />
      <g className={cls('hand')} onClick={() => onPartClick('hand')}>
        <ellipse cx="46" cy="222" rx="18" ry="46" fill="#FF6B5B" transform="rotate(-8 46 222)" />
        <circle cx="38" cy="264" r="22" fill="#FFD9CF" />
      </g>
      <g className={cls('hand')} onClick={() => onPartClick('hand')}>
        <ellipse cx="214" cy="222" rx="18" ry="46" fill="#FF6B5B" transform="rotate(8 214 222)" />
        <circle cx="222" cy="264" r="22" fill="#FFD9CF" />
      </g>
      <circle className={cls('tummy')} cx="130" cy="238" r="40" fill="#FFD9CF" onClick={() => onPartClick('tummy')} />
      <circle className={cls('face')} cx="130" cy="95" r="70" fill="#FF6B5B" onClick={() => onPartClick('face')} />
      <g className={cls('hair')} onClick={() => onPartClick('hair')}>
        <path d="M95 40 Q100 8 120 30 Z" fill="#7C5CFF" />
        <path d="M120 28 Q130 -4 142 26 Z" fill="#7C5CFF" />
        <path d="M145 30 Q165 6 168 40 Z" fill="#7C5CFF" />
      </g>
      <ellipse className={cls('ear')} cx="62" cy="98" rx="18" ry="25" fill="#E14A3B" onClick={() => onPartClick('ear')} />
      <ellipse className={cls('ear')} cx="198" cy="98" rx="18" ry="25" fill="#E14A3B" onClick={() => onPartClick('ear')} />
      <g className={cls('eyebrow')} onClick={() => onPartClick('eyebrow')}>
        <ellipse cx="107" cy="74" rx="18" ry="12" fill="transparent" pointerEvents="all" />
        <path d="M96 76 Q107 66 118 76" stroke="#123524" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      <g className={cls('eyebrow')} onClick={() => onPartClick('eyebrow')}>
        <ellipse cx="153" cy="74" rx="18" ry="12" fill="transparent" pointerEvents="all" />
        <path d="M142 76 Q153 66 164 76" stroke="#123524" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      <g className={cls('eye')} onClick={() => onPartClick('eye')}>
        <circle cx="107" cy="92" r="14" fill="#FFFFFF" />
        <circle cx="109" cy="94" r="6" fill="#123524" />
      </g>
      <g className={cls('eye')} onClick={() => onPartClick('eye')}>
        <circle cx="153" cy="92" r="14" fill="#FFFFFF" />
        <circle cx="151" cy="94" r="6" fill="#123524" />
      </g>
      <circle className={cls('nose')} cx="130" cy="106" r="9" fill="#E14A3B" onClick={() => onPartClick('nose')} />
      <g className={cls('mouth')} onClick={() => onPartClick('mouth')}>
        <ellipse cx="130" cy="128" rx="28" ry="16" fill="transparent" pointerEvents="all" />
        <path d="M108 120 Q130 142 152 120" stroke="#123524" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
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
    <>
      <div className="shop-dots">
        {Array.from({ length: TOTAL_PROMPTS }, (_, i) => (
          <span key={i} className={`dot${i < idx ? ' done' : ''}`} />
        ))}
      </div>
      <div className="body-prompt">
        {current.emoji && <span className="hint">{current.emoji}</span>}
        <span className="word">{t('bodyTapPrefix')}{partWord(current)}</span>
      </div>
      <div className="body-diagram-wrap">
        <BodyDiagram onPartClick={handlePartClick} hitPart={hitPart} wrongPart={wrongPart} />
      </div>
      {won && (
        <Celebration
          title={t('bodyWinTitle')}
          subtitle={t('bodyWinSubtitle')}
          onReplay={replay}
          onMenu={onMenu}
        />
      )}
    </>
  );
}
