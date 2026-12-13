// Generated cover art: simple SVG compositions from two colours. No images needed.
const shapes = {
  waves: (a) => [0, 1, 2, 3, 4].map((i) => (
    <path key={i} d={`M0 ${300 + i * 60} q125 -60 250 0 t250 0 V600 H0Z`} fill={a} opacity={0.18 + i * 0.16} />
  )),
  grid: (a) => Array.from({ length: 24 }, (_, i) => (
    <rect key={i} x={40 + (i % 4) * 110} y={60 + Math.floor(i / 4) * 85} width="90" height="65" rx="10"
      fill={a} opacity={((i * 7) % 5) / 6 + 0.12} />
  )),
  rings: (a) => [220, 170, 120, 70, 24].map((r, i) => (
    <circle key={r} cx="250" cy="280" r={r} fill="none" stroke={a} strokeWidth={10 + i * 4} opacity={0.25 + i * 0.15} />
  )),
  stack: (a) => [0, 1, 2, 3].map((i) => (
    <rect key={i} x={70 + i * 30} y={110 + i * 80} width={300} height={190} rx="18" fill={a} opacity={0.2 + i * 0.22} />
  )),
  sun: (a) => [
    <circle key="s" cx="250" cy="250" r="120" fill={a} />,
    ...[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="0" y={400 + i * 28} width="500" height="12" fill={a} opacity={0.8 - i * 0.12} />),
  ],
};

export default function Art({ kind, a, b }) {
  return (
    <svg viewBox="0 0 500 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="500" height="600" fill={b} />
      {shapes[kind](a)}
    </svg>
  );
}
