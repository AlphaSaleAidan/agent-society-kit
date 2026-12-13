const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };

export const Arrow = (p) => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden {...s} {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const Chevron = ({ left, ...p }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden {...s} {...p}><path d={left ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} /></svg>
);
export const Mail = (p) => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden {...s} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
);
