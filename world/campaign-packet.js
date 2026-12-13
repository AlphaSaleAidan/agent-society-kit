import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function type(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `bold ${size}px Georgia, serif`;
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

function seeds(P, count, x, y, ink) {
  P.layer(g => {
    for (let i = 0; i < count; i++) {
      const u = x + (i - (count - 1) / 2) * 0.44;
      D.poly(g, [[u-0.18,y-0.07],[u-0.12,y+0.14],[u+0.15,y+0.25],
        [u+0.19,y+0.01],[u+0.09,y-0.19],[u-0.08,y-0.21]]);
    }
  }, ink);
}

export function addCampaignPacket(H, C, rose, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 68 };
  const plum = mix(rose, C.ink, 0.70);
  const posts = [
    { date: 'Dec 2', name: 'Invite', guests: 3 },
    { date: 'Dec 5', name: 'Remind', guests: 2 },
  ];
  const goal = 5;
  const total = posts.reduce((sum, post) => sum + post.guests, 0);
  function crate(P) {
    P.fill(rose);
    P.layer(g => {
      for (const y of [0.15,0.73,1.32]) g.fillRect(0, y, P.box.w, 0.12);
    }, plum);
    P.layer(g => {
      for (const x of [0.14,P.box.w-0.34]) g.fillRect(x, 0, 0.20, 1.56);
    }, C.timber);
  }
  const stall = prismFold([[0,0],[5.4,0],[5.4,-2.8],[0,-2.8]], {
    ...stock, print: stock, h: 1.56, seed: 5630, paints: {
      wall: [P => {
        crate(P);
        P.layer(g => D.rect(g, 0.66, 0.23, 4.08, 1.08, 0.27), C.path);
        type(P, 'Seed swap', 2.7, 0.78, 68, plum);
      }, crate, crate, crate],
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.57, 0.12, 5.14, 2.55, 0.14), C.wall);
        type(P, 'Sample campaign', 0, 0.55, 49, plum);
      },
    },
  });
  stall.name = 'Seed swap campaign stall';
  stall.position.x = 3.8;
  seat.group.rotation.y = 0;
  seat.pivot.add(stall);

  const packet = makeCard([[-1.82,0],[1.82,0],[1.82,3.33],[0.64,4.13],
    [0.30,4.13],[0,3.99],[-0.30,4.13],[-0.64,4.13],[-1.82,3.33]], {
    ...stock, seed: 5650, paint(P) {
      P.fill(plum);
      P.layer(g => D.rect(g, -1.67, 0.17, 3.34, 2.53, 0.16), C.plaza);
      type(P, 'Visitors', 0, 2.19, 49, plum);
      type(P, String(total), 0, 1.36, 108, plum);
      seeds(P, total, 0, 0.56, rose);
      type(P, `Goal · ${goal}`, 0, 3.17, 63, C.path);
      seeds(P, 1, 0, 3.73, C.gold);
    },
  });
  packet.position.set(0, stock.thickness, -0.27);
  stall.userData.top.add(packet);

  const wings = posts.map(({ date, name, guests }, i) => {
    const side = i === 0 ? -1 : 1;
    const crease = new H.THREE.Group();
    crease.position.set(side * 1.76, 0.12, 0.096);
    packet.add(crease);
    const leaf = makeCard([[-0.86,0],[0.86,0],[0.86,2.36],[0.65,2.56],[-0.65,2.56],[-0.86,2.36]], {
      ...stock, seed: 5652 + 2*i, backRes: 1, paint(P) {
        P.fill(rose);
        P.layer(g => D.rect(g, -0.75, 0.13, 1.50, 2.27, 0.18), C.wall);
        type(P, date, 0, 2.04, 40, plum);
        P.layer(g => D.poly(g, [[-0.08,0.85],[0.07,0.85],[0.10,1.28],
          [0.53,1.46],[0.58,1.75],[0.24,1.72],[0,1.47],[-0.25,1.65],
          [-0.55,1.62],[-0.44,1.35],[-0.07,1.22]]), C.greenB);
        if (i === 1) {
          P.layer(g => {
            for (let petal = 0; petal < 5; petal++) {
              const a = petal * 2 * Math.PI / 5;
              D.ell(g, 0.19 * Math.sin(a), 1.54 + 0.19 * Math.cos(a), 0.16, 0.16);
            }
          }, rose);
          P.layer(g => D.ell(g, 0, 1.54, 0.13, 0.13), C.gold);
        }
        type(P, name, 0, 0.51, 35, plum);
      },
      back(P) {
        P.fill(C.gold);
        P.layer(g => D.rect(g, -0.76, 0.12, 1.52, 2.29, 0.16), C.plaza);
        type(P, name, 0, 2.04, 38, plum);
        type(P, String(guests), 0, 1.33, 84, plum);
        seeds(P, guests, 0, 0.57, rose);
      },
    });
    leaf.position.x = -side * 0.87;
    crease.add(leaf);
    return crease;
  });

  let open = 0, target = 0;
  function follow(p) {
    stall.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p, 0.55, 0.98);
    packet.rotation.x = -Math.PI/2 - stall.userData.top.parent.rotation.x - 0.12 * rise;
    wings.forEach((wing, i) => { wing.rotation.y = (i ? 1 : -1) * 2.73 * open * rise; });
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { open = target; follow(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? `The invitation brings ${posts[0].guests} visitors and the reminder brings ${posts[1].guests}. All ${goal} places fill.`
        : `Sample seed swap. Two organic posts aim to fill ${goal} places. Tap to open the packet.`;
    },
    step(dt) {
      if (open === target) return;
      open = H.THREE.MathUtils.damp(open, target, 9, dt);
      if (Math.abs(open - target) < 0.002) open = target;
      follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
