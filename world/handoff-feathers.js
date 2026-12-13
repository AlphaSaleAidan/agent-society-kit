import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addHandoffFeather(H, C, blue, seat, label, direction = 1) {
  const ink = mix(blue, C.ink, 0.57);
  const cut = points => points.map(([x, y]) => [direction * x, y]);
  const feather = makeCard(cut([[0,-0.13],[0.36,-0.10],[0.61,-0.27],[0.96,-0.39],
    [1.28,-0.40],[1.18,-0.28],[1.52,-0.36],[1.86,-0.28],[2.16,-0.14],
    [2.46,0.15],[2.65,0.47],[2.22,0.46],[1.90,0.54],[1.49,0.55],
    [1.59,0.40],[1.24,0.51],[0.91,0.45],[0.60,0.32],[0.38,0.13],[0,0.13]]), {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.038, edgeWidth: 0.023,
    pxPerUnit: 108, seed: 18810, back: 'kraft', folds: [direction > 0 ? 'left' : 'right'],
    paint(P) {
      P.fill(C.gold);
      P.layer(g => D.poly(g, cut([[0.43,0.08],[0.93,0.36],[1.38,0.42],[1.64,0.33],
        [1.53,0.47],[1.88,0.46],[2.50,0.40],[2.15,0.20],[1.46,0.15],[0.80,0.02]])), C.wall);
      P.layer(g => D.poly(g, cut([[0.32,0.02],[0.73,0.14],[1.34,0.23],[1.95,0.25],
        [2.46,0.36],[2.13,-0.03],[1.80,-0.17],[1.37,-0.23],[0.92,-0.22],[0.57,-0.07]])), ink);
      P.layer(g => {
        g.save();
        g.translate(direction * 1.43, 0.005);
        g.rotate(direction * 0.07);
        g.scale(0.01, -0.01);
        g.font = 'bold 32px Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, 0, 0, 148);
        g.restore();
      }, C.path);
    },
  });
  feather.name = label + ' feather';
  return feather;
}
