import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addParcelShopProof(H, C, guilds, seat, table) {
  const plum = guilds.crafts.color, ribbon = guilds.website.color;
  const binding = mix(plum, C.ink, 0.58), kraft = mix(C.wall, C.timber, 0.38);
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.045,
    edgeWidth: 0.025, pxPerUnit: 100, backRes: 1 };
  const sheet = [[0,0],[1.93,0],[2.05,0.12],[2.05,2.52],[1.89,2.68],[0,2.68]];

  function type(P, words, x, y, size, ink) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(words, 0, 0, 167);
      g.restore();
    }, ink);
  }

  function parcel(P, x, y, scale) {
    const stamp = (points, ink) => P.layer(g => D.poly(g, points.map(([u,v]) => [x + u*scale, y + v*scale])), ink);
    stamp([[-0.72,0.24],[0,0.48],[0.72,0.24],[0.72,-0.35],[0,-0.60],[-0.72,-0.35]], C.timber);
    stamp([[-0.72,0.24],[0,0.48],[0.72,0.24],[0,0]], C.wall);
    stamp([[-0.72,0.24],[0,0],[0,-0.60],[-0.72,-0.35]], kraft);
    stamp([[-0.47,-0.43],[-0.30,-0.49],[-0.30,0.10],[0.41,0.34],[0.24,0.40],[-0.47,0.16]], ribbon);
    stamp([[0.17,-0.15],[0.55,-0.02],[0.55,-0.21],[0.17,-0.34]], C.plaza);
  }

  function page(P, left) {
    P.fill(binding);
    P.layer(g => D.rect(g, left + 0.07, 0.08, 1.91, 2.51, 0.09), C.path);
  }
  function order(P, y) {
    P.layer(g => D.rect(g, 0.31, y - 0.20, 1.43, 0.40, 0.09), binding);
    type(P, 'Order', 1.025, y, 31, C.path);
  }

  const proof = makeCard(sheet, { ...stock, seed: 11830, folds: ['bottom'], paint(P) {
    page(P, 0);
    type(P, 'Parcel shop', 1.025, 1.94, 38, binding);
    P.layer(g => {
      D.rect(g, 0.44, 1.46, 1.17, 0.08, 0.03);
      D.rect(g, 0.61, 1.25, 0.83, 0.08, 0.03);
    }, kraft);
    order(P, 0.69);
  } });
  proof.name = 'Design Guild parcel-shop proof';
  proof.position.set(-0.05, 0.055, -0.26);
  table.userData.deck.add(proof);

  const cover = makeCard(sheet, { ...stock, seed: 11831, folds: ['left'], paint(P) {
    page(P, 0);
    P.layer(g => D.rect(g, 0.16, 1.39, 1.73, 1.02, 0.08), plum);
    parcel(P, 1.025, 1.91, 0.82);
    type(P, 'Parcel shop', 1.025, 1.04, 35, binding);
    order(P, 0.48);
  }, back(P) {
    page(P, -2.05);
    P.layer(g => D.rect(g, -1.89, 0.24, 1.73, 2.18, 0.09), plum);
    parcel(P, -1.025, 1.43, 1.10);
  } });
  cover.name = 'Narrow shop cover';
  cover.position.z = stock.thickness + 0.012;
  proof.add(cover);

  const spring = new FlapSpring({ size: 0.34 });
  function pose(p) {
    const rise = H.THREE.MathUtils.smoothstep(p, 0.20, 1);
    proof.rotation.x = -Math.PI / 2 + 0.92 * rise;
    // Leave a shallow V at full spread so the cut spine catches the light.
    cover.rotation.y = -2.94 * rise * Math.min(1.05, Math.max(0, spring.p));
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(p); };
  pose(seat.p);
  function refresh() { pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }
  return {
    proof,
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open); else spring.set(open);
      refresh();
      return open ? 'Wide shop window · The parcel sits on the left, with its name and order button on the right.'
        : 'Narrow shop window · The parcel, its name and the order button stack in one column.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      refresh();
    },
    reset() { spring.reset(0); refresh(); },
  };
}
