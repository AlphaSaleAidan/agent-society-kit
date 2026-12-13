import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(g, word, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 0, 0);
  g.restore();
}

export function addIntakePocket(H, C, seat) {
  const pocket = new H.THREE.Group();
  pocket.name = 'Intake letter pocket';
  pocket.position.set(-2.38, 0.035, 0.02);
  seat.pivot.add(pocket);
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.045, pxPerUnit: 86 };
  const binding = mix(C.timber, C.ink, 0.58);
  const ticket = makeCard([[-1.32, 0], [1.32, 0], [1.32, 2.54], [1.03, 2.85],
    [-1.16, 2.85], [-1.32, 2.70]], { ...stock, seed: 8921, paint(P) {
    P.fill(C.wall);
    P.layer(g => D.rect(g, -1.19, 1.36, 2.38, 1.33, 0.12), binding);
    P.layer(g => D.rect(g, -1.10, 1.43, 2.20, 1.16, 0.08), C.path);
    P.layer(g => D.poly(g, [[1.02, 2.48], [1.32, 2.54], [1.03, 2.85]]), C.gold);
  } });
  pocket.add(ticket);

  const sleeve = makeCard([[-1.53, 0], [1.53, 0], [1.53, 1.80], [1.38, 1.85],
    [0, 1.27], [-1.38, 1.85], [-1.53, 1.80]], { ...stock, seed: 8922, paint(P) {
    P.fill(C.timber);
    P.layer(g => D.poly(g, [[-1.52, 0.10], [-1.52, 1.81], [0.13, 1.16]]), C.gold);
    P.layer(g => D.poly(g, [[1.52, 0.10], [1.52, 1.81], [-0.13, 1.16]]), C.stone);
    P.layer(g => D.poly(g, [[-1.53, 0], [1.53, 0], [1.53, 0.13], [0, 1.36], [-1.53, 0.13]]), C.wall);
    P.layer(g => D.rect(g, -0.70, 0.29, 1.40, 0.57, 0.2), binding);
    P.layer(g => lettering(g, 'NEW', 0, 0.56, 43), C.path);
  } });
  sleeve.position.z = 0.10;
  pocket.add(sleeve);

  const outline = [[-0.34, 0], [0.34, 0], [0.34, 0.98], [-0.34, 0.98]];
  const type = new Map();
  for (const glyph of '0123456789–+') {
    const slug = makeCard(outline, { ...stock, seed: 8923, folds: [], paint(P) {
      P.fill(C.path);
      P.layer(g => lettering(g, glyph, 0, 0.48, 90), C.ink);
    } });
    type.set(glyph, slug.material);
    slug.geometry.dispose();
  }
  const digits = [-0.70, 0, 0.70].map(x => {
    const digit = makeCard(outline, { ...stock, materials: type.get('–') });
    digit.position.set(x, 1.56, 0.061);
    ticket.add(digit);
    return digit;
  });

  const crease = new FlapSpring({ p: 1, size: 0.28 });
  let count;
  function pose() {
    ticket.rotation.x = -seat.p * (0.17 + (1 - crease.p) * 0.42);
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(); };
  function show(next, instant) {
    if (next === count) return;
    const label = next === null ? '–' : next > 99 ? '99+' : String(next);
    digits.forEach((digit, i) => {
      digit.visible = i < label.length;
      if (digit.visible) {
        digit.position.x = (i - (label.length - 1) / 2) * 0.70;
        digit.material = type.get(label[i]);
      }
    });
    crease.reset(instant || count == null || next === null ? 1 : 0);
    crease.set(1);
    count = next;
    pose();
    H.renderer.shadowMap.needsUpdate = true;
  }
  show(null, true);
  return {
    pocket,
    update(board, reduced) {
      if (board?.source !== 'live' || !Array.isArray(board.events)) return show(null, true);
      const orders = new Set();
      for (const e of board.events) {
        if (e?.type !== 'order.state' || !e.order || !e.to) continue;
        if (e.to === 'new') orders.add(e.order);
        else orders.delete(e.order);
      }
      show(orders.size, reduced);
    },
    step(dt) {
      if (crease.atRest) return;
      crease.step(dt);
      pose();
      H.renderer.shadowMap.needsUpdate = true;
    },
    reading() {
      return count === null ? 'The Clerk is waiting for the live board.' :
        count + (count === 1 ? ' new order' : ' new orders') + ' on the recent board.';
    },
  };
}
