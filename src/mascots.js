import { ANIMAL_ITEMS, BIRD_ITEMS, INSECT_ITEMS, AQUARIUM_ITEMS, MONSTER_ITEMS, DRAGON_ITEMS, DINOSAUR_ITEMS } from './critters';
import { getImage } from './imageRegistry';

export const MASCOTS = ['kaiju', 'gorilla', 'dragon'];

export const VEHICLE_EMOJI = ['🚌', '🚒', '🚜', '🚚', '🏗️', '🚗', '🚲', '🏍️', '🚐'];

// Inner <svg> markup shared between the sprite-sheet symbols (MascotDefs)
// and the standalone jigsaw picture builder below.
export const MASCOT_SHAPES = {
  kaiju: `
    <ellipse cx="100" cy="135" rx="62" ry="52" fill="#2FA365"/>
    <ellipse cx="100" cy="145" rx="34" ry="30" fill="#D9F7DD"/>
    <polygon points="70,90 80,58 90,90" fill="#12703F"/>
    <polygon points="95,85 105,50 115,85" fill="#12703F"/>
    <polygon points="120,90 130,60 140,90" fill="#12703F"/>
    <circle cx="100" cy="85" r="42" fill="#2FA365"/>
    <circle cx="82" cy="80" r="14" fill="#FFFFFF"/>
    <circle cx="118" cy="80" r="14" fill="#FFFFFF"/>
    <circle cx="84" cy="82" r="6" fill="#123524"/>
    <circle cx="120" cy="82" r="6" fill="#123524"/>
    <path d="M85 102 Q100 112 115 102" stroke="#123524" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="52" cy="150" rx="14" ry="20" fill="#2FA365"/>
    <ellipse cx="148" cy="150" rx="14" ry="20" fill="#2FA365"/>`,
  gorilla: `
    <ellipse cx="100" cy="140" rx="66" ry="50" fill="#6B4A32"/>
    <ellipse cx="100" cy="150" rx="32" ry="26" fill="#C79A6B"/>
    <ellipse cx="42" cy="132" rx="16" ry="34" fill="#6B4A32"/>
    <ellipse cx="158" cy="132" rx="16" ry="34" fill="#6B4A32"/>
    <circle cx="100" cy="80" r="46" fill="#6B4A32"/>
    <circle cx="68" cy="66" r="14" fill="#553921"/>
    <circle cx="132" cy="66" r="14" fill="#553921"/>
    <ellipse cx="100" cy="92" rx="26" ry="20" fill="#C79A6B"/>
    <circle cx="86" cy="80" r="12" fill="#FFFFFF"/>
    <circle cx="114" cy="80" r="12" fill="#FFFFFF"/>
    <circle cx="88" cy="82" r="5" fill="#1A1008"/>
    <circle cx="116" cy="82" r="5" fill="#1A1008"/>
    <ellipse cx="100" cy="100" rx="7" ry="5" fill="#1A1008"/>
    <path d="M86 108 Q100 116 114 108" stroke="#1A1008" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  dragon: `
    <path d="M40 132 Q8 112 28 88 Q45 100 56 120 Z" fill="#7C5CFF"/>
    <path d="M160 132 Q192 112 172 88 Q155 100 144 120 Z" fill="#7C5CFF"/>
    <path d="M150 150 Q178 160 172 182 Q155 176 146 158 Z" fill="#FF6B5B"/>
    <ellipse cx="100" cy="135" rx="55" ry="48" fill="#FF6B5B"/>
    <ellipse cx="100" cy="146" rx="28" ry="24" fill="#FFD9CF"/>
    <circle cx="100" cy="80" r="38" fill="#FF6B5B"/>
    <polygon points="82,50 88,30 95,50" fill="#FFC93C"/>
    <polygon points="105,50 112,30 118,50" fill="#FFC93C"/>
    <circle cx="86" cy="78" r="12" fill="#FFFFFF"/>
    <circle cx="114" cy="78" r="12" fill="#FFFFFF"/>
    <circle cx="88" cy="80" r="5" fill="#40210F"/>
    <circle cx="116" cy="80" r="5" fill="#40210F"/>
    <path d="M88 96 Q100 104 112 96" stroke="#40210F" stroke-width="4" fill="none" stroke-linecap="round"/>`,
};

export const BG_GRADIENT = {
  kaiju: ['#BDEBD1', '#2FA365'],
  gorilla: ['#F0DCC0', '#8A6642'],
  dragon: ['#D8CCFF', '#7C5CFF'],
};

// Keyed by asset category (matches src/assets/<category>/ and critters.js).
export const CATEGORY_GRADIENT = {
  monster: ['#D9F7DD', '#2FA365'],
  animal: ['#FFE9C7', '#F0A500'],
  bird: ['#FFE7EF', '#D14E82'],
  insect: ['#EAF7C7', '#6FAE1F'],
  vehicle: ['#CFE8FF', '#4FA6D8'],
  aquarium: ['#CFEFFF', '#2E86C1'],
  dragon: ['#E4D9FF', '#7C5CFF'],
  dinosaur: ['#D7F2DE', '#1F9D6B'],
};

function critterJigItems(assetCategory, items) {
  return items.map((it) => ({ id: it.slug, kind: 'critter', cat: assetCategory, emoji: it.emoji, label: it.label }));
}

// Tabs shown on the jigsaw picture picker.
export const CATEGORY_ICON = {
  favorites: '⭐',
  monster: '👾',
  animal: '🐾',
  bird: '🐦',
  insect: '🐛',
  aquarium: '🐠',
  vehicle: '🚗',
  dragon: '🐉',
  dino: '🦖',
};

export const JIGSAW_CATEGORIES = [
  { id: 'monster', items: critterJigItems('monster', MONSTER_ITEMS) },
  { id: 'animal', items: critterJigItems('animal', ANIMAL_ITEMS) },
  { id: 'bird', items: critterJigItems('bird', BIRD_ITEMS) },
  { id: 'insect', items: critterJigItems('insect', INSECT_ITEMS) },
  { id: 'aquarium', items: critterJigItems('aquarium', AQUARIUM_ITEMS) },
  { id: 'vehicle', items: VEHICLE_EMOJI.map((id) => ({ id, kind: 'emoji', cat: 'vehicle' })) },
  { id: 'dragon', items: critterJigItems('dragon', DRAGON_ITEMS) },
  { id: 'dino', items: critterJigItems('dinosaur', DINOSAUR_ITEMS) },
];
export const JIGSAW_ITEMS = JIGSAW_CATEGORIES.flatMap((c) => c.items);

export function findJigsawItem(id) {
  return JIGSAW_ITEMS.find((it) => it.id === id);
}

export function mascotLabel(id, t) {
  return t('mascot' + id.charAt(0).toUpperCase() + id.slice(1));
}

export function jigCatLabel(id, t) {
  return t('jigCat' + id.charAt(0).toUpperCase() + id.slice(1));
}

export function pictureLabel(id, t) {
  const item = findJigsawItem(id);
  if (item.kind === 'mascot') return mascotLabel(id, t);
  if (item.kind === 'critter') return item.label;
  return id;
}

const pictureUrlCache = {};
export function pictureDataUrl(id) {
  if (pictureUrlCache[id]) return pictureUrlCache[id];
  const item = findJigsawItem(id);
  let url;

  if (item.kind === 'mascot') {
    const [c1, c2] = BG_GRADIENT[id];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
      </linearGradient></defs>
      <rect width="300" height="300" fill="url(#g)"/>
      <circle cx="250" cy="45" r="26" fill="#FFC93C" opacity="0.9"/>
      <ellipse cx="150" cy="300" rx="220" ry="70" fill="#0F6B47" opacity="0.55"/>
      <circle cx="40" cy="60" r="10" fill="#FFFFFF" opacity="0.6"/>
      <circle cx="70" cy="40" r="6" fill="#FFFFFF" opacity="0.6"/>
      <g transform="translate(50,55) scale(1)">${MASCOT_SHAPES[id]}</g>
    </svg>`;
    url = 'data:image/svg+xml,' + encodeURIComponent(svg);
  } else if (item.kind === 'critter' && getImage(item.cat, id)) {
    // Real artwork exists — jigsaw can slice a plain raster image directly.
    url = getImage(item.cat, id);
  } else {
    // No artwork yet (or a plain-emoji vehicle) — synthesize a placeholder.
    const glyph = item.kind === 'critter' ? item.emoji : id;
    const [c1, c2] = CATEGORY_GRADIENT[item.cat] || CATEGORY_GRADIENT.animal;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
      </linearGradient></defs>
      <rect width="300" height="300" fill="url(#g)"/>
      <circle cx="250" cy="45" r="26" fill="#FFC93C" opacity="0.9"/>
      <ellipse cx="150" cy="300" rx="220" ry="60" fill="${c2}" opacity="0.35"/>
      <text x="150" y="180" font-size="170" text-anchor="middle" dominant-baseline="middle">${glyph}</text>
    </svg>`;
    url = 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  pictureUrlCache[id] = url;
  return url;
}

// Shared pool for games that need many simultaneously-distinguishable
// "tokens" (memory match pairs, shop customers): our 3 mascots plus every
// animal + bird + insect + aquarium critter. Each is a stable object so
// reference equality keeps working for memory-match pairing.
// Render with <TokenIcon token=.../>.
export const MASCOT_TOKENS = MASCOTS.map((name) => ({ render: 'mascot', name }));
function critterTokens(category, items) {
  return items.map((item) => ({ render: 'critter', item: { ...item, category } }));
}
export const BIG_TOKEN_POOL = MASCOT_TOKENS.concat(
  critterTokens('animal', ANIMAL_ITEMS),
  critterTokens('bird', BIRD_ITEMS),
  critterTokens('insect', INSECT_ITEMS),
  critterTokens('aquarium', AQUARIUM_ITEMS)
);
