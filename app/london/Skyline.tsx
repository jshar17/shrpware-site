// Original artwork: a night skyline drawn from simple shapes, a starfield and a
// double-decker for the progress track. Nothing here is traced from a photo or
// a logo.

function seeded(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seeded(1066);
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: Math.round(random() * 1600),
  y: Math.round(random() * 620),
  r: random() < 0.15 ? 1.8 : random() < 0.5 ? 1.2 : 0.8,
  twinkle: i % 7 === 0,
  delay: Math.round(random() * 60) / 10,
}));

export function Stars() {
  return (
    <svg className="stars" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="london-moon-glow">
          <stop offset="0" stopColor="#f3ead0" stopOpacity=".22" />
          <stop offset=".35" stopColor="#f3ead0" stopOpacity=".07" />
          <stop offset="1" stopColor="#f3ead0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="1330" cy="150" r="150" fill="url(#london-moon-glow)" />
      <circle className="moon" cx="1330" cy="150" r="34" />
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          className={s.twinkle ? "star twinkle" : "star"}
          style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
        />
      ))}
    </svg>
  );
}

// Lit windows on the near buildings, placed once.
const winRandom = seeded(1851);
function windows(x0: number, x1: number, top: number) {
  const out: { x: number; y: number }[] = [];
  for (let x = x0 + 8; x < x1 - 8; x += 14) {
    for (let y = top + 10; y < 292; y += 16) {
      if (winRandom() < 0.22) out.push({ x, y });
    }
  }
  return out;
}

const NEAR_BLOCKS: [number, number, number][] = [
  [0, 60, 226], [60, 118, 246], [118, 176, 212], [1350, 1410, 232], [1410, 1478, 204], [1478, 1540, 240], [1540, 1600, 218],
  [880, 966, 262], [700, 760, 270], [1058, 1100, 248], [1300, 1350, 266],
];
const LIT = NEAR_BLOCKS.flatMap(([a, b, top]) => windows(a, b, top));

const SPOKES = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8);

export function Skyline() {
  return (
    <svg className="skyline" viewBox="0 0 1600 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="london-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b3a5c" />
          <stop offset="1" stopColor="#0a1428" />
        </linearGradient>
      </defs>

      {/* far city, lighter and hazier */}
      <g className="sky-far">
        <path d="M0 300V236h40v-14h36v20h50v-30h44v26h60v-18h70v34h40v-22h70v28h60v-38h46v30h80v-16h60v24h56v-34h70v22h50v-26h64v30h60v-20h56v26h48v-36h52v24h70v-14h60v22h64v-30h50v26h40v-12h46v34h40v-20h44v18h40V300Z" />
      </g>

      {/* near silhouettes */}
      <g className="sky-near">
        {NEAR_BLOCKS.map(([a, b, top]) => (
          <rect key={a} x={a} y={top} width={b - a} height={300 - top} />
        ))}

        {/* parliament-style long building with turrets */}
        <path d="M176 300v-58h12v-10h8v10h26v-16h8v16h30v-10h8v10h28v-14h8v14h30v-10h8v10h18v58Z" />

        {/* clock tower */}
        <rect x="372" y="132" width="36" height="168" />
        <rect x="364" y="92" width="52" height="42" />
        <rect x="374" y="70" width="32" height="24" />
        <path d="M372 70 390 16 408 70Z" />
        <path d="M364 92h6v-12h-6ZM410 92h6v-12h-6Z" />

        {/* the wheel's legs stay still */}
        <path d="M600 185 548 300h10l42-102 42 102h10Z" />

        {/* dome with lantern and cross */}
        <rect x="752" y="252" width="136" height="48" />
        <rect x="786" y="212" width="68" height="42" />
        <path d="M782 214a38 40 0 0 1 76 0Z" />
        <rect x="814" y="152" width="12" height="24" />
        <circle cx="820" cy="148" r="5" />
        <rect x="819" y="132" width="2" height="12" />

        {/* glass spire */}
        <path d="M968 300 1050 300 1024 52 1018 28 1013 46 1008 36Z" />

        {/* bridge: towers, high walkways, deck, chains */}
        <path d="M1148 300V150h34v150ZM1258 300V150h34v150Z" />
        <path d="M1144 152 1165 116 1186 152ZM1254 152 1275 116 1296 152Z" />
        <path d="M1144 152v-14h6v14ZM1180 152v-14h6v14ZM1254 152v-14h6v14ZM1290 152v-14h6v14Z" />
        <rect x="1182" y="164" width="76" height="7" />
        <rect x="1182" y="177" width="76" height="5" />
        <rect x="1090" y="250" width="260" height="9" />
        <path d="M1088 252Q1124 212 1150 158l3 2Q1128 216 1094 254ZM1352 252Q1316 212 1290 158l-3 2Q1312 216 1346 254Z" />
      </g>

      {/* warm details */}
      <circle className="clock-face" cx="390" cy="112" r="15" />
      <path className="clock-hands" d="M390 112V101M390 112l7 4" />
      {LIT.map((w, i) => (
        <rect key={i} className="lit" x={w.x} y={w.y} width="5" height="7" />
      ))}

      {/* the wheel turns, very slowly */}
      <g className="wheel">
        <circle cx="600" cy="185" r="100" className="wheel-rim" />
        <circle cx="600" cy="185" r="92" className="wheel-rim thin" />
        {SPOKES.map((a, i) => (
          <line key={i} x1="600" y1="185" x2={600 + Math.cos(a) * 100} y2={185 + Math.sin(a) * 100} className="wheel-spoke" />
        ))}
        {SPOKES.map((a, i) => (
          <circle key={`c${i}`} cx={600 + Math.cos(a) * 104} cy={185 + Math.sin(a) * 104} r="4.5" className="wheel-pod" />
        ))}
        <circle cx="600" cy="185" r="7" className="wheel-hub" />
      </g>

      {/* river */}
      <rect x="0" y="300" width="1600" height="60" fill="url(#london-river)" />
      <path className="ripple" d="M60 318h90M330 330h60M520 322h120M760 340h70M1000 326h90M1180 336h140M1420 320h80" />
      <path className="reflection" d="M386 306v40M600 306v30M820 306v26M1012 306v44" />
    </svg>
  );
}

/** A side-on double-decker for the "wait" track. */
export function Bus() {
  return (
    <svg className="bus" viewBox="0 0 120 74" aria-hidden="true">
      <rect x="2" y="4" width="114" height="56" rx="9" className="bus-body" />
      <rect x="2" y="30" width="114" height="4" className="bus-stripe" />
      {[12, 34, 56, 78].map((x) => (
        <rect key={`u${x}`} x={x} y="10" width="18" height="14" rx="2" className="bus-window" />
      ))}
      {[34, 56, 78].map((x) => (
        <rect key={`l${x}`} x={x} y="38" width="18" height="13" rx="2" className="bus-window" />
      ))}
      <rect x="100" y="10" width="12" height="14" rx="2" className="bus-window" />
      <rect x="10" y="38" width="16" height="22" rx="2" className="bus-door" />
      <circle cx="28" cy="62" r="10" className="bus-wheel" />
      <circle cx="92" cy="62" r="10" className="bus-wheel" />
      <circle cx="28" cy="62" r="4" className="bus-hub" />
      <circle cx="92" cy="62" r="4" className="bus-hub" />
    </svg>
  );
}
