/**
 * Original top-down thali illustration: steel plate, four katoris (dal, raita, palak paneer, rajma),
 * a biryani mound, rotis, green chilli and onion. On load the plate settles and each dish lands
 * in turn, then steam rises (see index.css; respects prefers-reduced-motion).
 *
 * Grains and specks are scattered with a seeded PRNG so the art is identical on every render.
 */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n points spread inside a circle of radius r (sqrt keeps them evenly dense). */
function scatter(seed, n, r) {
  const rand = rng(seed);
  return Array.from({ length: n }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: rand() * 180, v: rand() };
  });
}

const RICE = scatter(7, 150, 64);
const ONION_BITS = scatter(11, 14, 56);
const DAL_TADKA = scatter(3, 16, 34);
const RAITA_BITS = scatter(5, 12, 33);
const PANEER = scatter(9, 6, 26);
const BEANS = scatter(13, 16, 34);
const ROTI_SPOTS = scatter(17, 22, 54);

function Katori({ x, y, i, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="thali-dish" style={{ "--i": i }}>
        <circle r="60" fill="#000" opacity="0.16" transform="translate(3 6)" />
        <circle r="58" fill="url(#steel)" />
        <circle r="52" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
        <circle r="49" fill="url(#steel-inner)" />
        {children}
      </g>
    </g>
  );
}

function Leaf({ x, y, r = 4, rot = 0 }) {
  return <ellipse cx={x} cy={y} rx={r} ry={r * 0.55} fill="#3c8a3a" transform={`rotate(${rot} ${x} ${y})`} />;
}

function Steam({ x, y, i }) {
  return (
    <path
      className="thali-steam"
      style={{ "--i": i }}
      d={`M ${x} ${y} c -10 -14 10 -22 0 -36 c -10 -14 10 -22 0 -36`}
      fill="none"
      stroke="#fff"
      strokeWidth="6"
      strokeLinecap="round"
      filter="url(#soft)"
    />
  );
}

export function Thali({ className }) {
  return (
    <svg
      viewBox="0 0 600 600"
      className={className}
      role="img"
      aria-label="A thali with dal, raita, palak paneer, rajma, biryani and rotis"
    >
      <defs>
        <radialGradient id="plate" cx="42%" cy="38%" r="70%">
          <stop offset="0" stopColor="#fbfaf7" />
          <stop offset="0.55" stopColor="#dedad3" />
          <stop offset="1" stopColor="#b9b3a9" />
        </radialGradient>
        <radialGradient id="well" cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#eeebe5" />
          <stop offset="1" stopColor="#cbc5bb" />
        </radialGradient>
        <radialGradient id="steel" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#d4cfc7" />
          <stop offset="1" stopColor="#a9a298" />
        </radialGradient>
        <radialGradient id="steel-inner" cx="60%" cy="65%" r="70%">
          <stop offset="0" stopColor="#e9e5df" />
          <stop offset="1" stopColor="#bdb6ab" />
        </radialGradient>
        <radialGradient id="dal" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#ffd25a" />
          <stop offset="1" stopColor="#e3980f" />
        </radialGradient>
        <radialGradient id="raita" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fffdf7" />
          <stop offset="1" stopColor="#eae2cf" />
        </radialGradient>
        <radialGradient id="palak" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#4f9445" />
          <stop offset="1" stopColor="#2c6328" />
        </radialGradient>
        <radialGradient id="rajma" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#c23a24" />
          <stop offset="1" stopColor="#7e1a10" />
        </radialGradient>
        <radialGradient id="rice" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fff8e6" />
          <stop offset="1" stopColor="#efd6a0" />
        </radialGradient>
        <radialGradient id="roti" cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#f3d6a4" />
          <stop offset="1" stopColor="#d6a463" />
        </radialGradient>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* plate */}
      <g className="thali-plate">
        <circle cx="306" cy="318" r="258" fill="#3a0500" opacity="0.45" filter="url(#shadow)" />
        <circle cx="300" cy="300" r="256" fill="url(#plate)" />
        <circle cx="300" cy="300" r="246" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
        <circle cx="300" cy="300" r="212" fill="url(#well)" />
        <circle cx="300" cy="300" r="212" fill="none" stroke="#a9a298" strokeOpacity="0.5" strokeWidth="1.5" />
      </g>

      {/* rotis, tucked under the plate edge */}
      <g transform="translate(150 352)">
        <g className="thali-dish" style={{ "--i": 5 }}>
          {[
            { dx: -18, dy: 16 },
            { dx: 10, dy: -8 },
          ].map(({ dx, dy }, k) => (
            <g key={k} transform={`translate(${dx} ${dy})`}>
              <circle r="66" fill="#000" opacity="0.14" transform="translate(3 5)" />
              <circle r="64" fill="url(#roti)" />
              {ROTI_SPOTS.map((s, j) => (
                <ellipse
                  key={j}
                  cx={s.x}
                  cy={s.y}
                  rx={2 + s.v * 4}
                  ry={1.4 + s.v * 2.4}
                  fill="#8a4f1c"
                  opacity={0.25 + s.v * 0.4}
                  transform={`rotate(${s.rot} ${s.x} ${s.y})`}
                />
              ))}
            </g>
          ))}
        </g>
      </g>

      {/* biryani mound, centre */}
      <g transform="translate(300 300)">
        <g className="thali-dish" style={{ "--i": 4 }}>
          <circle r="74" fill="#000" opacity="0.14" transform="translate(3 6)" />
          <circle r="72" fill="url(#rice)" />
          {RICE.map((g, j) => (
            <ellipse
              key={j}
              cx={g.x}
              cy={g.y}
              rx="5"
              ry="1.8"
              fill={g.v > 0.72 ? "#f29a2e" : g.v > 0.55 ? "#ffd27a" : "#fffaf0"}
              transform={`rotate(${g.rot} ${g.x} ${g.y})`}
            />
          ))}
          {ONION_BITS.map((b, j) => (
            <path
              key={j}
              d={`M ${b.x - 4} ${b.y} q 4 -5 8 0`}
              stroke="#7b3b12"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              transform={`rotate(${b.rot} ${b.x} ${b.y})`}
            />
          ))}
          {/* half boiled egg and mint */}
          <ellipse cx="18" cy="-14" rx="17" ry="13" fill="#fffdf6" stroke="#eadfc6" />
          <circle cx="20" cy="-14" r="7" fill="#f6b52e" />
          <Leaf x={-26} y={22} r={7} rot={30} />
          <Leaf x={-16} y={30} r={6} rot={-20} />
        </g>
      </g>

      {/* dal */}
      <Katori x={220} y={186} i={0}>
        <circle r="44" fill="url(#dal)" />
        <ellipse cx="-8" cy="-10" rx="14" ry="6" fill="#ffe08a" opacity="0.8" transform="rotate(-25 -8 -10)" />
        {DAL_TADKA.map((d, j) =>
          d.v > 0.6 ? (
            <Leaf key={j} x={d.x} y={d.y} r={3} rot={d.rot} />
          ) : (
            <circle key={j} cx={d.x} cy={d.y} r={1.6 + d.v * 2} fill="#7a2a0a" />
          ),
        )}
      </Katori>

      {/* raita */}
      <Katori x={380} y={186} i={1}>
        <circle r="44" fill="url(#raita)" />
        {RAITA_BITS.map((b, j) =>
          b.v > 0.45 ? (
            <g key={j}>
              <circle cx={b.x} cy={b.y} r="4.5" fill="#a8d38a" />
              <circle cx={b.x} cy={b.y} r="1.8" fill="#e9f5dc" />
            </g>
          ) : (
            <circle key={j} cx={b.x} cy={b.y} r="1.3" fill="#c0391b" />
          ),
        )}
        <Leaf x={6} y={-4} r={6} rot={40} />
      </Katori>

      {/* palak paneer */}
      <Katori x={436} y={338} i={2}>
        <circle r="44" fill="url(#palak)" />
        <path d="M -24 6 q 12 -12 26 -2 t 22 -4" stroke="#f3ead6" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />
        {PANEER.map((p, j) => (
          <rect
            key={j}
            x={p.x - 6}
            y={p.y - 6}
            width="12"
            height="12"
            rx="2.5"
            fill="#fdf3dc"
            stroke="#e6d3ad"
            transform={`rotate(${p.rot} ${p.x} ${p.y})`}
          />
        ))}
      </Katori>

      {/* rajma */}
      <Katori x={290} y={440} i={3}>
        <circle r="44" fill="url(#rajma)" />
        {BEANS.map((b, j) => (
          <ellipse
            key={j}
            cx={b.x}
            cy={b.y}
            rx="6"
            ry="3.6"
            fill="#5c120b"
            stroke="#8e2a1c"
            strokeWidth="0.8"
            transform={`rotate(${b.rot} ${b.x} ${b.y})`}
          />
        ))}
        <path d="M -20 -10 q 10 8 20 0 t 18 2" stroke="#fff5e8" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <Leaf x={10} y={14} r={4} rot={10} />
      </Katori>

      {/* green chilli and onion rings on the plate */}
      <g transform="translate(300 112)">
        <g className="thali-dish" style={{ "--i": 6 }}>
          <path d="M -34 8 C -14 -10 16 -10 38 2" stroke="#2f8a2c" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M 38 2 l 10 -6" stroke="#5c3b14" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(400 452)">
        <g className="thali-dish" style={{ "--i": 6 }}>
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(${k * 16} ${k * 10})`}>
              <circle r="15" fill="none" stroke="#c77fae" strokeWidth="4" />
              <circle r="9" fill="none" stroke="#e7c0da" strokeWidth="2.5" />
            </g>
          ))}
        </g>
      </g>

      {/* steam over the hot dishes */}
      <Steam x={214} y={164} i={0} />
      <Steam x={296} y={270} i={1} />
      <Steam x={286} y={420} i={2} />
    </svg>
  );
}
