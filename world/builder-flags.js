import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letters(P, word, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(word, 0, 0);
    g.restore();
  }, ink);
}

export function addBuilderFlags(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 80, thickness: 0.04, edgeWidth: 0.027 };
  const binding = mix(blue, C.ink, 0.48);
  const rack = platform({ ...stock, print: stock, w: 3.72, d: 1.78, h: 0.94, seed: 8950,
    facePts: [[-1.86,0],[-1.50,0],[-1.33,0.17],[1.33,0.17],[1.50,0],[1.86,0],[1.86,0.94],[-1.86,0.94]],
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -1.48, 0.24, 2.96, 0.56, 0.12), C.path);
        letters(P, 'BUILDING', 0.52, 43, C.ink);
        P.layer(g => { for (const x of [-1.66, 1.66]) D.ell(g, x, 0.51, 0.09, 0.09); }, C.gold);
      },
      deck(P) {
        P.fill(blue);
        for (const x of [-1.32, -0.44, 0.44, 1.32]) {
          P.layer(g => D.rect(g, x - 0.39, 0.08, 0.78, 1.55, 0.07), binding);
        }
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-1.56, -0.70, 3.12, 0.18), C.gold);
      },
    },
  });
  rack.name = 'Builder’s job flags';
  rack.position.set(-2.95, 0, 1.50);
  seat.pivot.add(rack);

  const flags = Array.from({ length: 4 }, (_, i) => {
    const flag = makeCard([[-0.24,0],[0.24,0],[0.24,0.35],[0.39,0.48],[0.39,1.23],
      [0.18,1.47],[-0.39,1.47],[-0.39,0.48],[-0.24,0.35]], {
      ...stock, seed: 8958 + i, paint(P) {
        P.fill(C.gold);
        P.layer(g => D.rect(g, -0.32, 0.48, 0.64, 0.77, 0.06), C.path);
        letters(P, String(i + 1), 0.87, 65, binding);
        P.layer(g => D.poly(g, [[0.16,1.47],[0.39,1.22],[0.13,1.22]]), C.timber);
        P.layer(g => g.fillRect(-0.23, 0.14, 0.46, 0.13), binding);
      },
    });
    flag.position.set((i - 1.5) * 0.88, 0.043, -0.15);
    rack.userData.deck.add(flag);
    return { flag, spring: new FlapSpring({ size: 0.21, jitter: i / 3 }) };
  });
  const notice = makeCard([[-1.47,0],[1.47,0],[1.47,0.55],[-1.47,0.55]], { ...stock, seed: 8963,
    paint(P) { P.fill(C.stone); letters(P, 'NO BOARD', 0.27, 41, C.ink); },
  });
  rack.add(notice);
  notice.position.set(0, 0.25, 0.051);

  let orders = null, page = 0;
  function pose(p) {
    for (const { flag, spring } of flags) flag.rotation.x = -Math.PI / 2 + 1.49 * p * spring.p;
  }
  const figure = seat.pivot.children[0], followBench = figure.userData.follow;
  figure.userData.follow = p => { followBench(p); rack.userData.follow(p); pose(p); };
  figure.userData.follow(seat.p);

  function setFlags(instant) {
    flags.forEach(({ spring }, i) => {
      const up = Number(page * flags.length + i < (orders?.length ?? 0));
      if (instant) spring.reset(up);
      else spring.set(up);
    });
    notice.visible = orders === null;
    pose(seat.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    rack,
    update(board, reduced) {
      const previous = orders;
      let next = null;
      if (board?.source === 'live' && Array.isArray(board.events)) {
        const building = new Set();
        for (const e of board.events) {
          if (e?.type !== 'order.state' || !e.order || !e.to) continue;
          if (e.to === 'building') building.add(e.order);
          else building.delete(e.order);
        }
        next = [...building];
      }
      if (next === previous || (next && previous && next.length === previous.length &&
          next.every((order, i) => order === previous[i]))) return;
      orders = next;
      page = Math.min(page, Math.max(0, Math.ceil((orders?.length ?? 0) / flags.length) - 1));
      setFlags(reduced || previous === null || orders === null);
    },
    step(dt) {
      if (flags.every(({ spring }) => spring.atRest)) return;
      for (const { spring } of flags) spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    read(mesh, reduced) {
      if (!orders) return 'The Builder is waiting for the live board.';
      const i = flags.findIndex(({ flag }) => flag === mesh);
      const order = i >= 0 && orders[page * flags.length + i];
      if (order) return 'On the bench · ' + order + (orders.length > flags.length ? '. Tap the rack for more orders.' : '');
      if (!orders.length) return 'No orders are building on the recent board.';
      const summary = orders.length + (orders.length === 1 ? ' order is' : ' orders are') + ' building on the recent board.';
      if (orders.length <= flags.length) return summary + ' Tap a raised flag to read its order.';
      page = (page + 1) % Math.ceil(orders.length / flags.length);
      setFlags(reduced);
      return summary + ' Showing ' + (page * flags.length + 1) + '–' + Math.min((page + 1) * flags.length, orders.length) + '. Tap the rack to turn again.';
    },
  };
}
