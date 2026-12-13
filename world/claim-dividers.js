import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addClaimDividers(H, C, green, seat, pocket) {
  const binding = mix(green, C.ink, 0.62);
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 112, thickness: 0.035, edgeWidth: 0.025 };
  const outline = [[-0.20,0], [0.20,0], [0.37,1.98], [0.47,2.09], [0.47,2.74],
    [0.30,2.92], [-0.30,2.92], [-0.47,2.74], [-0.47,2.09], [-0.37,1.98]];
  const tabs = ['1–10', '11–20', '21–30', '31+'].map((range, i) => {
    const tab = makeCard(outline, { ...stock, seed: 17300+i, folds: [], paint(P) {
      P.fill(i % 2 ? green : binding);
      P.layer(g => D.poly(g, [[-0.13,0.15],[0.13,0.15],[0.26,1.87],[0,2.07],[-0.26,1.87]]), C.gold);
      P.layer(g => D.poly(g, [[-0.42,2.16],[0.42,2.16],[0.42,2.69],
        [0.26,2.84],[-0.26,2.84],[-0.42,2.69]]), C.path);
      P.layer(g => {
        for (let j = 0; j <= i; j++) D.ell(g, (j-i/2)*0.14, 2.73, 0.047, 0.047);
      }, C.timber);
      P.layer(g => {
        g.save();
        g.translate(0, 2.41);
        g.scale(0.01, -0.01);
        g.font = 'bold 34px Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(range, 0, 0, 76);
        g.restore();
      }, C.ink);
    } });
    tab.name = 'Claim divider ' + range;
    tab.position.set(0.06, 0.86, -0.36 + i*0.045);
    tab.rotation.order = 'ZXY';
    pocket.add(tab);
    return { tab, range, spring: new FlapSpring({ size: 0.24 }), last: null };
  });

  function pose(p) {
    const spread = H.THREE.MathUtils.smoothstep(p, 0.25, 0.95);
    tabs.forEach(({ tab, spring }, i) => {
      tab.rotation.z = (0.49 - 0.40*i) * spread;
      tab.rotation.x = (-0.16 + 0.46*spring.p) * spread;
    });
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(p); };
  figure.userData.follow(seat.p);

  let orders = null;
  return {
    update(board) {
      const parked = new Set();
      const live = board?.source === 'live' && Array.isArray(board.events);
      if (live) for (const event of board.events) {
        if (event?.type !== 'order.state' || typeof event.order !== 'string' || !event.order || !event.to) continue;
        if (event.to === 'parked') parked.add(event.order);
        else parked.delete(event.order);
      }
      orders = live ? [...parked] : null;
      for (const divider of tabs) if (!parked.has(divider.last)) divider.last = null;
    },
    read(mesh, reduced) {
      const index = tabs.findIndex(({ tab }) => tab === mesh);
      if (index < 0) return null;
      const divider = tabs[index];
      for (const item of tabs) {
        const selected = Number(item === divider);
        if (reduced) item.spring.reset(selected);
        else if (item.spring.target !== selected) item.spring.set(selected);
      }
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      if (!orders) return 'The claim dividers are waiting for the live board.';
      const start = index*10, end = index === tabs.length-1 ? orders.length : start+10;
      const batch = orders.slice(start, end);
      if (!batch.length) return 'Divider ' + divider.range + ' is empty. Parked orders on the recent board: ' + orders.length + '.';
      const next = (batch.indexOf(divider.last)+1) % batch.length;
      divider.last = batch[next];
      return 'Parked ' + (start+next+1) + ' of ' + orders.length + ' · ' + divider.last
        + (batch.length > 1 ? ' · Tap this divider for the next claim.' : '');
    },
    step(dt) {
      if (tabs.every(({ spring }) => spring.atRest)) return;
      for (const { spring } of tabs) if (!spring.atRest) spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() {
      for (const divider of tabs) { divider.spring.reset(0); divider.last = null; }
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
