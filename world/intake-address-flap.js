import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(g, words, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.fillText(words, 0, 0, width * 100);
  g.restore();
}

export function addIntakeAddressFlap(H, C, seat, pocket) {
  const ink = mix(C.greenB, C.ink, 0.57);
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 112, thickness: 0.036, edgeWidth: 0.025 };
  const flap = makeCard([[0,0],[2.53,0],[2.79,0.24],[2.79,0.93],[2.53,1.17],[0,1.17]], {
    ...stock, folds: ['left'], seed: 16211,
    paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g,0.14,0.12,2.28,0.93,0.09), C.wall);
      P.layer(g => {
        lettering(g,'NEW MAIL',1.28,0.77,42,2.02);
        lettering(g,'Read names',1.28,0.38,27,1.88);
      }, ink);
      P.layer(g => D.poly(g,[[2.42,0.41],[2.55,0.41],[2.71,0.59],[2.55,0.77],[2.42,0.77],[2.55,0.59]]), C.gold);
    },
  });
  flap.name = 'Intake address flap';
  flap.position.set(-1.42,0.11,0.17);
  pocket.add(flap);

  const label = makeCard([[-1.22,0],[1.22,0],[1.22,1.01],[-1.04,1.01],[-1.22,0.83]], {
    ...stock, thickness: 0.018, contact: null, folds: [], seed: 16213,
    paint(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g,-1.13,0.45,2.26,0.49,0.07), C.path);
      P.layer(g => D.rect(g,-0.76,0.06,1.52,0.33,0.14), ink);
      P.layer(g => { for (const x of [-0.98,0.98]) D.ell(g,x,0.22,0.09,0.09); }, C.gold);
    },
  });
  label.rotation.y = Math.PI;
  label.position.set(1.36,0.08,-0.028);
  flap.add(label);
  const map = label.material[0].map, blank = map.image;
  const copy = document.createElement('canvas');
  copy.width = blank.width;
  copy.height = blank.height;
  const g = copy.getContext('2d'), box = label.userData.card.box;
  map.image = copy;
  let orders = null, selected = null;
  const crease = new FlapSpring({ size: 0.34 });
  function stamp() {
    g.drawImage(blank,0,0);
    if (selected !== null) {
      const chars = Array.from(selected);
      const name = chars.length > 18 ? chars.slice(0,8).join('') + '…' + chars.slice(-8).join('') : selected;
      g.save();
      g.scale(copy.width/box.w,-copy.height/box.h);
      g.translate(-box.x0,-box.y1);
      g.fillStyle = ink;
      lettering(g,name,0,0.69,39,2.13);
      g.fillStyle = C.path;
      lettering(g,(orders.indexOf(selected)+1) + ' / ' + orders.length,0,0.22,25,1.38);
      g.restore();
    }
    map.needsUpdate = true;
  }
  function pose() {
    const angle = -2.80 * H.THREE.MathUtils.clamp(crease.p,0,1.05) * H.THREE.MathUtils.smoothstep(seat.p,0.35,1);
    if (angle === flap.rotation.y) return;
    flap.rotation.y = angle;
    H.renderer.shadowMap.needsUpdate = true;
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(); };
  stamp();
  return {
    flap,
    update(board) {
      const live = board?.source === 'live' && Array.isArray(board.events);
      const pending = new Set();
      if (live) for (const e of board.events) {
        if (e?.type !== 'order.state' || typeof e.order !== 'string' || !e.order || !e.to) continue;
        if (e.to === 'new') pending.add(e.order);
        else pending.delete(e.order);
      }
      const oldIndex = orders?.indexOf(selected), oldCount = orders?.length;
      orders = live ? [...pending] : null;
      if (selected === null) return;
      if (!pending.has(selected)) {
        selected = orders?.[Math.min(oldIndex, orders.length - 1)] ?? null;
        if (selected === null) { crease.reset(); pose(); }
      } else if (oldIndex === orders.indexOf(selected) && oldCount === orders.length) return;
      stamp();
    },
    read(reduced) {
      if (!orders) return 'The Clerk is waiting for the live board.';
      if (!orders.length) return 'The Clerk’s pocket is empty. No new orders on the recent board.';
      const index = orders.indexOf(selected) + 1;
      selected = orders[index] ?? null;
      const open = Number(selected !== null);
      if (reduced) crease.reset(open); else crease.set(open);
      stamp();
      pose();
      return open ? 'New mail ' + (index+1) + ' of ' + orders.length + ' · ' + selected
        : 'The Clerk closes the address flap. Tap to read from the first letter.';
    },
    step(dt) { if (!crease.atRest) { crease.step(dt); pose(); } },
    reset() { selected = null; crease.reset(); stamp(); pose(); },
  };
}
