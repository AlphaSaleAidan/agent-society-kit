import { draw2 as D, mix, shape } from 'papercraft/lib/paperkit-2d.js';
import { hinge, makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function lettering(g, text, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 0);
  g.restore();
}

export function addClaimPocket(H, C, green, seat) {
  const w = 2.95, d = 0.47, h = 1.30;
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 86 };
  const binding = mix(green, C.ink, 0.62);
  function bindingPrint(P) {
    P.fill(binding);
    P.layer(g => g.fillRect(0, h - 0.19, P.box.w, 0.13), C.gold);
  }
  const pocket = prismFold([[0,0],[w,0],[w,-d],[0,-d]], {
    h, roof: 'none', paper: H.paper, print: stock, thickness: 0.045, edgeWidth: 0.03, seed: 13410,
    paints: { wall: [P => {
      P.fill(green);
      P.layer(g => D.poly(g, [[0,0],[0,1.18],[1.45,0.67],[w,1.18],[w,0]]), binding);
      P.layer(g => D.rect(g, 0.55,0.21,2.10,0.57,0.07), C.wall);
      P.layer(g => lettering(g, 'PARKED', 1.60,0.49,41), binding);
      P.layer(g => D.ell(g, 0.38,0.64,0.19,0.19), C.gold);
      P.layer(g => D.ell(g, 0.38,0.64,0.08,0.08), C.timber);
    }, bindingPrint, bindingPrint, bindingPrint] },
  });
  pocket.position.set(-2.62,0,0.58);
  pocket.name = 'Parked order claim pocket';
  seat.pivot.add(pocket);

  const eye = shape.ngon(14, 0.12).map(([x,y]) => [x, y + 1.94]);
  const ticket = makeCard([[-0.32,-0.22],[0.32,-0.22],[0.40,0.12],[0.40,1.96],
    [0.20,2.19],[-0.20,2.19],[-0.40,1.96],[-0.40,0.12]], {
    ...stock, thickness: 0.045, edgeWidth: 0.026, seed: 13421, folds: [], holes: [eye],
    paint(P) {
      P.fill(C.gold);
      P.layer(g => g.fillRect(-0.34,0.20,0.68,1.47), C.path);
      P.layer(g => D.ell(g,0,1.94,0.19,0.19), C.timber);
      P.layer(g => {
        for (const x of [-0.22,0.07]) g.fillRect(x,0.98,0.15,0.51);
        for (const x of [-0.32,-0.06,0.20]) g.fillRect(x,0.71,0.13,0.08);
      }, binding);
    },
  });
  ticket.name = 'Punched claim ticket';
  // A right-angle mounting turns the kit hinge into the eyelet in the pocket's face.
  const pin = hinge(ticket, { open: 0, flat: -Math.PI / 2, rest: -0.13, size: 0.16 });
  pin.group.rotation.y = -Math.PI / 2;
  ticket.rotation.y = Math.PI / 2;
  pin.group.position.set(0.38 - w / 2,0.64,-0.12);
  pocket.add(pin.group);

  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow?.(p); pocket.userData.follow(p); };
  figure.userData.follow(seat.p);
  let orders = null, last = null;
  return {
    pocket,
    update(board, reduced) {
      const parked = new Set();
      const live = board?.source === 'live' && Array.isArray(board.events);
      if (live) for (const e of board.events) {
        if (e?.type !== 'order.state' || typeof e.order !== 'string' || !e.order || !e.to) continue;
        if (e.to === 'parked') parked.add(e.order);
        else parked.delete(e.order);
      }
      const instant = reduced || !orders || !live;
      orders = live ? [...parked] : null;
      if (!parked.has(last)) last = null;
      const open = Number(parked.size > 0);
      if (pin.open === open && (!instant || (!pin.pending && pin.spring.atRest))) return;
      if (instant) {
        pin.reset(open);
        H.renderer.shadowMap.needsUpdate = true;
      } else pin.set(open);
    },
    step(dt) {
      if (!pin.pending && pin.spring.atRest) return;
      pin.update(dt);
      H.renderer.shadowMap.needsUpdate = true;
    },
    read() {
      if (!orders) return 'The claim pocket is waiting for the live board.';
      if (!orders.length) return 'The claim pocket is empty. No orders are parked on the recent board.';
      const i = (orders.indexOf(last) + 1) % orders.length;
      last = orders[i];
      return 'Parked ' + (i + 1) + ' of ' + orders.length + ' · ' + last;
    },
  };
}
