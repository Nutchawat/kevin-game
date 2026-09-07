import { useRef, useState } from 'react';
import { sfxPop, sfxGood, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import { BIG_TOKEN_POOL } from '../mascots';
import { FOOD_ITEMS } from '../foodItems';
import { pick } from '../utils';
import CritterIcon from '../components/CritterIcon';
import TokenIcon from '../components/TokenIcon';
import DraggableFood from '../components/DraggableFood';
import Celebration from '../components/Celebration';
import { useFloaties } from '../components/Floaties';

const ACTIONS = [
  { key: 'play', cls: 'play', emoji: '⚽', labelKey: 'petPlay' },
  { key: 'hug', cls: 'hug', emoji: '💛', labelKey: 'petHug' },
];
const FEED_CHOICES_COUNT = 6;
// One egg image per tap: intact, then progressively more cracked, indexed
// directly by the `cracks` counter (0..3) — see src/assets/hatch-egg/.
const EGG_STAGES = ['egg', 'egg-white', 'egg-white-break-1', 'egg-white-break-half'];
// Hatchlings are always critters, never a person or vehicle.
const PET_POOL = BIG_TOKEN_POOL.filter((tok) => tok.item.category !== 'character' && tok.item.category !== 'vehicle');

function randomPet() {
  return PET_POOL[Math.floor(Math.random() * PET_POOL.length)];
}

export default function PetGame({ onMenu }) {
  const { t } = useLang();
  const [cracks, setCracks] = useState(0);
  const [hatched, setHatched] = useState(false);
  const [petToken, setPetToken] = useState(null);
  const [feedChoices, setFeedChoices] = useState(() => pick(FOOD_ITEMS, FEED_CHOICES_COUNT));
  const [progress, setProgress] = useState({ feed: 0, play: 0, hug: 0 });
  const [won, setWon] = useState(false);
  const stageRef = useRef(null);
  const [floaties, burst] = useFloaties();

  function replay() {
    setCracks(0);
    setHatched(false);
    setPetToken(null);
    setFeedChoices(pick(FOOD_ITEMS, FEED_CHOICES_COUNT));
    setProgress({ feed: 0, play: 0, hug: 0 });
    setWon(false);
  }

  function checkAllDone(next) {
    if (next.feed >= 3 && next.play >= 3 && next.hug >= 3) {
      setTimeout(() => setWon(true), 350);
    }
  }

  function tapEgg() {
    ensureAudio();
    sfxPop();
    burst('✨', 90, 40);
    setCracks((c) => {
      const next = c + 1;
      if (next >= 3) {
        sfxGood();
        setPetToken(randomPet());
        setTimeout(() => setHatched(true), 350);
      }
      return next;
    });
  }

  function handleFeedDrop(landedOnMouth, springBack) {
    springBack();
    if (!landedOnMouth || progress.feed >= 3) return;
    ensureAudio(); sfxPop();
    burst('🍖', 90, 20);
    setProgress((prev) => {
      if (prev.feed >= 3) return prev;
      const next = { ...prev, feed: prev.feed + 1 };
      if (next.feed >= 3) { sfxGood(); checkAllDone(next); }
      return next;
    });
  }

  function tapAction(key) {
    if (progress[key] >= 3) return;
    ensureAudio(); sfxPop();
    const emojiFor = { play: '⚽', hug: '💛' };
    burst(emojiFor[key], 90, 20);
    setProgress((prev) => {
      if (prev[key] >= 3) return prev;
      const next = { ...prev, [key]: prev[key] + 1 };
      if (next[key] >= 3) { sfxGood(); checkAllDone(next); }
      return next;
    });
  }

  return (
    <div className="pet-stage" ref={stageRef}>
      {floaties}
      {!hatched ? (
        <div className="pet-hatch-wrap">
          <button
            className="pet-hatch"
            aria-label={t('petHatchAria')}
            style={{ transform: `scale(${1 + cracks * 0.05}) rotate(${cracks % 2 ? 4 : -4}deg)` }}
            onClick={tapEgg}
          >
            <CritterIcon item={{ slug: EGG_STAGES[Math.min(cracks, EGG_STAGES.length - 1)], label: 'Egg', emoji: '🥚', category: 'hatch-egg' }} size={180} />
          </button>
          <p style={{ fontWeight: 600, color: 'var(--ink)' }}>{t('petHatchPrompt')}</p>
        </div>
      ) : (
        <div className="pet-hatched-wrap">
          <div className="pet-hatched-spacer" />
          <div className="pet-avatar" data-mouth-target>
            <TokenIcon token={petToken} size={200} />
          </div>

          <div className="pet-feed-section">
            <div className="pet-feed-row">
              {feedChoices.map((food, idx) => (
                <div key={idx} className="feed-slot">
                  <DraggableFood className="feed-chip" onDrop={handleFeedDrop}>
                    <span style={{ fontSize: 32 }}>{food}</span>
                  </DraggableFood>
                </div>
              ))}
            </div>
            <div className="pet-feed-caption">
              <span className="em">🍖</span>{t('petFeed')}
              <span className="dots">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={i < progress.feed ? 'on' : ''} />
                ))}
              </span>
            </div>
          </div>

          <div className="pet-actions">
            {ACTIONS.map((a) => (
              <button
                key={a.key}
                className={`pet-action ${a.cls}${progress[a.key] >= 3 ? ' done' : ''}`}
                onClick={() => tapAction(a.key)}
              >
                <span className="em">{a.emoji}</span>
                {t(a.labelKey)}
                <span className="dots">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < progress[a.key] ? 'on' : ''} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {won && (
        <Celebration
          title={t('petWinTitle')}
          subtitle={t('petWinSubtitle')}
          onReplay={replay}
          onMenu={onMenu}
        />
      )}
    </div>
  );
}
