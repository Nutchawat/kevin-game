import { useLang } from '../i18n';
import { sfxTap } from '../audio';
import { CHARACTER_ITEMS } from '../critters';
import { getImage } from '../imageRegistry';

const LOGO_URL = getImage('logo', 'logo');

// Each game gets a little illustrated "mascot professional" instead of a
// generic emoji — whoever you'd actually find running that activity.
const TILES = [
  { view: 'match', cls: 'tile-match', character: 'magician', key: 'tileMatch' },
  { view: 'jigsaw', cls: 'tile-jigsaw', character: 'teacher', key: 'tileJigsaw' },
  { view: 'draw', cls: 'tile-draw', character: 'artist', key: 'tileDraw' },
  { view: 'shop', cls: 'tile-shop', character: 'cashier', key: 'tileShop' },
  { view: 'pet', cls: 'tile-pet', character: 'farmer', key: 'tilePet' },
  { view: 'body', cls: 'tile-body', character: 'doctor', key: 'tileBody' },
];

export default function Menu({ onNavigate }) {
  const { t } = useLang();

  const go = (view) => { sfxTap(); onNavigate(view); };

  return (
    <>
      <div className="menu-hero">
        {LOGO_URL && <img className="menu-logo" src={LOGO_URL} alt="" draggable={false} />}
        <p>{t('tagline')}</p>
      </div>
      <div className="tiles">
        {TILES.map((tile) => {
          const item = CHARACTER_ITEMS.find((c) => c.slug === tile.character);
          const url = item && getImage('character', item.slug);
          return (
            <button key={tile.view} className={`tile ${tile.cls}`} onClick={() => go(tile.view)}>
              {url
                // Cropped to the upper half and scaled up (object-fit:cover
                // + object-position:top on a short, wide box) rather than
                // shrinking the whole figure to fit — a bust portrait reads
                // better at tile size than a tiny full-body figure.
                ? <span className="tile-portrait"><img src={url} alt="" draggable={false} /></span>
                : <span className="emoji">{tile.emoji}</span>}
              <span className="label">{t(tile.key)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
