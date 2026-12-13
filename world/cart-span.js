import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function addCartSpan(H, C, green, seat, bindery) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.036, edgeWidth: 0.025, pxPerUnit: 96 };
  const rail = mix(C.timber, C.ink, 0.38);
  const lane = 1.72, depth = 2.12, half = Math.PI / 2;
  const pier = [[-lane,0],[-1.19,0],[-1.08,0.32],[-0.83,0.58],[-0.50,0.69],
    [0.50,0.69],[0.83,0.58],[1.08,0.32],[1.19,0],[lane,0],[lane,1.06],[-lane,1.06]];
  function stone(P, offset = 0) {
    P.fill(C.stone);
    P.layer(g => {
      g.fillRect(-lane/2, 0.89 + offset, 2 * lane, 0.12);
      for (const x of [-1.56, 1.32]) g.fillRect(x+lane/2, 0.10 + offset, 0.24, 0.34);
    }, C.timber);
    P.layer(g => D.poly(g, [[-0.19,0.90],[0.19,0.90],[0.12,0.64],[-0.12,0.64]].map(([x,y]) => [x+lane/2,y+offset])), C.wall);
  }
  function boards(P, left) {
    P.fill(rail);
    P.layer(g => {
      for (let i = 0; i < 5; i++) D.rect(g, left+0.04, i*depth/5+0.032, lane-0.08, depth/5-0.064, 0.035);
    }, C.timber);
    P.layer(g => {
      for (const x of [left+0.16, left+lane-0.16]) {
        g.fillRect(x-0.05, 0.08, 0.10, depth-0.16);
        for (const y of [0.19, depth-0.19]) D.ell(g, x, y, 0.083, 0.083);
      }
    }, C.gold);
  }
  // The piers already span the revised width. Only the right half of the roadway unfolds.
  const bridge = platform({ ...stock, print: stock, w: lane, d: depth, h: 1.06, seed: 17410,
    facePts: pier.map(([x,y]) => [x+lane/2,y]), supportPts: pier.map(([x,y]) => [x+lane/2,y-1.06]),
    paints: { face: P => stone(P), support: P => stone(P,-1.06), deck: P => boards(P,-lane/2) },
  });
  bridge.name = 'Bindery cart bridge';
  bridge.position.set(3.00-lane/2, 0, 3.64);
  seat.pivot.add(bridge);

  const wing = new H.THREE.Group();
  wing.position.x = lane/2;
  bridge.userData.deck.add(wing);
  const planks = makeCard([[-lane/2,0],[lane/2,0],[lane/2,depth],[-lane/2,depth]], {
    ...stock, seed: 17416, folds: ['left'], paint: P => boards(P,-lane/2),
    back(P) {
      P.fill(green);
      P.layer(g => {
        for (const x of [-0.68,0.52]) g.fillRect(x,0.09,0.16,depth-0.18);
        D.poly(g, [[-0.60,0.14],[-0.42,0.14],[0.60,1.88],[0.60,2.00],[0.44,2.00],[-0.60,0.26]]);
      }, rail);
      P.layer(g => {
        for (const x of [-0.60,0.60]) for (const y of [0.22,depth-0.22]) D.ell(g,x,y,0.075,0.075);
      }, C.gold);
    },
  });
  planks.position.x = lane/2;
  planks.rotation.x = -half;
  wing.add(planks);

  function cart(parent, x, parcels) {
    const body = makeCard([[-0.63,0],[-0.39,0],[-0.35,0.24],[0.35,0.24],[0.39,0],[0.63,0],
      [0.63,0.65],[0.53,0.69],[0.62,0.99],[-0.62,0.99],[-0.53,0.69],[-0.63,0.65]], {
      ...stock, seed: 17420, paint(P) {
        P.fill(rail);
        P.layer(g => D.poly(g,[[-0.55,0.92],[0.55,0.92],[0.41,0.38],[-0.41,0.38]]), green);
        P.layer(g => {
          g.fillRect(-0.57,0.80,1.14,0.10);
          for (const u of [-0.50,0.50]) D.ell(g,u,0.29,0.075,0.095);
        }, C.gold);
      },
    });
    body.position.set(x, 0.084, -0.19);
    parent.add(body);
    const load = makeCard(parcels
      ? [[-0.51,0],[0.52,0],[0.52,0.91],[0.24,0.91],[0.24,1.27],[-0.39,1.27],[-0.39,0.91],[-0.51,0.91]]
      : [[-0.49,0], [0.49,0],[0.56,0.60],[0.48,0.94],[0.19,1.22],[0.26,1.41],[-0.24,1.41],[-0.16,1.22],[-0.47,0.96],[-0.56,0.60]], {
      ...stock, seed: parcels ? 17422 : 17421, paint(P) {
        P.fill(parcels ? C.gold : C.path);
        if (parcels) {
          P.layer(g => { g.fillRect(-0.50,0.84,1.02,0.08); g.fillRect(0.04,0,0.13,0.84); g.fillRect(-0.17,0.92,0.11,0.35); }, rail);
          P.layer(g => D.rect(g, -0.40,0.53,0.32,0.22,0.03), C.wall);
        } else {
          P.layer(g => { g.fillRect(-0.22,1.17,0.44,0.09); D.ell(g,0,0.67,0.29,0.32); }, green);
          P.layer(g => D.poly(g, [[-0.13,0.50],[-0.10,0.67],[0.16,0.86],[0.10,0.65]]), C.gold);
        }
      },
    });
    load.position.set(x, 0.044, -0.53);
    parent.add(load);
    return angle => { body.rotation.x = angle; load.rotation.x = angle; };
  }
  const foldFlour = cart(bridge.userData.deck, 0, false);
  const foldParcels = cart(wing, lane/2, true);
  const smooth = H.THREE.MathUtils.smoothstep;
  let turn = 0, wide = false;
  function pose(p) {
    bridge.userData.follow(p);
    const rise = smooth(p,0.32,0.96);
    wing.rotation.z = half * rise * (1-smooth(turn,0,0.68));
    foldFlour(-half * (1-rise));
    foldParcels(-half * (1-rise*smooth(turn,0.62,1)));
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(p); };
  pose(seat.p);
  return {
    flip(reduced) {
      const words = bindery.flip(reduced);
      wide = !wide;
      if (reduced) { turn = Number(wide); pose(seat.p); }
      return words;
    },
    step(dt) {
      bindery.step(dt);
      if (turn === Number(wide)) return;
      turn = H.THREE.MathUtils.damp(turn, Number(wide), 8, dt);
      if (Math.abs(turn-Number(wide)) < 0.001) turn = Number(wide);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
