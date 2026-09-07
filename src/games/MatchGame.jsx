import { useEffect, useState } from 'react';
import { pick, shuffle } from '../utils';
import { BIG_TOKEN_POOL } from '../mascots';
import { sfxTap, sfxGood, sfxOops } from '../audio';
import { useLang } from '../i18n';
import { getImage } from '../imageRegistry';
import TokenIcon from '../components/TokenIcon';
import Celebration from '../components/Celebration';

const CARD_BACK_URL = getImage('hatch-egg', 'egg');
// Two kids taking turns — a match keeps the turn, a miss passes it on,
// same rule most families already play memory-match by.
const PLAYERS = [
  { slug: 'pirate-boy', labelKey: 'matchPlayer1' },
  { slug: 'pirate-girl', labelKey: 'matchPlayer2' },
];

function buildDeck() {
  const kinds = pick(BIG_TOKEN_POOL, 6);
  return shuffle(kinds.concat(kinds)).map((k, i) => ({ id: i, kind: k, matched: false }));
}

export default function MatchGame({ onMenu }) {
  const { t } = useLang();
  const [deck, setDeck] = useState(buildDeck);
  const [flipped, setFlipped] = useState([]);
  const [wrongIds, setWrongIds] = useState([]);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (deck.length > 0 && deck.every((c) => c.matched)) {
      const timer = setTimeout(() => setWon(true), 400);
      return () => clearTimeout(timer);
    }
  }, [deck]);

  function replay() {
    setDeck(buildDeck());
    setFlipped([]);
    setWrongIds([]);
    setBusy(false);
    setWon(false);
    setTurn(0);
  }

  function handleClick(card) {
    if (busy || card.matched || flipped.includes(card.id)) return;
    if (flipped.length === 2) return;
    sfxTap();
    const nextFlipped = [...flipped, card.id];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setBusy(true);
      const a = deck.find((c) => c.id === nextFlipped[0]);
      const b = deck.find((c) => c.id === nextFlipped[1]);
      if (a.kind === b.kind) {
        sfxGood();
        setDeck((cur) => cur.map((c) => (c.id === a.id || c.id === b.id) ? { ...c, matched: true } : c));
        setFlipped([]);
        setBusy(false);
      } else {
        sfxOops();
        setWrongIds(nextFlipped);
        setTimeout(() => {
          setFlipped([]);
          setWrongIds([]);
          setBusy(false);
          setTurn((p) => 1 - p);
        }, 700);
      }
    }
  }

  return (
    <>
      <div className="match-grid">
        {deck.map((card) => {
          const faceUp = card.matched || flipped.includes(card.id);
          const isWrong = wrongIds.includes(card.id);
          const cls = ['mcard', card.matched && 'matched', isWrong && 'wrong', faceUp && !card.matched && 'flipped']
            .filter(Boolean).join(' ');
          return (
            <button key={card.id} className={cls} onClick={() => handleClick(card)}>
              {faceUp
                ? <TokenIcon token={card.kind} size={92} />
                : (CARD_BACK_URL
                  ? <img className="mcard-back" src={CARD_BACK_URL} alt="" draggable={false} />
                  : <span className="back-mark">❓</span>)}
            </button>
          );
        })}
      </div>
      {/* Whose turn it is — a match keeps the same player going, a miss
          hands it to the other one, so this only changes on a miss. */}
      <div className="match-turn-row">
        {PLAYERS.map((p, i) => {
          const url = getImage('character', p.slug);
          return (
            <div key={p.slug} className={`match-turn-player${i === turn ? ' active' : ''}`}>
              {url
                ? <span className="tile-portrait"><img src={url} alt={t(p.labelKey)} draggable={false} /></span>
                : null}
            </div>
          );
        })}
      </div>
      {won && (
        <Celebration
          title={t('matchWinTitle')}
          subtitle={t('matchWinSubtitle')}
          onReplay={replay}
          onMenu={onMenu}
        />
      )}
    </>
  );
}
