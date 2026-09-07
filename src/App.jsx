import { useEffect, useState } from 'react';
import { I18N, LangContext } from './i18n';
import { getImage } from './imageRegistry';
import TopBar from './components/TopBar';
import Menu from './games/Menu';
import MatchGame from './games/MatchGame';
import JigsawGame from './games/JigsawGame';
import DrawGame from './games/DrawGame';
import ShopGame from './games/ShopGame';
import PetGame from './games/PetGame';
import BodyGame from './games/BodyGame';

const STAGE_BG_URL = getImage('landing-page', 'background');

export default function App() {
  const [view, setView] = useState('menu');
  const [lang, setLang] = useState('en');
  // Bumped every time a game view is (re-)entered from the menu, forcing a
  // fresh round — mirrors the original page's "always start over" behaviour.
  const [sessionKey, setSessionKey] = useState(0);

  const t = (key) => I18N[lang][key] || I18N.en[key] || key;

  useEffect(() => {
    document.title = t('appTitle');
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  function goHome() {
    setView('menu');
  }
  function navigate(nextView) {
    setSessionKey((k) => k + 1);
    setView(nextView);
  }
  function toggleLang() {
    setLang((l) => (l === 'en' ? 'th' : 'en'));
  }

  let content;
  switch (view) {
    case 'match': content = <MatchGame key={sessionKey} onMenu={goHome} />; break;
    case 'jigsaw': content = <JigsawGame key={sessionKey} />; break;
    case 'draw': content = <DrawGame key={sessionKey} />; break;
    case 'shop': content = <ShopGame key={sessionKey} />; break;
    case 'pet': content = <PetGame key={sessionKey} onMenu={goHome} />; break;
    case 'body': content = <BodyGame key={sessionKey} onMenu={goHome} />; break;
    default: content = <Menu onNavigate={navigate} />;
  }

  return (
    <LangContext.Provider value={{ lang, t }}>
      <div className="world">
        <div className="stage">
          {STAGE_BG_URL && <img className="stage-bg" src={STAGE_BG_URL} alt="" draggable={false} />}
          <TopBar view={view} onHome={goHome} lang={lang} onToggleLang={toggleLang} />
          <div className="app">{content}</div>
        </div>
      </div>
    </LangContext.Provider>
  );
}
