import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addTheatreKite(H, C, seat, stage, teal) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.032, edgeWidth: 0.021,
    pxPerUnit: 106, folds: [], back: 'mirror', contact: null };
  const ink = mix(teal, C.ink, 0.65);
  const outline = [[-0.075,-0.055],[0.075,-0.055],[0.047,0.46],[0.18,0.55],[0.18,0.70],
    [0.025,0.62],[0.028,0.85],[0.17,0.94],[0.15,1.06],[0.025,0.99],[0.038,1.10],
    [0.37,1.61],[0,1.96],[-0.36,1.61],[-0.034,1.10],[-0.035,0.99],[-0.17,1.06],
    [-0.15,0.91],[-0.034,0.85],[-0.038,0.62],[-0.18,0.71],[-0.17,0.54],[-0.048,0.46]];
  const passes = ['Plate', 'Depth'];
  const kites = passes.map((pass, i) => {
    const kite = makeCard(outline, { ...stock, seed: 18610+i, paint(P) {
      if (pass === 'Depth') {
        P.fill(mix(C.stone, C.wall, 0.54));
        return;
      }
      P.fill(ink);
      P.layer(g => D.poly(g,[[0,1.17],[0.31,1.61],[0,1.89],[-0.30,1.61]]), C.gold);
      P.layer(g => {
        D.poly(g,[[0,1.60],[0,1.89],[-0.30,1.61]]);
        D.poly(g,[[0,1.60],[0,1.17],[0.31,1.61]]);
      }, C.plaza);
      P.layer(g => {
        for (const y of [0.59,0.95]) {
          D.poly(g,[[-0.15,y+0.066],[0,y],[-0.14,y-0.048]]);
          D.poly(g,[[0.15,y+0.063],[0,y],[0.14,y-0.043]]);
        }
      }, C.gold);
    } });
    kite.name = pass + ' ribbon kite';
    // Pin to the back of the tower so the string stays in its slot through the whole fold.
    kite.position.set(-1.04,0.26,-0.049);
    stage.getObjectByName(pass + ' clock tower').add(kite);
    return kite;
  });
  const tab = makeCard([[-0.95,0],[0.84,0],[0.98,0.19],[0.84,0.38],[-0.95,0.38]], {
    ...stock, seed: 18612, paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g,-0.90,0.035,1.72,0.31,0.10), C.plaza);
      P.layer(g => {
        g.save();
        g.translate(-0.04,0.19);
        g.scale(0.01,-0.01);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = 'bold 26px Georgia, serif';
        g.fillText('Fly the kite',0,0);
        g.restore();
      }, ink);
    },
  });
  tab.position.set(0,2.44,0.048);
  stage.getObjectByName('Plate sky').add(tab);

  // The folded kite adds one sheet between the sky and tower. Lift the sheets above it in the flat stack.
  const upperCards = passes.flatMap(pass => ['clock tower','bridge'].map(name => stage.getObjectByName(pass + ' ' + name)));
  const mount = seat.pivot.children[0], fold = mount.userData.follow;
  mount.userData.follow = p => {
    fold(p);
    for (const card of upperCards) card.position.y -= 0.055 * Math.sin(card.rotation.x);
  };
  mount.userData.follow(seat.p);

  const spring = new FlapSpring({ size: 0.42, p: 0 });
  function pose() {
    for (const kite of kites) kite.rotation.z = -0.61 * spring.p;
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    flip(reduced) {
      const hidden = 1-spring.target;
      if (reduced) spring.reset(hidden);
      else spring.set(hidden);
      pose();
      return hidden ? 'The clock tower hides the kite in both prints.'
        : 'The gold kite reappears. In the depth print its pale shape sits between tower and sky.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose();
    },
    reset() { spring.reset(0); pose(); },
  };
}
