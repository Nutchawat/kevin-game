import { useEffect, useRef, useState } from 'react';
import { sfxPop, sfxGood, sfxTap, sfxOops, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import { BIG_TOKEN_POOL } from '../mascots';
import { FOOD_ITEMS } from '../foodItems';
import { pick } from '../utils';
import CritterIcon from '../components/CritterIcon';
import TokenIcon from '../components/TokenIcon';
import DraggableFood from '../components/DraggableFood';
import { useFloaties } from '../components/Floaties';

const FEED_CHOICES_COUNT = 6;
// One egg image per tap: intact, then progressively more cracked, indexed
// directly by the `cracks` counter (0..3) — see src/assets/hatch-egg/.
const EGG_STAGES = ['egg', 'egg-white', 'egg-white-break-1', 'egg-white-break-half'];
// Hatchlings are always critters, never a person or vehicle.
const PET_POOL = BIG_TOKEN_POOL.filter((tok) => tok.item.category !== 'character' && tok.item.category !== 'vehicle');

// Four open-ended care gauges (0..100) — there's no target count or "win",
// each one just slowly drains so there's always something to look after.
const STATS = [
  { key: 'full', emoji: '🍖', labelKey: 'petStatFull', lowSayKey: 'petSayHungry' },
  { key: 'energy', emoji: '⚡', labelKey: 'petStatEnergy', lowSayKey: 'petSayTired' },
  { key: 'happy', emoji: '💛', labelKey: 'petStatHappy', lowSayKey: 'petSayLonely' },
  { key: 'clean', emoji: '🫧', labelKey: 'petStatClean', lowSayKey: 'petSayDirty' },
];
const DECAY_PER_SEC = { full: 0.8, energy: 0.6, happy: 0.7, clean: 0.35 };
const LOW = 30;
const FEED_GAIN = 20;
const PLAY_GAIN = 18;
const LOVE_GAIN = 18;

const TABS = [
  { key: 'feed', emoji: '🍖', labelKey: 'petFeed' },
  { key: 'play', emoji: '⚽', labelKey: 'petTabPlay' },
  { key: 'love', emoji: '💛', labelKey: 'petTabLove' },
  { key: 'bath', emoji: '🛁', labelKey: 'petTabBath' },
];
// `anim` names a .pet-anim-* keyframe in index.css.
const PLAY_ACTIVITIES = [
  { key: 'ball', emoji: '⚽', anim: 'jump', labelKey: 'petPlayBall' },
  { key: 'rope', emoji: '🪢', anim: 'hop', labelKey: 'petPlayRope' },
  { key: 'dance', emoji: '🎵', anim: 'wiggle', labelKey: 'petPlayDance' },
  { key: 'kite', emoji: '🪁', anim: 'float', labelKey: 'petPlayKite' },
  { key: 'balloon', emoji: '🎈', anim: 'jump', labelKey: 'petPlayBalloon' },
  { key: 'run', emoji: '💨', anim: 'run', labelKey: 'petPlayRun' },
];
const LOVE_ACTIVITIES = [
  { key: 'hug', emoji: '🤗', anim: 'squish', labelKey: 'petLoveHug' },
  { key: 'kiss', emoji: '😘', anim: 'squish', labelKey: 'petLoveKiss' },
  { key: 'pat', emoji: '✋', anim: 'nod', labelKey: 'petLovePat' },
  { key: 'tickle', emoji: '🪶', anim: 'wiggle', labelKey: 'petLoveTickle' },
  { key: 'sing', emoji: '🎶', anim: 'sway', labelKey: 'petLoveSing' },
  { key: 'gift', emoji: '🎁', anim: 'jump', labelKey: 'petLoveGift' },
];

const BATH_TOOLS = [
  { key: 'soap', emoji: '🧼', labelKey: 'petBathSoap', hintKey: 'petBathSoapHint' },
  { key: 'shower', emoji: '🚿', labelKey: 'petBathShower', hintKey: 'petBathShowerHint' },
  { key: 'towel', emoji: '', labelKey: 'petBathTowel', hintKey: 'petBathTowelHint' },
];

// Where dirt can show up on the pet, as % of the pet image box (kept to the
// middle of the box, where the body actually is).
const DIRT_SPOTS = [
  { x: 38, y: 55 }, { x: 62, y: 48 }, { x: 50, y: 72 },
  { x: 66, y: 70 }, { x: 34, y: 76 }, { x: 52, y: 38 },
];
const MAX_DIRT = 5;
const CLEAN_PER_SPOT = 100 / MAX_DIRT;
const RINSE_TICKS = 4; // shower ticks (100ms each) on a soaped spot to wash it off
const RINSE_RADIUS = 18; // % — how wide the falling water hits around the finger
const SOAP_RADIUS = 14; // % — how close a scrub must pass to soap a spot
const MAX_BUBBLES = 40;
const TOWEL_DRY_DISTANCE = 320; // total % of drag needed to dry off fully
// Static falling-water drops (x offset px from the shower head, delay s),
// generated once.
const WATER_DROPS = Array.from({ length: 26 }, (_, i) => ({
  dx: ((i * 17) % 45) - 22,
  delay: ((i * 0.071) % 0.45).toFixed(2),
}));

function randomPet() {
  return PET_POOL[Math.floor(Math.random() * PET_POOL.length)];
}
const clamp = (v) => Math.max(0, Math.min(100, v));
const dirtTargetFor = (clean) => Math.min(MAX_DIRT, Math.round((100 - clean) / CLEAN_PER_SPOT));
let uid = 0;

function makeDirt(existing) {
  const free = DIRT_SPOTS.filter((p) => !existing.some((d) => d.slot === p));
  if (!free.length) return null;
  const slot = free[Math.floor(Math.random() * free.length)];
  return {
    id: ++uid, slot,
    x: slot.x + (Math.random() * 6 - 3), y: slot.y + (Math.random() * 6 - 3),
    rot: Math.floor(Math.random() * 360), soaped: false, rinse: 0,
  };
}
function initialDirt(clean) {
  const list = [];
  for (let i = 0; i < dirtTargetFor(clean); i++) {
    const d = makeDirt(list);
    if (d) list.push(d);
  }
  return list;
}

const INITIAL_STATS = { full: 55, energy: 60, happy: 55, clean: 45 };

export default function PetGame() {
  const { t } = useLang();
  const [cracks, setCracks] = useState(0);
  const [hatched, setHatched] = useState(false);
  const [petToken, setPetToken] = useState(null);
  const [feedChoices] = useState(() => pick(FOOD_ITEMS, FEED_CHOICES_COUNT));
  const [stats, setStats] = useState(INITIAL_STATS);
  const [tab, setTab] = useState('feed');
  const [anim, setAnim] = useState(null); // { name, n } — n retriggers the same anim
  const [say, setSay] = useState(null); // transient reaction text
  // ---- bath ----
  const [dirt, setDirt] = useState(() => initialDirt(INITIAL_STATS.clean));
  const [bubbles, setBubbles] = useState([]);
  const [wet, setWet] = useState(0); // 0 = dry .. 1 = soaked
  const [tool, setTool] = useState('soap'); // 'soap' | 'shower' | 'towel' — all drag tools
  const [showering, setShowering] = useState(false);
  const [toolPos, setToolPos] = useState(null); // {x,y} zone px while a bath tool is dragged

  const stageRef = useRef(null);
  const avatarRef = useRef(null);
  const eggRef = useRef(null);
  const sayTimer = useRef(null);
  const animTimer = useRef(null);
  const showerTimer = useRef(null);
  const showerTicks = useRef(0);
  const scrubRef = useRef(null); // { pointerId, last:{x,y}, lastBubble:{x,y}, n }
  const zoneRef = useRef(null);
  const sprayRef = useRef(null); // pet-% point the shower is aimed at, while spraying
  // Latest values for the interval callbacks (synced after each render).
  const dirtRef = useRef(dirt);
  const statsRef = useRef(stats);
  const showeringRef = useRef(false);
  const wetRef = useRef(0);
  useEffect(() => {
    dirtRef.current = dirt;
    statsRef.current = stats;
    showeringRef.current = showering;
  });
  const [floaties, burst] = useFloaties();

  // Every gauge drains a little each second once the pet has hatched, and
  // as cleanliness drops more dirt spots appear (one per tick at most).
  useEffect(() => {
    if (!hatched) return undefined;
    const id = setInterval(() => {
      setStats((s) => ({
        full: clamp(s.full - DECAY_PER_SEC.full),
        energy: clamp(s.energy - DECAY_PER_SEC.energy),
        happy: clamp(s.happy - DECAY_PER_SEC.happy),
        clean: clamp(s.clean - DECAY_PER_SEC.clean),
      }));
      if (showeringRef.current) return;
      const target = dirtTargetFor(statsRef.current.clean);
      if (dirtRef.current.length < target) {
        setDirt((prev) => {
          const d = makeDirt(prev);
          return d ? [...prev, d] : prev;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [hatched]);

  useEffect(() => () => {
    clearTimeout(sayTimer.current);
    clearTimeout(animTimer.current);
    clearInterval(showerTimer.current);
  }, []);

  function speak(key, ms = 1600) {
    clearTimeout(sayTimer.current);
    setSay(key);
    sayTimer.current = setTimeout(() => setSay(null), ms);
  }
  function animate(name) {
    clearTimeout(animTimer.current);
    setAnim((a) => ({ name, n: (a?.n || 0) + 1 }));
    animTimer.current = setTimeout(() => setAnim(null), 900);
  }
  function bump(changes) {
    setStats((s) => {
      const next = { ...s };
      for (const k of Object.keys(changes)) next[k] = clamp(s[k] + changes[k]);
      return next;
    });
  }
  // Anchored to the element itself (stage-relative, since the floaties are
  // absolutely positioned inside .pet-stage).
  function burstAt(el, emoji, yFrac = 0.2, xJitter = 0) {
    const stage = stageRef.current;
    if (!stage || !el) return;
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    burst(emoji, r.left - s.left + r.width / 2 + xJitter, r.top - s.top + r.height * yFrac);
  }

  function tapEgg() {
    ensureAudio();
    sfxPop();
    burstAt(eggRef.current, '✨');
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

  // ---------- feed / play / love ----------
  function handleFeedDrop(landedOnMouth, springBack) {
    springBack();
    if (!landedOnMouth) return;
    ensureAudio();
    if (stats.full >= 98) {
      sfxOops();
      animate('shake');
      speak('petSayFull');
      return;
    }
    sfxPop();
    animate('chomp');
    burstAt(avatarRef.current, '😋');
    bump({ full: FEED_GAIN });
    if (stats.full + FEED_GAIN >= 100) { sfxGood(); speak('petSayFull'); }
  }

  function doPlay(act) {
    ensureAudio(); sfxPop();
    animate(act.anim);
    burstAt(avatarRef.current, act.emoji, 0.1, -30);
    // Playing builds strength, but works up an appetite and gets you grubby.
    bump({ energy: PLAY_GAIN, full: -4, clean: -6 });
    if (stats.energy + PLAY_GAIN >= 100) { sfxGood(); speak('petSayStrong'); }
  }

  function doLove(act) {
    ensureAudio(); sfxPop();
    animate(act.anim);
    burstAt(avatarRef.current, act.emoji, 0.1, -30);
    burstAt(avatarRef.current, '💕', 0.15, 30);
    bump({ happy: LOVE_GAIN });
    if (stats.happy + LOVE_GAIN >= 100) { sfxGood(); speak('petSayLoved'); }
  }

  // ---------- bath ----------
  // All three bath tools are DRAG tools, used by pressing on the pet area:
  //   soap   — scrubbing leaves foam and soaps any dirt it passes over
  //   shower — the shower head follows the finger and water falls exactly
  //            where you press; only the sprayed spot gets rinsed
  //   towel  — rubbing dries the (wet) pet off
  // Positions are tracked in two spaces: zone px (to draw the tool/water)
  // and pet-image % (for hit-testing dirt/bubbles, which live in that box).
  function pointerPoints(e) {
    const z = zoneRef.current.getBoundingClientRect();
    const r = avatarRef.current.getBoundingClientRect();
    return {
      zone: { x: e.clientX - z.left, y: e.clientY - z.top },
      pet: { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 },
    };
  }
  const onPet = (p) => p.x > -5 && p.x < 105 && p.y > -5 && p.y < 105;

  function showerTick() {
    const p = sprayRef.current;
    if (!p) return;
    const hit = (o) => Math.hypot(o.x - p.x, o.y - p.y) < RINSE_RADIUS;
    if (onPet(p) && wetRef.current < 1) { wetRef.current = 1; setWet(1); }
    setBubbles((prev) => (prev.some(hit) ? prev.filter((b) => !hit(b)) : prev));
    const prev = dirtRef.current;
    const next = prev
      .map((d) => (d.soaped && hit(d) ? { ...d, rinse: d.rinse + 1 } : d))
      .filter((d) => d.rinse < RINSE_TICKS);
    if (next.some((d, i) => d !== prev[i]) || next.length !== prev.length) {
      dirtRef.current = next;
      setDirt(next);
    }
    if (next.length < prev.length) {
      setStats((s) => ({ ...s, clean: Math.max(s.clean, 100 - CLEAN_PER_SPOT * next.length) }));
      burstAt(avatarRef.current, '✨', p.y / 100);
      if (next.length === 0) { sfxGood(); speak('petSayClean'); }
    }
    // Water alone doesn't shift dirt — nudge toward the soap.
    if (next.some((d) => !d.soaped && hit(d))) {
      showerTicks.current += 1;
      if (showerTicks.current === 8) speak('petSaySoapFirst', 2000);
    }
  }
  function stopShower() {
    clearInterval(showerTimer.current);
    showerTimer.current = null;
    sprayRef.current = null;
    setShowering(false);
  }

  function applyToolAt(pts) {
    const sc = scrubRef.current;
    const p = pts.pet;
    const dist = Math.hypot(p.x - sc.last.x, p.y - sc.last.y);
    sc.last = p;
    setToolPos(pts.zone);
    if (tool === 'shower') {
      sprayRef.current = p;
    } else if (tool === 'soap') {
      if (!onPet(p) || Math.hypot(p.x - sc.lastBubble.x, p.y - sc.lastBubble.y) < 7) return;
      sc.lastBubble = p;
      sc.n += 1;
      if (sc.n % 4 === 0) sfxPop();
      setBubbles((prev) => [
        ...prev.slice(-(MAX_BUBBLES - 1)),
        { id: ++uid, x: p.x + (Math.random() * 8 - 4), y: p.y + (Math.random() * 8 - 4), s: 9 + Math.random() * 9 },
      ]);
      setDirt((prev) => (prev.some((d) => !d.soaped && Math.hypot(d.x - p.x, d.y - p.y) < SOAP_RADIUS)
        ? prev.map((d) => (!d.soaped && Math.hypot(d.x - p.x, d.y - p.y) < SOAP_RADIUS ? { ...d, soaped: true } : d))
        : prev));
    } else if (tool === 'towel') {
      const w = wetRef.current;
      if (w <= 0 || !onPet(p)) return;
      const next = Math.max(0, w - dist / TOWEL_DRY_DISTANCE);
      wetRef.current = next;
      setWet(next);
      if (next === 0) {
        sfxGood();
        burstAt(avatarRef.current, '✨', 0.4);
        speak('petSayDry');
        bump({ happy: 6 });
      }
    }
  }
  function endToolDrag() {
    window.removeEventListener('pointerup', endToolDrag);
    window.removeEventListener('pointercancel', endToolDrag);
    scrubRef.current = null;
    setToolPos(null);
    stopShower();
  }
  function onZonePointerDown(e) {
    if (tab !== 'bath' || scrubRef.current) return;
    e.preventDefault();
    ensureAudio();
    // Released ANYWHERE ends the drag (window-level) — pointer capture
    // alone proved flaky here.
    window.addEventListener('pointerup', endToolDrag);
    window.addEventListener('pointercancel', endToolDrag);
    const pts = pointerPoints(e);
    scrubRef.current = { pointerId: e.pointerId, last: pts.pet, lastBubble: { x: -99, y: -99 }, n: 0 };
    if (tool === 'towel' && wet <= 0) speak('petSayDryAlready');
    if (tool === 'shower') {
      sfxTap();
      showerTicks.current = 0;
      setShowering(true);
      sprayRef.current = pts.pet;
      showerTimer.current = setInterval(showerTick, 100);
    }
    applyToolAt(pts);
  }
  function onZonePointerMove(e) {
    const sc = scrubRef.current;
    if (!sc || sc.pointerId !== e.pointerId) return;
    applyToolAt(pointerPoints(e));
  }

  // ---------- mood ----------
  let moodKey = say;
  if (!moodKey) {
    if (wet > 0.05 && !showering) moodKey = 'petSayWet';
    else {
      const low = STATS.filter((s) => stats[s.key] < LOW).sort((a, b) => stats[a.key] - stats[b.key])[0];
      if (low) moodKey = low.lowSayKey;
      else if (STATS.every((s) => stats[s.key] >= 80)) moodKey = 'petSayHappy';
    }
  }
  const tired = stats.energy < LOW;
  const bodyCls = [
    'pet-body',
    anim && `pet-anim-${anim.name}`,
    tired && 'tired',
    wet > 0.05 && 'wet',
  ].filter(Boolean).join(' ');

  return (
    <div className="pet-stage" ref={stageRef}>
      {floaties}
      {!hatched ? (
        <div className="pet-hatch-wrap">
          <button
            ref={eggRef}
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
          <div className="pet-gauges">
            {STATS.map((s) => (
              <div
                key={s.key}
                className={`pet-gauge${stats[s.key] < LOW ? ' low' : ''}${stats[s.key] >= 99 ? ' full' : ''}`}
                role="meter"
                aria-label={t(s.labelKey)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(stats[s.key])}
              >
                <span className="pet-gauge-em">{s.emoji}</span>
                <span className="pet-gauge-bar">
                  <span className={`pet-gauge-fill ${s.key}`} style={{ width: `${stats[s.key]}%` }} />
                </span>
              </div>
            ))}
          </div>

          <div
            className={`pet-zone${tab === 'bath' ? ' bathing' : ''}`}
            ref={zoneRef}
            onPointerDown={onZonePointerDown}
            onPointerMove={onZonePointerMove}
            onContextMenu={(e) => e.preventDefault()}
          >
            {/* The shower head hovers just above the finger, and the water
                falls from it onto exactly the spot being pressed. */}
            {toolPos && tool === 'shower' && (
              <div className="pet-shower" style={{ left: toolPos.x, top: toolPos.y }} aria-hidden="true">
                <span className="pet-shower-head">🚿</span>
                {WATER_DROPS.map((d, i) => (
                  <span key={i} className="pet-drop" style={{ left: d.dx, animationDelay: `${d.delay}s` }} />
                ))}
                <span className="pet-splash" />
              </div>
            )}
            {toolPos && tool !== 'shower' && (
              <span className="pet-tool-cursor" style={{ left: toolPos.x, top: toolPos.y }} aria-hidden="true">
                {tool === 'soap' ? '🧼' : <span className="towel-icon" />}
              </span>
            )}
            <div
              key={anim ? anim.n : 0}
              ref={avatarRef}
              className={bodyCls}
              data-mouth-target
            >
              <TokenIcon token={petToken} size={200} />
              {dirt.map((d) => (
                <span
                  key={d.id}
                  className={`pet-dirt${d.soaped ? ' soaped' : ''}`}
                  style={{ left: `${d.x}%`, top: `${d.y}%`, opacity: 1 - d.rinse / RINSE_TICKS, '--rot': `${d.rot}deg` }}
                />
              ))}
              {bubbles.map((b) => (
                <span key={b.id} className="pet-bubble" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.s}%` }} />
              ))}
              {wet > 0.05 && (
                <span className="pet-wet" style={{ opacity: wet }} aria-hidden="true">
                  <span className="pet-drip d1">💧</span>
                  <span className="pet-drip d2">💧</span>
                  <span className="pet-drip d3">💧</span>
                  <span className="pet-drip d4">💧</span>
                  <span className="pet-drip d5">💧</span>
                </span>
              )}
              {moodKey && <span className="pet-say">{t(moodKey)}</span>}
            </div>
          </div>

          <div className="pet-panel">
            {tab === 'feed' && (
              <div className="pet-feed-row">
                {feedChoices.map((food, idx) => (
                  <div key={idx} className="feed-slot">
                    <DraggableFood className="feed-chip" onDrop={handleFeedDrop}>
                      <span style={{ fontSize: 30 }}>{food}</span>
                    </DraggableFood>
                  </div>
                ))}
              </div>
            )}
            {(tab === 'play' || tab === 'love') && (
              <div className="pet-activity-grid">
                {(tab === 'play' ? PLAY_ACTIVITIES : LOVE_ACTIVITIES).map((a) => (
                  <button
                    key={a.key}
                    className={`pet-activity ${tab}`}
                    onClick={() => (tab === 'play' ? doPlay(a) : doLove(a))}
                  >
                    <span className="em">{a.emoji}</span>
                    <span className="lbl">{t(a.labelKey)}</span>
                  </button>
                ))}
              </div>
            )}
            {tab === 'bath' && (
              <>
                <div className="pet-bath-tools">
                  {BATH_TOOLS.map((bt) => (
                    <button
                      key={bt.key}
                      className={`pet-bath-tool${tool === bt.key ? ' active' : ''}`}
                      onClick={() => { sfxTap(); setTool(bt.key); }}
                    >
                      <span className="em">{bt.key === 'towel' ? <span className="towel-icon" /> : bt.emoji}</span>
                      <span className="lbl">{t(bt.labelKey)}</span>
                    </button>
                  ))}
                </div>
                <p className="pet-bath-hint">{t(BATH_TOOLS.find((bt) => bt.key === tool).hintKey)}</p>
              </>
            )}
          </div>

          <div className="pet-tabs" role="tablist">
            {TABS.map((tb) => (
              <button
                key={tb.key}
                role="tab"
                aria-selected={tab === tb.key}
                className={`pet-tab${tab === tb.key ? ' active' : ''}`}
                onClick={() => { sfxTap(); setTab(tb.key); }}
              >
                <span className="em">{tb.emoji}</span>
                <span className="lbl">{t(tb.labelKey)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
