import { getImage } from '../imageRegistry';

// Shows the real illustration for {category, slug} once it exists;
// falls back to the placeholder emoji until then. This is the one place
// every game should render a critter through, so artwork lights up
// everywhere automatically as it's dropped into src/assets/<category>/.
export default function CritterIcon({ item, size = 40 }) {
  const url = getImage(item.category, item.slug);
  if (url) {
    return (
      <img
        src={url}
        alt={item.label}
        width={size}
        height={size}
        style={{ objectFit: 'contain', display: 'block' }}
        draggable={false}
      />
    );
  }
  return (
    <span style={{ fontSize: size * 0.8, lineHeight: 1 }} role="img" aria-label={item.label}>
      {item.emoji}
    </span>
  );
}
