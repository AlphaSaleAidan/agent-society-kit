import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addAudienceBooth(H, C, guilds, seat) {
  const rose = guilds.social.color;
  const binding = mix(rose, C.ink, 0.73);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.035, pxPerUnit: 64 };
  const front = 7.2;
  function stripes(P) {
    P.fill(rose);
    for (let x = 0.14; x < P.box.w; x += 0.65) {
      P.layer(g => g.fillRect(x, 0, 0.28, 1.62), mix(rose, C.wall, 0.32));
    }
    P.layer(g => g.fillRect(0, 0.1, P.box.w, 0.16), binding);
  }
  const booth = prismFold([[0, 0], [front, 0], [front, -1.75], [front - 0.48, -2.23],
    [0.48, -2.23], [0, -1.75]], {
    ...stock, print: stock, seed: 4510, h: 1.62,
    paints: {
      wall: [P => {
        stripes(P);
        P.layer(g => D.rect(g, 0.74, 0.27, 5.72, 1.09, 0.23), C.gold);
        P.layer(g => D.rect(g, 0.87, 0.38, 5.46, 0.87, 0.17), binding);
        P.layer(g => {
          g.save();
          g.translate(front / 2, 0.81);
          g.scale(0.01, -0.01);
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = 'bold 62px Georgia, serif';
          g.fillText('AUDIENCE', 0, 0);
          g.restore();
        }, C.path);
      }, stripes, stripes, stripes, stripes, stripes],
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -3.38, 0.16, 6.76, 1.63, 0.14), rose);
        for (const x of [-2.32, 0, 2.32]) {
          P.layer(g => D.rect(g, x - 0.70, 0.40, 1.40, 1.12, 0.16), C.wall);
          P.layer(g => g.fillRect(x - 0.50, 0.94, 1, 0.19), binding);
        }
      },
    },
  });
  booth.name = 'Social Outcomes ticket booth';
  booth.position.x = 4.45;
  seat.pivot.add(booth);

  const outline = [[-0.28, -0.18], [0.28, -0.18], [0.42, -0.04], [0.42, 0.67],
    [0.30, 0.77], [0.42, 0.88], [0.42, 1.89], [0.29, 2.04], [-0.29, 2.04],
    [-0.42, 1.89], [-0.42, 0.88], [-0.30, 0.77], [-0.42, 0.67], [-0.42, -0.04]];
  const readers = [
    { visits: 3, ink: rose, mark: g => D.ell(g, 0, 1.49, 0.22, 0.22) },
    { visits: 2, ink: guilds.tools.color, mark: g => D.poly(g, [[0, 1.79], [0.26, 1.49], [0, 1.19], [-0.26, 1.49]]) },
    { visits: 1, ink: C.gold, mark: g => D.poly(g, [[0, 1.79], [0.27, 1.24], [-0.27, 1.24]]) },
  ];
  const rack = new H.THREE.Group();
  rack.position.set(0, 0.055, 0.22);
  booth.userData.top.add(rack);
  const tickets = [];
  for (const [i, reader] of readers.entries()) {
    const x = (i - 1) * 2.32;
    const foot = makeCard([[-0.43, 0], [0.43, 0], [0.33, 0.48], [0, 0.64], [-0.33, 0.48]], {
      ...stock, seed: 4520 + i, paint(P) {
        P.fill(C.gold);
        P.layer(g => D.ell(g, 0, 0.28, 0.19, 0.19), binding);
      },
    });
    foot.position.x = x;
    rack.add(foot);
    for (let j = 0; j < reader.visits; j++) {
      const ticket = makeCard(outline, {
        ...stock, seed: 4530 + i, folds: [], paint(P) {
          P.fill(C.path);
          P.layer(g => D.rect(g, -0.35, 0.89, 0.70, 1.07, 0.12), reader.ink);
          P.layer(reader.mark, C.path);
          P.layer(g => {
            for (const dx of [-0.22, -0.04, 0.14]) g.fillRect(dx, 0.73, 0.09, 0.07);
            g.fillRect(-0.23, 0.42, 0.46, 0.10);
          }, binding);
          P.layer(g => D.ell(g, 0, 0, 0.13, 0.13), C.gold);
        },
      });
      ticket.position.set(0, 0.28, 0.06 + j * 0.058);
      foot.add(ticket);
      tickets.push({ ticket, angle: (j - (reader.visits - 1) / 2) * 0.52 });
    }
  }

  let spread = 1, target = 1;
  function fan() {
    for (const { ticket, angle } of tickets) ticket.rotation.z = angle * spread;
  }
  function follow(p) {
    booth.userData.follow(p);
    rack.rotation.x = -Math.PI / 2 + 1.42 * H.THREE.MathUtils.smoothstep(p, 0.48, 0.98);
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  fan();
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) {
        spread = target;
        fan();
        H.renderer.shadowMap.needsUpdate = true;
      }
      return target ? 'Six views. Each ticket counts one visit.' : 'Reach is three. Each stack belongs to one reader.';
    },
    step(dt) {
      if (target === spread) return;
      spread = H.THREE.MathUtils.damp(spread, target, 10, dt);
      if (Math.abs(target - spread) < 0.002) spread = target;
      fan();
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
