/* Illustrations for the landing page, drawn in code so they stay crisp and tiny.
   Colours are the page palette: chilli, turmeric, tamarind, leaf, cream. */

const C = {
  chilli: "#cd0000",
  turmeric: "#f2b631",
  tamarind: "#4a0d08",
  leaf: "#2f7a3e",
  cream: "#f6f3ec",
  kraft: "#c98b4b",
  kraftDark: "#a86c33",
  rice: "#f7ead0",
};

/** The "fatafat" lightning bolt, centred on (x, y). */
function Bolt({ x, y, size = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M4-22-14 4h12l-4 18L16-6H4Z"
      fill={C.turmeric}
      stroke={C.cream}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  );
}

/** A takeaway bag and a biryani handi, still steaming. */
export function OrderArt({ className = "", ...rest }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden {...rest}>
      <ellipse cx="165" cy="224" rx="140" ry="10" fill={C.tamarind} opacity="0.18" />
      {/* bag */}
      <path d="M80 92c0-44 60-44 60 0" fill="none" stroke={C.kraftDark} strokeWidth="9" strokeLinecap="round" />
      <path d="M48 92h124l10 130H38Z" fill={C.kraft} />
      <path d="M48 92h124l2 22H46Z" fill={C.kraftDark} />
      <circle cx="110" cy="162" r="31" fill={C.chilli} />
      <Bolt x={110} y={162} size={1} />
      {/* handi */}
      <path d="M190 150c-3 74 106 74 103 0Z" fill={C.tamarind} />
      <path d="M196 150c8-46 82-46 90 0Z" fill={C.rice} />
      {[[214, 138], [232, 122], [256, 116], [270, 134], [240, 140], [222, 128], [262, 128]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="4.5" ry="1.8" fill={i % 2 ? C.turmeric : "#e8a33b"} transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
      <ellipse cx="248" cy="124" rx="13" ry="10" fill="#fff" />
      <circle cx="248" cy="124" r="5.5" fill={C.turmeric} />
      <ellipse cx="226" cy="117" rx="9" ry="4" fill={C.leaf} transform="rotate(-30 226 117)" />
      <ellipse cx="268" cy="118" rx="8" ry="3.5" fill={C.leaf} transform="rotate(25 268 118)" />
      <ellipse cx="241.5" cy="150" rx="52" ry="9" fill="none" stroke="#6b1a10" strokeWidth="7" />
      {/* steam */}
      {[222, 244, 266].map((x, i) => (
        <path key={x} className="thali-steam" style={{ "--i": i }} d={`M${x} 94c-7-9 7-14 0-26`} fill="none" stroke={C.tamarind} strokeWidth="4" strokeLinecap="round" opacity="0.5" />
      ))}
      {/* a green chilli rolled to the front */}
      <path d="M40 214c26 8 62 6 82-8" fill="none" stroke={C.leaf} strokeWidth="9" strokeLinecap="round" />
      <path d="M122 206l10-8" stroke="#1f5a2c" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** A small restaurant front: sign, striped awning, a cook at the window, open door. */
export function KitchenArt({ className = "", ...rest }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden {...rest}>
      <ellipse cx="160" cy="226" rx="140" ry="8" fill="#000" opacity="0.18" />
      <rect x="40" y="72" width="240" height="152" rx="4" fill={C.cream} />
      {/* sign */}
      <rect x="30" y="34" width="260" height="40" rx="6" fill={C.chilli} />
      <text x="160" y="66" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="28" letterSpacing="3" fill={C.cream}>RASOI</text>
      {/* awning */}
      {Array.from({ length: 10 }, (_, k) => (
        <g key={k}>
          <rect x={34 + k * 25.2} y="74" width="25.2" height="26" fill={k % 2 ? C.cream : C.turmeric} />
          <path d={`M${34 + k * 25.2} 100a12.6 11 0 0 0 25.2 0`} fill={k % 2 ? C.cream : C.turmeric} />
        </g>
      ))}
      <path d="M34 74h252" stroke={C.tamarind} strokeWidth="3" />
      {/* window with the cook */}
      <rect x="58" y="126" width="118" height="72" rx="4" fill={C.tamarind} />
      <path d="M68 126v-6M166 126v-6" stroke={C.tamarind} strokeWidth="3" />
      <circle cx="104" cy="160" r="13" fill="#d9a77a" />
      <path d="M88 146c-6-14 10-20 16-12 6-8 22-2 16 12Z" fill="#fff" />
      <path d="M84 198c0-20 10-26 20-26s20 6 20 26Z" fill="#fff" />
      <path d="M132 186h40" stroke={C.cream} strokeWidth="4" strokeLinecap="round" />
      <path d="M140 186c0-14 26-14 26 0" fill={C.turmeric} />
      <path d="M146 172c-4-6 4-8 0-14M158 172c-4-6 4-8 0-14" stroke={C.cream} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
      <rect x="54" y="196" width="126" height="8" rx="2" fill={C.chilli} />
      {/* door + sign */}
      <rect x="196" y="124" width="64" height="100" rx="3" fill={C.leaf} />
      <rect x="204" y="134" width="48" height="36" rx="2" fill="#24602f" />
      <circle cx="250" cy="180" r="3.5" fill={C.turmeric} />
      <path d="M216 142l12-12 12 12" fill="none" stroke={C.cream} strokeWidth="2" />
      <rect x="208" y="142" width="40" height="20" rx="3" fill={C.turmeric} />
      <text x="228" y="157" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="12" letterSpacing="1" fill={C.tamarind}>OPEN</text>
      {/* tulsi pot */}
      <path d="M268 224l4-22h20l4 22Z" fill={C.chilli} />
      <ellipse cx="276" cy="190" rx="6" ry="13" fill={C.leaf} transform="rotate(-20 276 190)" />
      <ellipse cx="288" cy="188" rx="6" ry="13" fill="#3d9450" transform="rotate(18 288 188)" />
    </svg>
  );
}

/** A rider on a scooter with the delivery box, speed lines behind. */
export function RiderArt({ className = "", ...rest }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden {...rest}>
      <ellipse cx="170" cy="222" rx="130" ry="8" fill="#000" opacity="0.18" />
      {[96, 124, 152].map((y, i) => (
        <path key={y} d={`M${14 + i * 8} ${y}h${34 - i * 6}`} stroke={C.cream} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
      ))}
      {/* box */}
      <rect x="54" y="80" width="78" height="62" rx="8" fill={C.chilli} />
      <path d="M54 96h78" stroke={C.tamarind} strokeWidth="3" opacity="0.4" />
      <Bolt x={93} y={118} size={0.75} />
      {/* scooter body */}
      <path d="M62 176c0-30 24-36 56-36h64c18 0 26 14 30 36Z" fill={C.cream} />
      <path d="M118 176h96" stroke={C.tamarind} strokeWidth="5" strokeLinecap="round" />
      <path d="M208 178l22-88" stroke={C.cream} strokeWidth="12" strokeLinecap="round" />
      <path d="M222 86h28" stroke={C.tamarind} strokeWidth="7" strokeLinecap="round" />
      <circle cx="234" cy="108" r="7" fill={C.turmeric} />
      <path d="M226 186a26 26 0 0 1 46-14" fill="none" stroke={C.cream} strokeWidth="8" strokeLinecap="round" />
      {/* wheels */}
      {[96, 248].map((x) => (
        <g key={x}>
          <circle cx={x} cy="194" r="24" fill={C.tamarind} />
          <circle cx={x} cy="194" r="9" fill={C.cream} />
        </g>
      ))}
      {/* rider */}
      <path d="M150 140l28 4 8 28" fill="none" stroke={C.tamarind} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M146 140c2-30 14-48 32-54" fill="none" stroke={C.turmeric} strokeWidth="22" strokeLinecap="round" />
      <path d="M178 94l44-6" stroke={C.turmeric} strokeWidth="10" strokeLinecap="round" />
      <circle cx="186" cy="62" r="21" fill={C.chilli} />
      <path d="M190 52h18a6 6 0 0 1 0 14h-14Z" fill={C.tamarind} />
      <path d="M166 62h12" stroke={C.cream} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ---- loose garnish that floats around the hero thali ---- */

export function Chilli({ className = "" }) {
  return (
    <svg viewBox="0 0 80 40" className={className} aria-hidden>
      <path d="M8 22c18 14 46 12 62-4" fill="none" stroke={C.leaf} strokeWidth="11" strokeLinecap="round" />
      <path d="M70 18l6-8" stroke="#1f5a2c" strokeWidth="5" strokeLinecap="round" />
      <path d="M18 26c12 6 26 6 38 0" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

export function OnionRing({ className = "" }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      <ellipse cx="30" cy="30" rx="24" ry="21" fill="none" stroke="#e9c7d6" strokeWidth="7" />
      <ellipse cx="30" cy="30" rx="24" ry="21" fill="none" stroke="#b5457a" strokeWidth="2" opacity="0.6" />
    </svg>
  );
}

export function Lemon({ className = "" }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      <circle cx="30" cy="30" r="26" fill="#f4d23a" />
      <circle cx="30" cy="30" r="21" fill="#fbeb8a" />
      {Array.from({ length: 8 }, (_, k) => (
        <path key={k} d="M30 30L30 11" stroke="#f4d23a" strokeWidth="2.5" transform={`rotate(${k * 45} 30 30)`} />
      ))}
    </svg>
  );
}

export function Mint({ className = "" }) {
  return (
    <svg viewBox="0 0 60 40" className={className} aria-hidden>
      <path d="M4 20C18 2 44 2 56 20 44 38 18 38 4 20Z" fill="#3d9450" />
      <path d="M8 20h44" stroke="#2a6e3a" strokeWidth="2" />
    </svg>
  );
}
