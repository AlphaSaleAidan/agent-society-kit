import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

// The board serves a window of ledger events. Each order gets one vote,
// determined by its last transition within that window.
export function waitingForOwner(events) {
  const waiting = new Set();
  for (const event of events) {
    if (event.type !== 'order.state' || !event.order || !event.to) continue;
    if (event.to === 'waiting-owner') waiting.add(event.order);
    else waiting.delete(event.order);
  }
  return waiting.size;
}

const sweep = 1.23;
const angle = n => sweep * (1 - Math.min(n, 10) / 5);
const pinY = 0.98;

function letters(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addReplyDial(H, C, wax, seat) {
  const booth = seat.pivot.getObjectByName('Herald’s dispatch window');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, pxPerUnit: 78 };
  const binding = mix(C.timber, C.ink, 0.45);
  const arch = radius => Array.from({ length: 25 }, (_, i) => {
    const a = i * Math.PI / 24;
    return [radius * Math.cos(a), pinY + radius * Math.sin(a)];
  });
  const face = makeCard([[-2.04, 0], [2.04, 0], ...arch(2.04)], {
    ...stock, seed: 3480, folds: ['bottom'], paint(P) {
      P.fill(binding);
      P.layer(g => D.poly(g, [[-1.94, 0.10], [1.94, 0.10], ...arch(1.94)]), C.gold);
      P.layer(g => D.poly(g, [[-1.83, 0.67], [1.83, 0.67], ...arch(1.83)]), C.path);
      P.layer(g => {
        for (let n = 0; n <= 10; n++) {
          g.save();
          g.translate(0, pinY);
          g.rotate(angle(n));
          g.fillRect(-0.048, n % 5 ? 1.16 : 1.06, 0.096, n % 5 ? 0.17 : 0.27);
          g.restore();
        }
      }, binding);
      for (const n of [0, 5, 10]) {
        const a = angle(n);
        letters(P, n === 10 ? '10+' : String(n), -1.58 * Math.sin(a),
          pinY + 1.58 * Math.cos(a) - 0.12, 32, binding);
      }
      P.layer(g => D.rect(g, -1.77, 0.13, 3.54, 0.53, 0.12), binding);
      letters(P, 'Awaiting owner', 0, 0.23, 35, C.path);
      P.layer(g => D.ell(g, 0, pinY, 0.22, 0.22), C.gold);
    },
  });
  face.name = 'Reply dial';
  face.position.set(-0.18, 0.06, -1.02);
  booth.userData.top.add(face);
  const hand = makeCard([[-0.16, -0.13], [0.16, -0.13], [0.12, 0.60],
    [0, 1.23], [-0.12, 0.60]], {
    ...stock, seed: 3481, paint(P) {
      P.fill(wax);
      P.layer(g => D.poly(g, [[-0.055, 0.32], [0.06, 0.32], [0, 1.01]]), C.wall);
      P.layer(g => D.ell(g, 0, 0, 0.095, 0.095), binding);
    },
  });
  hand.position.set(0, pinY, 0.08);
  face.add(hand);
  hand.visible = false;

  const figure = seat.pivot.children[0], followWindow = figure.userData.follow;
  figure.userData.follow = p => {
    followWindow(p);
    face.rotation.x = Math.PI / 2 - 1.75 * H.THREE.MathUtils.smoothstep(p, 0.55, 1);
  };
  figure.userData.follow(seat.p);

  let count = null, target = 0;
  return {
    show(n, reduced) {
      if (n === count) return;
      hand.visible = n !== null;
      if (hand.visible) {
        target = angle(n);
        if (count === null || reduced) hand.rotation.z = target;
      }
      count = n;
      H.renderer.shadowMap.needsUpdate = true;
    },
    step(dt) {
      if (!hand.visible || hand.rotation.z === target) return;
      hand.rotation.z = H.THREE.MathUtils.damp(hand.rotation.z, target, 12, dt);
      if (Math.abs(hand.rotation.z - target) < 0.002) hand.rotation.z = target;
      H.renderer.shadowMap.needsUpdate = true;
    },
    reading() {
      return count === null ? 'The reply dial is waiting for the board.' :
        `${count} ${count === 1 ? 'order awaits' : 'orders await'} the owner’s word on the recent board.`;
    },
  };
}
