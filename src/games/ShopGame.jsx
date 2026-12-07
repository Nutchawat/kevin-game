import { useRef, useState } from 'react';
import { pick } from '../utils';
import { CHARACTER_ITEMS } from '../critters';
import { getImage } from '../imageRegistry';
import { sfxScan, sfxOops, sfxCoin, ensureAudio } from '../audio';
import { useLang } from '../i18n';
import TokenIcon from '../components/TokenIcon';
import DraggableFood from '../components/DraggableFood';
import { useFloaties } from '../components/Floaties';
import { FOOD_ITEMS as SHOP_ITEMS } from '../foodItems';

// Shoppers are always people, never monsters/animals/dragons — drawn only
// from the "character" set (more will be added there over time).
const SHOP_CUSTOMERS = CHARACTER_ITEMS.map((item) => ({ render: 'critter', item: { ...item, category: 'character' } }));

// The 12-item assortment is fixed for the whole session — it never shrinks
// or reshuffles, so there's no bookkeeping needed to guarantee a customer's
// want is buyable: every want is drawn from this same fixed set, and every
// item stays put (reusable) no matter how many customers need it.
const SHELF_SIZE = 12;
// How many customers shop at once (2 rows of 3), each an independent
// self-checkout — filling one's hearts never affects the others.
const CUSTOMER_SIZE = 6;
const MIN_WANTS = 1;
const MAX_WANTS = 2;
// Timings for the checkout sequence: all hearts fill -> short pause ->
// money+sound effect -> customer is replaced.
const CHECKOUT_DELAY = 500;
const CHECKOUT_EFFECT_DURATION = 550;

let customerUid = 0;
function makeCustomer(shelf) {
  const count = MIN_WANTS + Math.floor(Math.random() * (MAX_WANTS - MIN_WANTS + 1));
  const wants = Array.from({ length: count }, () => ({
    item: shelf[Math.floor(Math.random() * shelf.length)],
    filled: false,
  }));
  const customer = SHOP_CUSTOMERS[Math.floor(Math.random() * SHOP_CUSTOMERS.length)];
  return { uid: ++customerUid, customer, wants };
}

// The speech bubble shows the customer's whole order at once (up to 2
// items) — each one gets its own checkmark the moment it's delivered,
// right on top of that item, instead of a separate progress indicator.
function ShopCustomer({ order, wrong, checkout, elRef }) {
  return (
    <div
      ref={elRef}
      className={`shop-customer${wrong ? ' wrong' : ''}${checkout ? ' checkout' : ''}`}
      data-mouth-target={order.uid}
    >
      <div className="thought-bubble">
        {order.wants.map((w, i) => (
          <span key={i} className={`thought-bubble-emoji${w.filled ? ' filled' : ''}`}>
            {w.item}
            {w.filled && <span className="want-check">✅</span>}
          </span>
        ))}
        <span className="thought-bubble-tail t1" />
        <span className="thought-bubble-tail t2" />
      </div>
      <TokenIcon token={order.customer} size={78} />
    </div>
  );
}

export default function ShopGame() {
  const { t } = useLang();
  const [shelf] = useState(() => pick(SHOP_ITEMS, SHELF_SIZE));
  const [customers, setCustomers] = useState(() => Array.from({ length: CUSTOMER_SIZE }, () => makeCustomer(shelf)));
  const [served, setServed] = useState(0);
  const [wrongUid, setWrongUid] = useState(null);
  const [checkoutUid, setCheckoutUid] = useState(null);
  const areaRef = useRef(null);
  const customerElsRef = useRef({});
  const [floaties, burst] = useFloaties();

  function handleDrop(item, landedId, springBack) {
    ensureAudio();
    springBack();
    if (!landedId) return;
    const customer = customers.find((c) => String(c.uid) === landedId);
    if (!customer || checkoutUid === customer.uid) return;

    const slotIdx = customer.wants.findIndex((w) => !w.filled && w.item === item);
    if (slotIdx === -1) {
      sfxOops();
      setWrongUid(customer.uid);
      setTimeout(() => setWrongUid(null), 400);
      return;
    }

    sfxScan();
    const nextWants = customer.wants.map((w, i) => (i === slotIdx ? { ...w, filled: true } : w));
    setCustomers((prev) => prev.map((c) => (c.uid === customer.uid ? { ...c, wants: nextWants } : c)));

    if (nextWants.every((w) => w.filled)) {
      setCheckoutUid(customer.uid);
      setTimeout(() => {
        sfxCoin();
        const area = areaRef.current;
        const el = customerElsRef.current[customer.uid];
        if (area && el) {
          const r1 = area.getBoundingClientRect();
          const r2 = el.getBoundingClientRect();
          burst('💰', r2.left - r1.left + r2.width / 2, r2.top - r1.top);
        }
        setTimeout(() => {
          setCustomers((prev) => prev.map((c) => (c.uid === customer.uid ? makeCustomer(shelf) : c)));
          setCheckoutUid(null);
          setServed((s) => s + 1);
        }, CHECKOUT_EFFECT_DURATION);
      }, CHECKOUT_DELAY);
    }
  }

  const bgUrl = getImage('little-shop', 'background');

  return (
    <div className="shop-page">
      <div className="shop-bg-wrap" ref={areaRef}>
        {bgUrl && <img className="shop-bg" src={bgUrl} alt="" draggable={false} />}
        {floaties}

        <div className="shop-served-badge">🛍️ {served}</div>

        <div className="shop-spacer-top" />
        <div className="shop-queue">
          {customers.map((c) => (
            <ShopCustomer
              key={c.uid}
              order={c}
              wrong={wrongUid === c.uid}
              checkout={checkoutUid === c.uid}
              elRef={(el) => { customerElsRef.current[c.uid] = el; }}
            />
          ))}
        </div>

        <div className="shop-spacer-mid" />
        <div className="shop-shelf">
          {shelf.map((item, idx) => (
            <div key={idx} className="shelf-slot">
              <DraggableFood
                className="shelf-item"
                onDrop={(landed, springBack) => handleDrop(item, landed, springBack)}
              >
                {item}
              </DraggableFood>
            </div>
          ))}
        </div>
        <div className="shop-spacer-bottom" />
      </div>
      <p className="shop-hint">{t('shopHint')}</p>
    </div>
  );
}
