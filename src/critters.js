// Master catalogue of every illustrated character the game is designed to use.
//
// Each entry is { slug, label, emoji }. `slug` doubles as the exact filename
// (without extension) expected at src/assets/<category>/<slug>.png — drop a
// matching PNG in and it is picked up automatically the next time the app
// builds/refreshes (see imageRegistry.js), no code changes required.
// `emoji` is only ever shown as a placeholder for items that don't have
// artwork yet; once a PNG lands for a slug, the real image always wins.

export const ANIMAL_ITEMS = [
  { slug: 'elephant', label: 'Elephant', emoji: '🐘' },
  { slug: 'lion', label: 'Lion', emoji: '🦁' },
  { slug: 'tiger', label: 'Tiger', emoji: '🐯' },
  { slug: 'dog', label: 'Dog', emoji: '🐶' },
  { slug: 'cat', label: 'Cat', emoji: '🐱' },
  { slug: 'goat', label: 'Goat', emoji: '🐐' },
  { slug: 'pig', label: 'Pig', emoji: '🐷' },
  { slug: 'sheep', label: 'Sheep', emoji: '🐑' },
  { slug: 'cow', label: 'Cow', emoji: '🐄' },
  { slug: 'horse', label: 'Horse', emoji: '🐴' },
  { slug: 'zebra', label: 'Zebra', emoji: '🦓' },
  { slug: 'monkey', label: 'Monkey', emoji: '🐒' },
  { slug: 'bull', label: 'Bull', emoji: '🐂' },
  { slug: 'otter', label: 'Otter', emoji: '🦦' },
  { slug: 'mole', label: 'Mole', emoji: '🦔' },
  { slug: 'bear', label: 'Bear', emoji: '🐻' },
  { slug: 'rhinoceros', label: 'Rhinoceros', emoji: '🦏' },
  { slug: 'iguana', label: 'Iguana', emoji: '🦎' },
  { slug: 'chameleon', label: 'Chameleon', emoji: '🦎' },
  { slug: 'reindeer', label: 'Reindeer', emoji: '🦌' },
  { slug: 'sloth', label: 'Sloth', emoji: '🦥' },
  { slug: 'rabbit', label: 'Rabbit', emoji: '🐰' },
  { slug: 'fox', label: 'Fox', emoji: '🦊' },
  { slug: 'wolf', label: 'Wolf', emoji: '🐺' },
  { slug: 'mouse', label: 'Mouse', emoji: '🐭' },
  { slug: 'crocodile', label: 'Crocodile', emoji: '🐊' },
];

// Split out of Animal into their own categories.
export const BIRD_ITEMS = [
  { slug: 'stork', label: 'Stork', emoji: '🦢' },
  { slug: 'crow', label: 'Crow', emoji: '🐦‍⬛' },
  { slug: 'bird', label: 'Bird', emoji: '🐦' },
  { slug: 'flamingo', label: 'Flamingo', emoji: '🦩' },
  { slug: 'duck', label: 'Duck', emoji: '🦆' },
  { slug: 'chicken', label: 'Chicken', emoji: '🐔' },
];

export const INSECT_ITEMS = [
  { slug: 'fly', label: 'Fly', emoji: '🪰' },
  { slug: 'bee', label: 'Bee', emoji: '🐝' },
  { slug: 'beetle', label: 'Beetle', emoji: '🪲' },
  { slug: 'bombardier-beetle', label: 'Bombardier Beetle', emoji: '🪲' },
  { slug: 'worm', label: 'Worm', emoji: '🪱' },
  { slug: 'ant', label: 'Ant', emoji: '🐜' },
  { slug: 'grasshopper', label: 'Grasshopper', emoji: '🦗' },
  { slug: 'dragonfly', label: 'Dragonfly', emoji: '🐞' },
  { slug: 'caterpillar', label: 'Caterpillar', emoji: '🐛' },
  { slug: 'butterfly', label: 'Butterfly', emoji: '🦋' },
  { slug: 'spider', label: 'Spider', emoji: '🕷️' },
];

export const AQUARIUM_ITEMS = [
  { slug: 'jellyfish', label: 'Jellyfish', emoji: '🪼' },
  { slug: 'frog', label: 'Frog', emoji: '🐸' },
  { slug: 'shrimp', label: 'Shrimp', emoji: '🦐' },
  { slug: 'crab', label: 'Crab', emoji: '🦀' },
  { slug: 'turtle', label: 'Turtle', emoji: '🐢' },
  { slug: 'shark', label: 'Shark', emoji: '🦈' },
  { slug: 'seahorse', label: 'Seahorse', emoji: '🌀' },
  { slug: 'whale', label: 'Whale', emoji: '🐋' },
  { slug: 'killer-whale', label: 'Killer Whale', emoji: '🐳' },
  { slug: 'seal', label: 'Seal', emoji: '🦭' },
  { slug: 'penguin', label: 'Penguin', emoji: '🐧' },
  { slug: 'polar-bear', label: 'Polar Bear', emoji: '🐻‍❄️' },
  { slug: 'shell', label: 'Shell', emoji: '🐚' },
  { slug: 'starfish', label: 'Starfish', emoji: '⭐' },
  { slug: 'stingray', label: 'Stingray', emoji: '🐟' },
  { slug: 'pufferfish', label: 'Pufferfish', emoji: '🐡' },
  { slug: 'goldfish', label: 'Goldfish', emoji: '🐠' },
  { slug: 'crown-fish', label: 'Crown Fish', emoji: '🐠' },
  { slug: 'coral', label: 'Coral', emoji: '🪸' },
];

// Original chibi monster friends — each design is a fresh, cutesy 3D render
// (round eyes, no menacing features) with an original name, not a likeness
// of any copyrighted character.
export const MONSTER_ITEMS = [
  { slug: 'terra', label: 'Terra', emoji: '🦕' },
  { slug: 'bruno', label: 'Bruno', emoji: '🦍' },
  { slug: 'sunny', label: 'Sunny', emoji: '🦋' },
  { slug: 'tri', label: 'Tri', emoji: '🐉' },
  { slug: 'bolt', label: 'Bolt', emoji: '🤖' },
  { slug: 'blaze', label: 'Blaze', emoji: '🐲' },
  { slug: 'rosie', label: 'Rosie', emoji: '🌸' },
  { slug: 'chip', label: 'Chip', emoji: '🐦' },
  { slug: 'slick', label: 'Slick', emoji: '🟢' },
  { slug: 'nova', label: 'Nova', emoji: '💎' },
  { slug: 'ruby', label: 'Ruby', emoji: '🦀' },
  { slug: 'goldie', label: 'Goldie', emoji: '🐉' },
  { slug: 'ember', label: 'Ember', emoji: '🔥' },
  { slug: 'mocha', label: 'Mocha', emoji: '🦋' },
  { slug: 'buzz', label: 'Buzz', emoji: '🪲' },
  { slug: 'rocky', label: 'Rocky', emoji: '🦔' },
  { slug: 'pip', label: 'Pip', emoji: '🦕' },
];

export const DRAGON_ITEMS = [
  { slug: 'firedrake', label: 'Firedrake', emoji: '🔥' },
  { slug: 'wyvern', label: 'Wyvern', emoji: '🐲' },
  { slug: 'amphitere', label: 'Amphitere', emoji: '🐍' },
  { slug: 'drake', label: 'Drake', emoji: '🐉' },
  { slug: 'wyrm', label: 'Wyrm', emoji: '🐍' },
  { slug: 'hydra', label: 'Hydra', emoji: '🐍' },
  { slug: 'lindworm', label: 'Lindworm', emoji: '🐍' },
  { slug: 'chinese-long', label: 'Chinese Long (Loong)', emoji: '🐉' },
  { slug: 'ryu', label: 'Ryu', emoji: '🐲' },
];

export const DINOSAUR_ITEMS = [
  { slug: 't-rex', label: 'T-Rex', emoji: '🦖' },
  { slug: 'pteranodon', label: 'Pteranodon', emoji: '🦅' },
  { slug: 'brachiosaurus', label: 'Brachiosaurus', emoji: '🦕' },
  { slug: 'triceratops', label: 'Triceratops', emoji: '🦕' },
  { slug: 'velociraptor', label: 'Velociraptor', emoji: '🦖' },
  { slug: 'spinosaurus', label: 'Spinosaurus', emoji: '🦖' },
  { slug: 'stegosaurus', label: 'Stegosaurus', emoji: '🦕' },
  { slug: 'ankylosaurus', label: 'Ankylosaurus', emoji: '🦕' },
  { slug: 'allosaurus', label: 'Allosaurus', emoji: '🦖' },
  { slug: 'giganotosaurus', label: 'Giganotosaurus', emoji: '🦖' },
  { slug: 'dilophosaurus', label: 'Dilophosaurus', emoji: '🦖' },
  { slug: 'carnotaurus', label: 'Carnotaurus', emoji: '🦖' },
  { slug: 'parasaurolophus', label: 'Parasaurolophus', emoji: '🦕' },
];

export const CRITTER_CATEGORIES = {
  animal: ANIMAL_ITEMS,
  bird: BIRD_ITEMS,
  insect: INSECT_ITEMS,
  aquarium: AQUARIUM_ITEMS,
  monster: MONSTER_ITEMS,
  dragon: DRAGON_ITEMS,
  dinosaur: DINOSAUR_ITEMS,
};

// Convenience: every item, tagged with which category it belongs to.
export const ALL_CRITTERS = Object.entries(CRITTER_CATEGORIES).flatMap(([category, items]) =>
  items.map((item) => ({ ...item, category }))
);

export function findCritter(category, slug) {
  return CRITTER_CATEGORIES[category]?.find((it) => it.slug === slug);
}
