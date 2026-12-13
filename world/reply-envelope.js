import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function imprint(g, words, x, y, size, width, color) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.fillStyle = color;
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(words, 0, 0, width * 100);
  g.restore();
}

export function addReplyEnvelope(H, C, wax, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.041, edgeWidth: 0.03, pxPerUnit: 104 };
  const lining = mix(wax, C.ink, 0.55);
  const height = 1.94;
  const face = makeCard([[-1.80,0],[1.80,0],[1.80,height],[-1.80,height]], {
    ...stock, seed: 11460, folds: ['bottom', 'top'], paint(P) {
      P.fill(lining);
      P.layer(g => D.rect(g,-1.65,0.55,3.30,1.29,0.08), C.path);
      P.layer(g => D.poly(g,[[-1.80,0],[-1.80,1.76],[-0.48,0.66],[0.48,0.66],[1.80,1.76],[1.80,0]]), C.gold);
      P.layer(g => D.poly(g,[[-1.80,0],[-0.91,0.70],[0.91,0.70],[1.80,0]]), C.wall);
      P.draw(g => imprint(g,'For the owner',0,0.33,38,2.25,C.ink));
    },
  });
  face.name = 'Reply envelope for the owner';
  face.position.set(1.32,0.09,2.45);
  seat.group.add(face);

  const brace = makeCard([[-1.30,0],[1.30,0],[1.20,-height],[0.76,-height],
    [0.62,-1.56],[-0.62,-1.56],[-0.76,-height],[-1.20,-height]], {
    ...stock, seed: 11462, folds: ['top'], paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g,-1.08,-1.34,2.16,1.14,0.10), wax);
      P.layer(g => D.rect(g,-0.78,-0.76,1.56,0.19,0.05), C.wall);
    },
  });
  brace.position.set(0,height,-0.055);
  face.add(brace);

  const flap = makeCard([[-1.79,0],[1.79,0],[1.79,0.33],[0.45,1.26],[0.25,1.39],
    [-0.25,1.39],[-0.45,1.26],[-1.79,0.33]], {
    ...stock, seed: 11464, backRes: 1, paint(P) {
      P.fill(wax);
      P.layer(g => D.poly(g,[[-1.63,0.10],[1.63,0.10],[1.63,0.25],[0.23,1.23],[-0.23,1.23],[-1.63,0.25]]), lining);
      P.draw(g => imprint(g,'Reply requested',0,0.39,35,2.34,C.path));
      P.layer(g => D.poly(g,[[0,0.73],[0.22,0.94],[0,1.15],[-0.22,0.94]]), C.gold);
    }, back(P) {
      P.fill(C.wall);
      P.layer(g => D.poly(g,[[-1.65,0.11],[1.65,0.11],[0.22,1.17],[-0.22,1.17]]), C.plaza);
      P.layer(g => D.ell(g,0,0.99,0.32,0.31), wax);
      P.layer(g => D.poly(g,[[0,0.80],[0.18,0.99],[0,1.17],[-0.18,0.99]]), C.gold);
    },
  });
  flap.position.set(0,height,0.057);
  face.add(flap);

  // Stamp a working copy so polling never inks an order into the town's baked print.
  const map = face.material[0].map, blank = map.image, sheet = document.createElement('canvas');
  sheet.width = blank.width;
  sheet.height = blank.height;
  map.image = sheet;
  const g = sheet.getContext('2d'), box = face.userData.card.box;
  const spring = new FlapSpring({ size: 0.34 });
  let orders = null, selected = null, lastRead = null, lastRise;
  function print() {
    g.drawImage(blank,0,0);
    g.save();
    g.scale(sheet.width / box.w,-sheet.height / box.h);
    g.translate(-box.x0,-box.y1);
    const label = selected && selected.length > 19 ? selected.slice(0,8) + '…' + selected.slice(-8) : selected;
    imprint(g,label || '',0,1.45,38,2.54,C.ink);
    g.restore();
    map.needsUpdate = true;
  }
  function pose() {
    lastRise = seat.p;
    const rise = H.THREE.MathUtils.smoothstep(seat.p,0,1), angle = 1.09 * rise;
    face.rotation.x = angle - Math.PI / 2;
    brace.rotation.x = Math.PI - 2 * angle;
    flap.rotation.x = Math.PI - 2.99 * rise * Math.max(0,spring.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  print();
  pose();
  return {
    face,
    update(board, reduced) {
      const live = board?.source === 'live' && Array.isArray(board.events);
      const pending = new Set();
      if (live) for (const e of board.events) {
        if (e?.type !== 'order.state' || !e.to || typeof e.order !== 'string' || !e.order) continue;
        if (e.to === 'waiting-owner') pending.add(e.order);
        else pending.delete(e.order);
      }
      const instant = reduced || orders === null || !live;
      orders = live ? [...pending] : null;
      const next = pending.has(selected) ? selected : orders?.[0] ?? null;
      if (selected !== next) { selected = next; lastRead = null; print(); }
      const open = pending.size ? 1 : 0;
      if (instant && (!spring.atRest || spring.target !== open)) { spring.reset(open); pose(); }
      else spring.set(open);
    },
    step(dt) {
      const moving = !spring.atRest;
      if (moving) spring.step(dt);
      if (moving || seat.p !== lastRise) pose();
    },
    read() {
      if (!orders) return 'The reply envelope is waiting for the live board.';
      if (!selected) return 'No order on the recent board is waiting for the owner.';
      if (orders.length === 1) return selected + ' awaits the owner’s reply.';
      if (lastRead === selected) {
        selected = orders[(orders.indexOf(selected) + 1) % orders.length];
        print();
      }
      lastRead = selected;
      return selected + ' awaits the owner’s reply. Letter ' + (orders.indexOf(selected) + 1) +
        ' of ' + orders.length + '. Tap for the next letter.';
    },
  };
}
