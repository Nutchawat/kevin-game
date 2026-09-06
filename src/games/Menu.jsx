import { useLang } from '../i18n';
import { sfxTap } from '../audio';
import MascotIcon from '../components/MascotIcon';

const TILES = [
  { view: 'match', cls: 'tile-match', emoji: '🐶🐱', key: 'tileMatch' },
  { view: 'jigsaw', cls: 'tile-jigsaw', emoji: '🧩', key: 'tileJigsaw' },
  { view: 'draw', cls: 'tile-draw', emoji: '🖍️', key: 'tileDraw' },
  { view: 'shop', cls: 'tile-shop', emoji: '🍎🛒', key: 'tileShop' },
  { view: 'pet', cls: 'tile-pet', emoji: '🥚', key: 'tilePet' },
  { view: 'body', cls: 'tile-body', emoji: '🧒', key: 'tileBody' },
];

export default function Menu({ onNavigate }) {
  const { t } = useLang();

  const go = (view) => { sfxTap(); onNavigate(view); };

  return (
    <>
      <div className="menu-hero">
        <div className="peek">
          <MascotIcon name="kaiju" size={56} />
          <MascotIcon name="gorilla" size={56} />
          <MascotIcon name="dragon" size={56} />
        </div>
        <p>{t('tagline')}</p>
      </div>
      <div className="tiles">
        {TILES.map((tile) => (
          <button key={tile.view} className={`tile ${tile.cls}`} onClick={() => go(tile.view)}>
            <span className="emoji">{tile.emoji}</span>
            <span className="label">{t(tile.key)}</span>
          </button>
        ))}
      </div>
    </>
  );
}
