// components/Skyline.js - our own line drawing of the Singapore skyline at dusk:
// the Singapore Flyer, the business district, Marina Bay Sands, the Supertrees and the Merlion.
// Lines draw in once in gold when the page opens, then the windows light up (skipped for reduced motion).
// Decorative only, so it is hidden from screen readers.

const GROUND = 106;

// business district towers: [x, width, top]
const TOWERS = [
  [104, 14, 62],
  [120, 10, 46],
  [132, 16, 54],
  [150, 12, 32],
  [164, 18, 50],
  [184, 12, 68],
  [198, 16, 58],
];

// lit windows: a fixed pattern so it looks the same every time
const WINDOWS = TOWERS.flatMap(([x, w, top], t) => {
  const lit = [];
  for (let y = top + 6, row = 0; y < GROUND - 6; y += 8, row++) {
    for (let col = 0; col < Math.floor((w - 4) / 5); col++) {
      if ((row * 3 + col * 2 + t) % 4 === 0) lit.push([x + 3 + col * 5, y]);
    }
  }
  return lit;
});

// Supertrees: [x, top of canopy]
const TREES = [
  [366, 60],
  [386, 48],
  [408, 64],
  [428, 54],
];

const FLYER = { cx: 60, cy: 56, r: 36 };
// points on the Flyer's rim, rounded so the server and the browser draw exactly the same numbers
const RIM = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  return [Math.round((FLYER.cx + FLYER.r * Math.cos(a)) * 100) / 100, Math.round((FLYER.cy + FLYER.r * Math.sin(a)) * 100) / 100];
});

export default function Skyline({ className = "" }) {
  return (
    <svg viewBox="0 0 480 120" className={`skyline ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="dusk" cx="50%" cy="100%" r="70%">
          <stop offset="0%" stopColor="#d4af37" stopOpacity="0.4" />
          <stop offset="55%" stopColor="#b8860b" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#b8860b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* dusk glow behind the skyline */}
      <ellipse cx="240" cy={GROUND + 6} rx="300" ry="70" fill="url(#dusk)" />

      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {/* Singapore Flyer */}
        <circle className="draw" pathLength="1" cx={FLYER.cx} cy={FLYER.cy} r={FLYER.r} />
        {RIM.map(([x, y], i) => (
          <line key={i} className="draw" pathLength="1" x1={FLYER.cx} y1={FLYER.cy} x2={x} y2={y} strokeWidth="0.7" />
        ))}
        <line className="draw" pathLength="1" x1={FLYER.cx} y1={FLYER.cy} x2={FLYER.cx - 16} y2={GROUND} />
        <line className="draw" pathLength="1" x1={FLYER.cx} y1={FLYER.cy} x2={FLYER.cx + 16} y2={GROUND} />

        {/* business district */}
        {TOWERS.map(([x, w, top]) => (
          <rect key={x} className="draw" pathLength="1" x={x} y={top} width={w} height={GROUND - top} />
        ))}

        {/* Marina Bay Sands: three towers and the SkyPark across the top */}
        {[246, 274, 302].map((x) => (
          <polygon key={x} className="draw" pathLength="1" points={`${x},${GROUND} ${x + 16},${GROUND} ${x + 14},42 ${x + 2},42`} />
        ))}
        <path className="draw" pathLength="1" d="M236 42 L330 37 L348 34 L346 38 L330 42 L236 45 Z" />

        {/* Supertrees */}
        {TREES.map(([x, top]) => (
          <g key={x}>
            <polygon className="draw" pathLength="1" points={`${x - 4},${GROUND} ${x + 4},${GROUND} ${x + 2},${top + 6} ${x - 2},${top + 6}`} />
            <path className="draw" pathLength="1" d={`M${x - 16} ${top} Q${x} ${top + 16} ${x + 16} ${top} Z`} />
            {[-11, -5, 5, 11].map((dx) => (
              <line key={dx} className="draw" pathLength="1" x1={x} y1={top + 8} x2={x + dx} y2={top + 1} strokeWidth="0.7" />
            ))}
          </g>
        ))}

        {/* Merlion on its pedestal, with its water arc */}
        <rect className="draw" pathLength="1" x="451" y="96" width="18" height={GROUND - 96} />
        <path className="draw" pathLength="1" d="M455 96 C451 87 457 82 463 84 C469 86 468 92 463 96" />
        <circle className="draw" pathLength="1" cx="462" cy="79" r="4.5" />
        <path className="fade" d="M458 78 Q446 70 440 98" strokeDasharray="2 2" strokeWidth="1" />

        {/* ground and water */}
        <line className="draw" pathLength="1" x1="4" y1={GROUND} x2="476" y2={GROUND} />
        {[
          [30, 112, 120],
          [150, 115, 260],
          [300, 112, 380],
        ].map(([x1, y, x2]) => (
          <line key={x1} className="draw" pathLength="1" x1={x1} y1={y} x2={x2} y2={y} strokeWidth="0.8" opacity="0.45" />
        ))}
      </g>

      {/* lit windows and capsules in signage yellow */}
      <g className="lights" fill="#fff3c4">
        {WINDOWS.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="2.2" height="3" />
        ))}
        {RIM.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2" />
        ))}
        {[254, 282, 310].flatMap((x) => [54, 66, 78, 90].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="3" height="2" opacity="0.8" />))}
      </g>
    </svg>
  );
}
