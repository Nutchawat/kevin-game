import MascotIcon from './MascotIcon';
import CritterIcon from './CritterIcon';

// A "token" is either { render: 'mascot', name } (one of our hand-drawn
// kaiju/gorilla/dragon) or { render: 'critter', item } (an entry from
// critters.js, shown as real art once it exists, emoji until then).
export default function TokenIcon({ token, size = 40 }) {
  if (token.render === 'mascot') return <MascotIcon name={token.name} size={size} />;
  return <CritterIcon item={token.item} size={size} />;
}
