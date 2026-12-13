import { draw2 as D, pathLine, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function briefRoad(halls) {
  const press = halls.find(h => h.id === 'hall-social');
  const studio = halls.find(h => h.id === 'hall-studio');
  if (!press || !studio) return null;
  // Leave both doorsteps squarely, then run along the counter fronts, clear of the seat rows.
  const dx = studio.x - press.x, dz = studio.z - press.z;
  const via = (t, forward) => [press.x + t * dx, press.z + t * dz + forward];
  return pathLine([via(0, 0), via(0.02, 2.4), via(0.15, 2.25), via(0.22, 2.1),
    via(0.295, 4.45), via(0.37, 6.94), via(0.56, 6.14), via(0.8, 4.38), via(0.95, 3.52),
    via(0.995, 2), via(1, 0)]);
}

export function printBriefRoad(road, { torn, bandOf, line }, C) {
  if (!road) return;
  const pts = road.pts;
  torn(bandOf(pts, 1.24), mix(C.path, C.timber, 0.22));
  for (const side of [-1, 1]) {
    const rut = pts.map(([x, z], i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(i + 1, pts.length - 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], offset = side * 0.7 / (Math.hypot(dx, dz) || 1);
      return [x - dz * offset, z + dx * offset];
    });
    line(rut, 0.14, C.stone);
  }
}

export function parkBriefCart(H, road, C, guilds) {
  if (!road) return;
  const stop = Math.floor(road.pts.length * 0.72);
  const [x, z] = road.pts[stop], [nx, nz] = road.pts[stop + 1];
  const yaw = Math.atan2(nz - z, x - nx);
  const rose = guilds.social.color, teal = guilds.studio.color;
  const height = 1.18, depth = 1.4;
  const side = [[-1.62, height], [-1.62, 0.53]];
  for (const hub of [-1.04, 1.04]) {
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + i * Math.PI / 10;
      side.push([hub + 0.52 * Math.cos(a), 0.52 + 0.52 * Math.sin(a)]);
    }
  }
  side.push([1.62, 0.53], [1.62, 0.77], [2.55, 1.07], [2.53, 1.31], [1.62, height]);
  function wheels(P, offset) {
    P.fill(C.timber);
    P.layer(g => g.fillRect(-1.62, 0.76 + offset, 3.24, 0.35), teal);
    for (const u of [-1.04, 1.04]) {
      P.layer(g => D.ell(g, u, 0.52 + offset, 0.49, 0.49), C.ink);
      P.layer(g => D.ell(g, u, 0.52 + offset, 0.34, 0.34), C.wall);
      P.layer(g => D.ell(g, u, 0.52 + offset, 0.16, 0.16), C.gold);
    }
  }
  const print = { ...H.cardOpts(x, z), pxPerUnit: 52 };
  const cart = platform({ w: 3.24, d: depth, h: height, facePts: side, supportPts: side.map(([u, v]) => [u, v - height]),
    paper: H.paper, thickness: 0.06, seed: 74, print, paints: {
      face: P => wheels(P, 0), support: P => wheels(P, -height),
      deck(P) {
        P.fill(C.timber);
        P.layer(g => {
          for (let i = 0; i < 4; i++) g.fillRect(-1.53 + i * 0.79, 0.04, 0.73, depth - 0.08);
        }, C.stone);
      },
    } });
  const stock = { ...print, paper: H.paper, thickness: 0.055, back: 'mirror' };
  const brief = makeCard([[-1.38, 0], [1.38, 0], [1.38, 1.94], [0.98, 2.34], [-1.38, 2.34]], {
    ...stock, seed: 85, paint(P) {
      P.fill(C.wall);
      P.layer(g => D.poly(g, [[0.98, 2.34], [1.38, 1.94], [0.98, 1.94]]), C.gold);
      P.layer(g => {
        g.fillRect(-1.17, 1.96, 1.36, 0.14);
        g.fillRect(-1.17, 1.10, 2.34, 0.72);
      }, C.ink);
      for (let frame = 0; frame < 3; frame++) {
        const u = -1.10 + frame * 0.76;
        P.layer(g => g.fillRect(u, 1.18, 0.68, 0.56), teal);
        P.layer(g => D.ell(g, u + 0.16 + frame * 0.17, 1.43 + frame * 0.08, 0.105, 0.105), C.gold);
        P.layer(g => D.poly(g, [[u, 1.18], [u + 0.25, 1.38], [u + 0.43, 1.30], [u + 0.68, 1.36], [u + 0.68, 1.18]]), C.wall);
      }
    },
  });
  const sleeve = makeCard([[-1.53, 0], [1.53, 0], [1.53, 1.25], [0.42, 0.85], [-0.48, 0.85], [-1.53, 1.25]], {
    ...stock, seed: 86, paint(P) {
      P.fill(rose);
      P.layer(g => D.poly(g, [[-1.53, 0], [0, 0.77], [1.53, 0]]), mix(rose, C.wall, 0.46));
      P.layer(g => D.ell(g, 0, 0.55, 0.26, 0.26), C.gold);
    },
  });
  cart.userData.deck.add(brief);
  brief.add(sleeve);
  brief.position.z = -0.42;
  sleeve.position.z = 0.07;
  const foldDeck = cart.userData.follow;
  cart.userData.follow = p => {
    foldDeck(p);
    brief.rotation.x = -Math.PI / 2 + 1.35 * H.THREE.MathUtils.smoothstep(p, 0.42, 1);
  };
  cart.name = 'Film brief handcart';
  H.popup(null, null, { node: cart, height: height + 2.34, yaw, x: x + Math.sin(yaw) * depth / 2,
    z: z + Math.cos(yaw) * depth / 2, level: true });
}
