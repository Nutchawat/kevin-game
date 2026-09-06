// Hidden sprite sheet: each mascot's shapes live once as an SVG <symbol>,
// referenced everywhere else via <use href="#mon-...">.
export default function MascotDefs() {
  return (
    <svg style={{ display: 'none' }} aria-hidden="true">
      <symbol
        id="mon-kaiju"
        viewBox="0 0 200 200"
        dangerouslySetInnerHTML={{
          __html: `
          <ellipse cx="100" cy="135" rx="62" ry="52" fill="#2FA365"/>
          <ellipse cx="100" cy="145" rx="34" ry="30" fill="#D9F7DD"/>
          <polygon points="70,90 80,58 90,90" fill="#12703F"/>
          <polygon points="95,85 105,50 115,85" fill="#12703F"/>
          <polygon points="120,90 130,60 140,90" fill="#12703F"/>
          <circle cx="100" cy="85" r="42" fill="#2FA365"/>
          <circle cx="82" cy="80" r="14" fill="#FFFFFF"/>
          <circle cx="118" cy="80" r="14" fill="#FFFFFF"/>
          <circle cx="84" cy="82" r="6" fill="#123524"/>
          <circle cx="120" cy="82" r="6" fill="#123524"/>
          <path d="M85 102 Q100 112 115 102" stroke="#123524" stroke-width="4" fill="none" stroke-linecap="round"/>
          <ellipse cx="52" cy="150" rx="14" ry="20" fill="#2FA365"/>
          <ellipse cx="148" cy="150" rx="14" ry="20" fill="#2FA365"/>
        `,
        }}
      />
      <symbol
        id="mon-gorilla"
        viewBox="0 0 200 200"
        dangerouslySetInnerHTML={{
          __html: `
          <ellipse cx="100" cy="140" rx="66" ry="50" fill="#6B4A32"/>
          <ellipse cx="100" cy="150" rx="32" ry="26" fill="#C79A6B"/>
          <ellipse cx="42" cy="132" rx="16" ry="34" fill="#6B4A32"/>
          <ellipse cx="158" cy="132" rx="16" ry="34" fill="#6B4A32"/>
          <circle cx="100" cy="80" r="46" fill="#6B4A32"/>
          <circle cx="68" cy="66" r="14" fill="#553921"/>
          <circle cx="132" cy="66" r="14" fill="#553921"/>
          <ellipse cx="100" cy="92" rx="26" ry="20" fill="#C79A6B"/>
          <circle cx="86" cy="80" r="12" fill="#FFFFFF"/>
          <circle cx="114" cy="80" r="12" fill="#FFFFFF"/>
          <circle cx="88" cy="82" r="5" fill="#1A1008"/>
          <circle cx="116" cy="82" r="5" fill="#1A1008"/>
          <ellipse cx="100" cy="100" rx="7" ry="5" fill="#1A1008"/>
          <path d="M86 108 Q100 116 114 108" stroke="#1A1008" stroke-width="4" fill="none" stroke-linecap="round"/>
        `,
        }}
      />
      <symbol
        id="mon-dragon"
        viewBox="0 0 200 200"
        dangerouslySetInnerHTML={{
          __html: `
          <path d="M40 132 Q8 112 28 88 Q45 100 56 120 Z" fill="#7C5CFF"/>
          <path d="M160 132 Q192 112 172 88 Q155 100 144 120 Z" fill="#7C5CFF"/>
          <path d="M150 150 Q178 160 172 182 Q155 176 146 158 Z" fill="#FF6B5B"/>
          <ellipse cx="100" cy="135" rx="55" ry="48" fill="#FF6B5B"/>
          <ellipse cx="100" cy="146" rx="28" ry="24" fill="#FFD9CF"/>
          <circle cx="100" cy="80" r="38" fill="#FF6B5B"/>
          <polygon points="82,50 88,30 95,50" fill="#FFC93C"/>
          <polygon points="105,50 112,30 118,50" fill="#FFC93C"/>
          <circle cx="86" cy="78" r="12" fill="#FFFFFF"/>
          <circle cx="114" cy="78" r="12" fill="#FFFFFF"/>
          <circle cx="88" cy="80" r="5" fill="#40210F"/>
          <circle cx="116" cy="80" r="5" fill="#40210F"/>
          <path d="M88 96 Q100 104 112 96" stroke="#40210F" stroke-width="4" fill="none" stroke-linecap="round"/>
        `,
        }}
      />
    </svg>
  );
}
