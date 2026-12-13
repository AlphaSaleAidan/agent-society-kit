// A theme module: replaces one building (hall:hall-ops in theme.json). Called with the kit's tools; returns { node, height }.
// This one is a tall workshop with a slate roof and two lit lanterns; copy it to make your own.
export default function workshopHall({ H, C, P2, boxFold, color, x, z, seed }) {
  const w = 6.2, d = 4.6, wallH = 4.6, roofH = 2.2;
  const front = (P) => {
    P.gradient(P2.shade(C.wall, 0.04), P2.shade(C.wall, -0.12), 0.2); P.felt(0.3);
    P.layer((g) => { g.fillRect(P.box.x0 - 1, 0, P.box.w + 2, wallH * 0.14); }, C.stone, { rim: 0.6 });
    P.layer((g) => { g.fillRect(-1.3, 0, 2.6, 2.4); }, P2.shade(color, -0.35));                     // the wide workshop door
    const lit = (g) => [-2.2, 2.2].forEach((wx) => { g.beginPath(); g.arc(wx, wallH * 0.68, 0.5, 0, 7); g.fill(); });
    P.layer(lit, C.window); P.glow(lit);
    P.layer((g) => { g.fillRect(-1.6, wallH * 0.62, 3.2, 0.5); }, color, { rim: 0.5 });                  // the sign board
  };
  const gable = (P) => { P.gradient(P2.shade(C.wall, -0.04), P2.shade(C.wall, -0.16), 0.3); P.felt(0.3); };
  const roof = (P) => { P.gradient('#4a4f6a', '#2f3348', 0.1); P.marks('scallop', { color: '#23263a', alpha: 0.6, size: 0.12 }); };
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed, paints: { front, gable, roof }, print: { ...H.cardOpts(x, z), pxPerUnit: 22 } });
  return { node, height: wallH + roofH };
}
