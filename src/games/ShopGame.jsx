import { useRef, useState } from 'react';
import { pick, shuffle } from '../utils';
import { BIG_TOKEN_POOL } from '../mascots';
import { sfxGood, sfxOops, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import TokenIcon from '../components/TokenIcon';
import Celebration from '../components/Celebration';
import DraggableFood from '../components/DraggableFood';
import { useFloaties } from '../components/Floaties';
import { FOOD_ITEMS as SHOP_ITEMS } from '../foodItems';

const TOTAL_ROUNDS = 5;

function newCustomer() {
  const customer = BIG_TOKEN_POOL[Math.floor(Math.random() * BIG_TOKEN_POOL.length)];
  const want = SHOP_ITEMS[Math.floor(Math.random() * SHOP_ITEMS.length)];
  const shelfItems = shuffle([want].concat(pick(SHOP_ITEMS.filter((i) => i !== want), 5)));
  return { customer, want, shelfItems };
}

export default function ShopGame({ onMenu }) {
  const { t } = useLang();
  const [round, setRound] = useState(0);
  const [scene, setScene] = useState(newCustomer);
  const [wrongItem, setWrongItem] = useState(null);
  const [chosenItem, setChosenItem] = useState(null);
  const [won, setWon] = useState(false);
  const areaRef = useRef(null);
  const [floaties, burst] = useFloaties();

  function replay() {
    setRound(0);
    setScene(newCustomer());
    setWrongItem(null);
    setChosenItem(null);
    setWon(false);
  }

  function handleDrop(item, landedOnMouth, springBack) {
    ensureAudio();
    springBack();
    if (!landedOnMouth) return;
    if (item === scene.want) {
      sfxGood();
      setChosenItem(item);
      const area = areaRef.current;
      if (area) {
        const rect = area.getBoundingClientRect();
        burst('💚', rect.width / 2, 60);
      }
      setTimeout(() => {
        const nextRound = round + 1;
        setRound(nextRound);
        if (nextRound >= TOTAL_ROUNDS) {
          setWon(true);
        } else {
          setScene(newCustomer());
          setChosenItem(null);
        }
      }, 500);
    } else {
      sfxOops();
      setWrongItem(item);
      setTimeout(() => setWrongItem(null), 400);
    }
  }

  return (
    <>
      <div className="shop-dots">
        {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
          <span key={i} className={`dot${i < round ? ' done' : ''}`} />
        ))}
      </div>
      <div ref={areaRef} style={{ position: 'relative' }}>
        {floaties}
        <div className="shop-customer" data-mouth-target>
          <TokenIcon token={scene.customer} size={160} />
          <div className="thought-bubble">
            <span className="thought-bubble-tail t1" />
            <span className="thought-bubble-tail t2" />
            <span className="thought-bubble-emoji">{scene.want}</span>
          </div>
        </div>
        <div className="shelf">
          {scene.shelfItems.map((item, idx) => (
            <div key={idx} className={`shelf-slot${chosenItem === item ? ' chosen' : ''}`}>
              <DraggableFood
                className={`shelf-item${wrongItem === item ? ' wrong' : ''}`}
                onDrop={(landed, springBack) => handleDrop(item, landed, springBack)}
              >
                {item}
              </DraggableFood>
            </div>
          ))}
        </div>
      </div>
      {won && (
        <Celebration
          title={t('shopWinTitle')}
          subtitle={t('shopWinSubtitle')}
          onReplay={replay}
          onMenu={onMenu}
        />
      )}
    </>
  );
}
