const PALETTES = [
  ["#f6c9a8", "#fbe8c8", "#fff4d6", "#3f7f8c", "#27566b", "#1c3d52"],
  ["#9fc3e0", "#e3eef2", "#ffe39a", "#5f9e86", "#3c7564", "#285247"],
  ["#4a4f8c", "#e39a9a", "#ffd6a5", "#6b5a8e", "#463f70", "#2d2a52"],
  ["#f0b7a4", "#f7dfd0", "#ffffff", "#c9785d", "#9c5249", "#6d3540"],
];

/** A small landscape. The same seed always draws the same one. */
export function Scene({ seed, className }: { seed: string; className?: string }) {
  const n = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const [top, low, sun, far, mid, near] = PALETTES[n % PALETTES.length];
  const x = 90 + (n % 220);
  const sky = `sky-${n % PALETTES.length}`;
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.75" stopColor={low} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${sky})`} />
      <circle cx={x} cy="92" r="34" fill={sun} />
      <path d="M0 160 Q80 100 170 150 T400 130 V240 H0Z" fill={far} />
      <path d="M0 190 Q120 135 230 185 T400 170 V240 H0Z" fill={mid} />
      <path d="M0 215 Q100 185 210 215 T400 205 V240 H0Z" fill={near} />
    </svg>
  );
}
