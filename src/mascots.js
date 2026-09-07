import { ANIMAL_ITEMS, BIRD_ITEMS, INSECT_ITEMS, AQUARIUM_ITEMS, MONSTER_ITEMS, DRAGON_ITEMS, DINOSAUR_ITEMS, CHARACTER_ITEMS } from './critters';
import { getImage } from './imageRegistry';

export const VEHICLE_EMOJI = ['🚌', '🚒', '🚜', '🚚', '🏗️', '🚗', '🚲', '🏍️', '🚐'];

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
  character: ['#FFE3B3', '#C97B2E'],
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
  character: '🏴‍☠️',
};

export const JIGSAW_CATEGORIES = [
  { id: 'character', items: critterJigItems('character', CHARACTER_ITEMS) },
  { id: 'monster', items: critterJigItems('monster', MONSTER_ITEMS) },
  { id: 'dino', items: critterJigItems('dinosaur', DINOSAUR_ITEMS) },
  { id: 'dragon', items: critterJigItems('dragon', DRAGON_ITEMS) },
  { id: 'aquarium', items: critterJigItems('aquarium', AQUARIUM_ITEMS) },
  { id: 'animal', items: critterJigItems('animal', ANIMAL_ITEMS) },
  { id: 'bird', items: critterJigItems('bird', BIRD_ITEMS) },
  { id: 'insect', items: critterJigItems('insect', INSECT_ITEMS) },
  { id: 'vehicle', items: VEHICLE_EMOJI.map((id) => ({ id, kind: 'emoji', cat: 'vehicle' })) },
];
export const JIGSAW_ITEMS = JIGSAW_CATEGORIES.flatMap((c) => c.items);

export function findJigsawItem(id) {
  return JIGSAW_ITEMS.find((it) => it.id === id);
}

export function jigCatLabel(id, t) {
  return t('jigCat' + id.charAt(0).toUpperCase() + id.slice(1));
}

export function pictureLabel(id) {
  const item = findJigsawItem(id);
  if (item.kind === 'critter') return item.label;
  return id;
}

const pictureUrlCache = {};
export function pictureDataUrl(id) {
  if (pictureUrlCache[id]) return pictureUrlCache[id];
  const item = findJigsawItem(id);
  let url;

  if (item.kind === 'critter' && getImage(item.cat, id)) {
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
// "tokens" (memory match pairs, pet hatching): every illustrated critter
// category (animal, bird, insect, aquarium, monster, dragon, dinosaur,
// character — everything except vehicle, which has no real art, only
// emoji). Each is a stable object so reference equality keeps working for
// memory-match pairing. Render with <TokenIcon token=.../>.
function critterTokens(category, items) {
  return items.map((item) => ({ render: 'critter', item: { ...item, category } }));
}
export const BIG_TOKEN_POOL = [].concat(
  critterTokens('animal', ANIMAL_ITEMS),
  critterTokens('bird', BIRD_ITEMS),
  critterTokens('insect', INSECT_ITEMS),
  critterTokens('aquarium', AQUARIUM_ITEMS),
  critterTokens('monster', MONSTER_ITEMS),
  critterTokens('dragon', DRAGON_ITEMS),
  critterTokens('dinosaur', DINOSAUR_ITEMS),
  critterTokens('character', CHARACTER_ITEMS)
);
