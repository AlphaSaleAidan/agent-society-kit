import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function letter(P, word, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(word, 0, 0);
    g.restore();
  }, color);
}

export function addCallingCardCase(H, C, rose, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.033, pxPerUnit: 76 };
  const plum = mix(rose, C.ink, 0.71);
  function boundEdge(P) {
    P.fill(rose);
    P.layer(g => {
      g.fillRect(0, 0.13, P.box.w, 0.16);
      g.fillRect(0, 1.00, P.box.w, 0.11);
    }, plum);
  }
  const casework = prismFold([[0,0],[5.7,0],[5.7,-2.65],[0,-2.65]], {
    ...stock, print: stock, h: 1.22, seed: 6150, paints: {
      wall: [P => {
        boundEdge(P);
        P.layer(g => D.rect(g, 0.92, 0.23, 3.86, 0.76, 0.19), C.path);
        letter(P, 'Sample links', 2.85, 0.60, 50, plum);
        P.layer(g => { for (const x of [0.47, 5.23]) D.ell(g, x, 0.62, 0.14, 0.14); }, C.gold);
      }, boundEdge, boundEdge, boundEdge],
      roof(P) {
        P.fill(plum);
        for (const x of [-1.39, 1.39]) {
          P.layer(g => D.rect(g, x - 1.28, 0.33, 2.56, 1.99, 0.21), rose);
          P.layer(g => D.rect(g, x - 1.13, 1.23, 2.26, 0.16, 0.06), plum);
        }
      },
    },
  });
  casework.name = 'Calling card case';
  casework.position.x = 3.65;
  seat.group.rotation.y = 0;
  seat.pivot.add(casework);

  function envelope(P, linked) {
    P.fill(linked ? C.greenB : C.path);
    const ink = linked ? C.path : plum;
    P.layer(g => D.poly(g, [[-0.67,0.79],[-0.67,1.39],[0,linked ? 1.93 : 1.51],
      [0.67,1.39],[0.67,0.79]]), linked ? C.gold : rose);
    if (linked) {
      P.layer(g => D.poly(g, [[-0.47,1.18],[-0.47,1.65],[0.34,1.73],[0.51,1.58],[0.51,1.16]]), C.path);
      P.layer(g => D.poly(g, [[-0.67,1.39],[0,1.10],[0.67,1.39],[0.67,0.79],[-0.67,0.79]]), rose);
    } else {
      P.layer(g => D.poly(g, [[-0.67,1.44],[0.67,1.44],[0,0.99]]), plum);
      P.layer(g => D.ell(g, 0, 1.10, 0.15, 0.15), C.gold);
    }
    letter(P, linked ? 'Linked' : 'Link', 0, 0.47, 48, ink);
  }
  const holders = ['Instagram', 'TikTok'].map((name, i) => {
    const window = [[-1.04,0.36],[1.04,0.36],[1.04,2.50],[-1.04,2.50]];
    const frame = makeCard([[-1.31,0],[1.31,0],[1.31,2.92],[1.05,3.24],
      [0.35,3.24],[0.20,3.40],[-0.91,3.40],[-1.31,3.04]], {
      ...stock, holes: [window], seed: 6160 + i * 3, paint(P) {
        P.fill(plum);
        P.layer(g => D.rect(g, -1.18, 2.57, 2.36, 0.54, 0.12), C.wall);
        letter(P, name, 0, 2.84, i ? 44 : 41, plum);
        P.layer(g => {
          g.fillRect(-0.68, 3.19, 0.76, 0.10);
          D.ell(g, 0, 0.18, 0.11, 0.11);
        }, C.gold);
      },
    });
    frame.name = name + ' card holder';
    frame.position.set(i ? 1.39 : -1.39, 0.035, 0);
    casework.userData.top.add(frame);
    const card = makeCard([[-0.09,0],[0.09,0],[0.09,0.10],[0.79,0.10],[0.94,0.26],[0.94,1.84],
      [0.76,2.04],[0.09,2.04],[0.09,2.14],[-0.09,2.14],[-0.09,2.04],[-0.76,2.04],
      [-0.94,1.84],[-0.94,0.26],[-0.79,0.10],[-0.09,0.10]], {
      ...stock, seed: 6161 + i * 3, backRes: 1, folds: [],
      paint: P => envelope(P, false), back: P => envelope(P, true),
    });
    card.name = name + ' calling card';
    card.position.y = 0.36;
    frame.add(card);
    return { name, frame, card, turn: 0, goal: 0 };
  });

  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    casework.userData.follow(p);
    const rise = smooth(p, 0.53, 0.98);
    for (const h of holders) {
      h.frame.rotation.x = -Math.PI / 2 - casework.userData.top.parent.rotation.x - 0.18 * rise;
      h.card.rotation.y = Math.PI * smooth(h.turn, 0, 1) * rise;
    }
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    select(mesh, reduced) {
      const h = holders.find(h => mesh === h.frame || mesh === h.card);
      if (!h) return 'Tap either network card to try its sample link.';
      h.goal = 1 - h.goal;
      if (reduced) { h.turn = h.goal; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return 'Sample link · ' + holders.map(h => h.name + (h.goal ? ' linked' : ' unlinked')).join(' · ');
    },
    step(dt) {
      if (holders.every(h => h.turn === h.goal)) return;
      for (const h of holders) h.turn += Math.sign(h.goal - h.turn) * Math.min(Math.abs(h.goal - h.turn), dt / 0.48);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
