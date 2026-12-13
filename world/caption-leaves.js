import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { smootherstep } from 'papercraft/lib/paper-motion.js';

// The three cuts on the splice booth's printed sound strip, in reading order.
const cues = [
  { word: 'One', bars: [0.22, 0.59, 0.40, 0.19] },
  { word: 'more', bars: [0.23, 0.46, 0.64, 0.32, 0.18] },
  { word: 'fold.', bars: [0.20, 0.38, 0.66, 0.58, 0.33, 0.14] },
];

function lettering(P, text, x, y, size, width, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0, width);
    g.restore();
  }, ink);
}

export function addCaptionLeaves(H, C, teal, seat, booth) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.028, edgeWidth: 0.024, pxPerUnit: 104 };
  const ink = mix(teal, C.ink, 0.64);
  const book = new H.THREE.Group();
  book.name = 'Splice booth caption book';
  book.position.set(0, 0.042, 0.24);
  booth.userData.top.add(book);

  const outline = [[-1.40,0],[1.40,0],[1.40,1.14],[1.18,1.38],[-1.22,1.38],[-1.40,1.20]];
  const holes = [0.31, 0.69, 1.07].map(y => [
    [-1.30,y-0.07],[-1.13,y-0.07],[-1.13,y+0.07],[-1.30,y+0.07],
  ]);
  const leaves = [null, ...cues].map((cue, i) => {
    const leaf = makeCard(outline, { ...stock, seed: 14830 + i, holes, backRes: 1,
      paint(P) {
        P.fill(cue ? C.wall : teal);
        P.layer(g => g.fillRect(-1.40, 0, 0.39, 1.38), ink);
        P.layer(g => D.rect(g, -0.94, 0.15, 2.18, 1.02, 0.09), cue ? ink : C.path);
        lettering(P, cue?.word ?? 'Turn a leaf', 0.15, 0.66, cue ? 70 : 43, 197, cue ? C.path : ink);
        P.layer(g => {
          for (let j = 0; j < i; j++) g.fillRect(-0.89 + j * 0.27, 1.22, 0.19, 0.09);
          D.poly(g, [[1.14,1.36],[1.37,1.14],[1.14,1.14]]);
        }, C.gold);
      },
      back(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -1.22, 0.16, 2.16, 1.04, 0.08), teal);
        const bars = cues[i]?.bars;
        if (bars) P.layer(g => {
          bars.forEach((height, j) => {
            // The reverse is mirrored across x when laid down toward the visitor.
            const x = -0.14 + ((bars.length - 1) / 2 - j) * 0.30;
            D.rect(g, x - 0.105, 0.68 - height * 0.62, 0.21, height * 1.24, 0.05);
          });
        }, C.path);
        P.layer(g => g.fillRect(-1.16, 0.21, 0.13, 0.94), C.gold);
      },
    });
    leaf.name = cue ? 'Caption · ' + cue.word : 'Caption book cover';
    leaf.position.set(0, 0.040 * i, -0.055 * i);
    book.add(leaf);
    return leaf;
  });

  let progress = 0, selected = 0;
  function pose(p) {
    const raised = smootherstep(0.50, 0.97, p);
    leaves.forEach((leaf, i) => {
      const turned = smootherstep(i, i + 1, progress);
      leaf.rotation.x = Math.PI / 2 - raised * (1 - turned) * 1.82;
    });
  }
  const figure = seat.pivot.children[0], followBooth = figure.userData.follow;
  figure.userData.follow = p => { followBooth(p); pose(p); };
  pose(seat.p);

  return {
    booth,
    turn(reduced) {
      selected = (selected + 1) % leaves.length;
      if (reduced) { progress = selected; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return selected ? 'Caption ' + selected + ' of 3 · “' + cues[selected - 1].word + '”'
        : 'The cue book closes on “One more fold.”';
    },
    step(dt) {
      if (progress === selected) return;
      const delta = selected - progress;
      progress += Math.sign(delta) * Math.min(Math.abs(delta), dt * 3.8);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { progress = selected = 0; pose(seat.p); H.renderer.shadowMap.needsUpdate = true; },
  };
}
