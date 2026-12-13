import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, width, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0, width * 100);
    g.restore();
  }, ink);
}

export function addForwardingTickets(H, C, guilds, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.048, edgeWidth: 0.030, pxPerUnit: 82 };
  const binding = mix(guilds.sheriff.color, C.ink, 0.36);
  const height = 4.55;
  const easel = makeCard([[-2.16,0],[-1.72,0],[-1.60,0.26],[1.60,0.26],[1.72,0],[2.16,0],
    [2.16,3.86],[1.85,4.16],[0.89,4.16],[0.59,height],[-0.59,height],[-0.89,4.16],
    [-1.85,4.16],[-2.16,3.86]], {
    ...stock, seed: 15710, paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g, -2.01, 0.33, 4.02, 2.93, 0.12), C.gold);
      P.layer(g => D.rect(g, -1.92, 0.43, 3.84, 2.74, 0.10), C.timber);
      P.layer(g => D.poly(g, [[-0.41,4.19],[0,4.46],[0.41,4.19],[0,4.02]]), C.gold);
      lettering(P, 'Find an order', 0, 3.67, 49, 3.73, C.path);
    },
  });
  easel.name = 'Forwarding ticket stand';
  easel.position.set(-2.9, 0.03, 0.85);
  seat.pivot.add(easel);

  const foot = makeCard([[-0.55,0],[0.55,0],[1.33,-4.55],[0.83,-4.55],[0.54,-3.92],
    [-0.54,-3.92],[-0.83,-4.55],[-1.33,-4.55]], {
    ...stock, folds: ['top'], seed: 15711, back: 'mirror', paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[-0.38,-0.23],[0.38,-0.23],[0.70,-3.69],[-0.70,-3.69]]), C.gold);
      P.layer(g => D.ell(g, 0, -0.53, 0.17, 0.17), binding);
    },
  });
  foot.position.set(0, height, -stock.thickness);
  easel.add(foot);

  const tickets = new Map();
  const rows = [
    ['new', 'New order', C.gold], ['waiting-owner', 'For the owner', guilds.grader.color],
    ['waiting-3p', 'Outside reply', guilds.ops.color],
  ];
  for (const [i, [state, title, ink]] of rows.entries()) {
    const ticket = makeCard([[-1.89,-0.38],[1.55,-0.38],[1.91,0],[1.55,0.38],[-1.89,0.38],
      [-1.89,0.15],[-1.76,0],[-1.89,-0.15]], {
      ...stock, seed: 15712 + i, folds: [], paint(P) {
        P.fill(C.path);
        P.layer(g => D.rect(g, -1.62, -0.31, 0.63, 0.62, 0.09), ink);
        P.layer(g => {
          if (state === 'new') {
            D.poly(g, [[-1.47,-0.22],[-1.15,-0.22],[-1.15,0.10],[-1.27,0.22],[-1.47,0.22]]);
          } else if (state === 'waiting-owner') {
            D.rect(g,-1.55,-0.16,0.48,0.32,0.03);
          } else {
            D.poly(g,[[-1.52,0.22],[-1.10,0.22],[-1.26,0],[-1.10,-0.22],[-1.52,-0.22],[-1.36,0]]);
          }
        }, state === 'new' ? C.ink : C.path);
        if (state === 'waiting-owner') P.layer(g => D.poly(g,[[-1.53,0.13],[-1.09,0.13],[-1.31,-0.04]]), ink);
        P.layer(g => D.poly(g, [[1.49,-0.19],[1.69,0],[1.49,0.19]]), ink);
        lettering(P, title, 0.21, 0, 39, 2.25, binding);
      },
    });
    ticket.name = title;
    ticket.position.set(0, 2.70 - 0.91 * i, 0.066);
    easel.add(ticket);
    tickets.set(ticket, state);
  }

  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => {
    follow(p);
    const tilt = 0.30 * H.THREE.MathUtils.smoothstep(p, 0.46, 1);
    easel.rotation.x = -tilt;
    foot.rotation.x = 2 * tilt;
  };
  figure.userData.follow(seat.p);
  return tickets;
}
