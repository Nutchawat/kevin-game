import CritterIcon from './CritterIcon';

// A "token" wraps a critters.js entry so memory-match/shop/pet games can
// all draw from one shared, interchangeable pool. Render with <TokenIcon token=.../>.
export default function TokenIcon({ token, size = 40 }) {
  return <CritterIcon item={token.item} size={size} />;
}
