// Auto-discovers whatever illustration files already exist under
// src/assets/<category>/*.png — drop a new PNG in (named to match a slug in
// critters.js) and it appears here on the next dev-server refresh or build.
// No imports or registration needed anywhere else.
const files = import.meta.glob('/src/assets/**/*.{png,webp,jpg,jpeg}', { eager: true, import: 'default' });

function findUrl(category, slug) {
  for (const ext of ['png', 'webp', 'jpg', 'jpeg']) {
    const url = files[`/src/assets/${category}/${slug}.${ext}`];
    if (url) return url;
  }
  return null;
}

const cache = {};

// Returns the image URL for a given category+slug, or null if that piece of
// art hasn't been made yet (callers should fall back to an emoji/SVG icon).
export function getImage(category, slug) {
  const key = category + '/' + slug;
  if (!(key in cache)) cache[key] = findUrl(category, slug);
  return cache[key];
}
