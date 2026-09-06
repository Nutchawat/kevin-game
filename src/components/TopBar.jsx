import { useLang } from '../i18n';
import { sfxTap } from '../audio';

const TITLE_KEYS = {
  menu: 'topbarMenu',
  match: 'topbarMatch',
  jigsaw: 'topbarJigsaw',
  draw: 'topbarDraw',
  shop: 'topbarShop',
  pet: 'topbarPet',
  body: 'topbarBody',
};

export default function TopBar({ view, onHome, lang, onToggleLang }) {
  const { t } = useLang();

  const handleHome = () => { sfxTap(); onHome(); };
  const handleLang = () => { sfxTap(); onToggleLang(); };

  return (
    <div className="topbar">
      <button
        className="icon-btn"
        aria-label={t('homeAria')}
        hidden={view === 'menu'}
        onClick={handleHome}
      >
        🏠
      </button>
      <div className="topbar-title">{t(TITLE_KEYS[view] || 'topbarMenu')}</div>
      <div className="topbar-spacer" />
      <button className="icon-btn lang-btn" aria-label={t('langAria')} onClick={handleLang}>
        {lang === 'en' ? 'EN' : 'TH'}
      </button>
    </div>
  );
}
