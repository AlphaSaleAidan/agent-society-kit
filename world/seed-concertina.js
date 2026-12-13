import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addSeedConcertina(H, C, blue, seat, edition) {
  const cover = seat.pivot.getObjectByName('Sample booklet');
  const shutter = seat.pivot.getObjectByName('Bookstall shutter');
  const book = new H.THREE.Group();
  book.name = 'Seed Counter sample book';
  book.position.copy(cover.position);
  cover.parent.add(book);
  book.add(cover);
  cover.position.set(0, 0, 0.125);

  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 110, thickness: 0.023, edgeWidth: 0.018 };
  const ink = mix(blue, C.ink, 0.72);
  const width = 1.12;
  const pages = ['Pea', 'Bean', 'Bean'].map((crop, i) => {
    const paper = crop === 'Pea' ? C.greenB : blue;
    const leaf = makeCard([[-width,0],[0,0],[0,1.74],[-0.13,1.88],[-width+0.13,1.88],[-width,1.74]], {
      ...stock, seed: 19810 + i, folds: i === 2 ? ['right'] : ['left', 'right'],
      paint(P) {
        P.fill(paper);
        P.layer(g => D.rect(g,-1.04,0.12,0.96,1.53,0.09), C.path);
        P.layer(g => D.poly(g,[[-1.05,1.72],[-0.07,1.72],[-0.15,1.83],[-0.97,1.83]]), C.gold);
        if (crop === 'Pea') {
          P.layer(g => D.poly(g,[[-0.96,0.83],[-0.82,1.18],[-0.51,1.41],[-0.16,1.49],
            [-0.25,1.15],[-0.53,0.89],[-0.81,0.78]]), paper);
          P.layer(g => { for (const [x,y] of [[-0.76,0.98],[-0.55,1.14],[-0.34,1.30]]) D.ell(g,x,y,0.10,0.10); }, C.gold);
        } else {
          P.layer(g => {
            g.beginPath();
            g.moveTo(-0.88,0.93);
            g.bezierCurveTo(-1.04,1.38,-0.59,1.64,-0.34,1.43);
            g.bezierCurveTo(-0.06,1.19,-0.36,1.06,-0.52,1.14);
            g.bezierCurveTo(-0.67,1.20,-0.53,0.74,-0.79,0.81);
            g.closePath();
            g.fill();
          }, C.timber);
          P.layer(g => D.ell(g,-0.64,1.29,0.15,0.06,0.46), C.gold);
        }
        P.layer(g => {
          g.save();
          g.translate(-width/2,0.48);
          g.scale(0.01,-0.01);
          g.font = 'bold 33px Georgia, serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(crop,0,0,82);
          g.restore();
        }, ink);
      },
    });
    leaf.name = crop + ' sample leaf ' + (3 - i);
    return leaf;
  });
  const [pea, middle, outer] = pages;
  book.add(pea);
  pea.position.set(width/2,0.025,-0.005);
  pea.add(middle);
  middle.position.set(-width,0,0.036);
  middle.add(outer);
  outer.position.set(-width,0,-0.036);

  const crease = new FlapSpring({ size: 0.36 });
  const { smoothstep, clamp } = H.THREE.MathUtils;
  let shutterOpen = false;
  function pose() {
    const clear = smoothstep(-shutter.rotation.x,1.45,2.05);
    const spread = clamp(crease.p,0,1.06) * clear;
    // The cover drops out onto the sill before the nested leaves swing through it.
    cover.rotation.x = 1.56 * smoothstep(spread,0,0.25);
    const fan = smoothstep(spread,0.21,1.06);
    middle.rotation.y = Math.PI - (Math.PI - 0.22) * fan;
    outer.rotation.y = -Math.PI + (Math.PI - 0.37) * fan;
  }
  const figure = seat.pivot.children[0];
  const follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(); };
  pose();
  return {
    book,
    read(reduced) {
      if (!shutterOpen) return this.flip(reduced);
      const open = 1 - crease.target;
      if (reduced) crease.reset(open);
      else crease.set(open);
      pose();
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Two bean packets and one pea packet. Seed Counter counts all three.'
        : 'Three packets tuck back under the sample cover.';
    },
    flip(reduced) {
      shutterOpen = !shutterOpen;
      if (reduced) crease.reset();
      else crease.set(0);
      const message = edition.flip(reduced);
      pose();
      return shutterOpen ? message + ' Tap the Sample booklet to unfold it.' : message;
    },
    step(dt) {
      const before = shutter.rotation.x;
      edition.step(dt);
      if (!crease.atRest || before !== shutter.rotation.x) {
        crease.step(dt);
        pose();
        H.renderer.shadowMap.needsUpdate = true;
      }
    },
    reset() {
      crease.reset();
      if (shutterOpen) edition.flip(true);
      else edition.step(2);
      shutterOpen = false;
      pose();
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
