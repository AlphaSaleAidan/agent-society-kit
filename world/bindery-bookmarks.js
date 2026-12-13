import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function binderyBookmark(H, C, seat, colour, label) {
  const ink = mix(colour, C.ink, 0.70);
  // The forked end clips over the leaf. Its crown is cut like an open book.
  const outline = [[-0.37,-0.27],[0,-0.07],[0.37,-0.27],[0.37,0.04],[1.13,0.04],
    [1.23,0.16],[1.23,0.91],[1.03,0.94],[1.03,1.16],[0.47,1.12],[0,0.95],
    [-0.47,1.12],[-1.03,1.16],[-1.03,0.94],[-1.23,0.91],[-1.23,0.16],[-1.13,0.04],[-0.37,0.04]];
  const mark = makeCard(outline, {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.024, pxPerUnit: 100,
    seed: 19973, folds: [], paint(P) {
      P.fill(colour);
      P.layer(g => D.poly(g, [[-1.15,0.82],[-1.15,0.93],[-0.48,0.91],[0,0.78],
        [0.48,0.91],[1.15,0.93],[1.15,0.82],[0.47,0.78],[0,0.66],[-0.47,0.78]]), C.gold);
      for (const side of [-1, 1]) {
        P.layer(g => D.poly(g, [[side*0.05,0.80],[side*0.46,0.95],[side*0.98,0.97],
          [side*0.98,1.11],[side*0.49,1.07],[side*0.05,0.92]]), side < 0 ? C.wall : C.path);
      }
      P.layer(g => D.rect(g, -1.14, 0.14, 2.28, 0.51, 0.12), ink);
      P.layer(g => {
        g.save();
        g.translate(0, 0.39);
        g.scale(0.01, -0.01);
        g.font = 'bold 35px Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, 0, 0, 211);
        g.restore();
      }, C.path);
    },
  });
  mark.name = label + ' bookmark';
  return mark;
}
