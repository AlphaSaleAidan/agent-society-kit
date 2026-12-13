import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

const orders = [
  { brief: 'Seed shop', guild: 'website', address: 'Website', message: 'The Website Guild builds the seed shop.' },
  { brief: 'Pack orders', guild: 'tools', address: 'Tools', message: 'The Tools Guild automates the packing slips.' },
  { brief: 'Invite guests', guild: 'social', address: 'Social', message: 'The Social Guild drafts the seed-swap invitation.' },
];

function type(P, text, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

function postage(P, guild, color, C) {
  P.layer(g => D.rect(g, -0.62, 0.89, 1.24, 0.96, 0.09), color);
  P.layer(g => {
    if (guild === 'website') {
      g.fillRect(-0.39, 1.02, 0.78, 0.10);
      for (const x of [-0.37, 0.26]) g.fillRect(x, 1.12, 0.11, 0.34);
      D.poly(g, [[-0.46,1.43],[-0.31,1.69],[0.31,1.69],[0.46,1.43]]);
    } else if (guild === 'tools') {
      D.poly(g, [[-0.45,1.47],[0,1.7],[0.45,1.47],[0,1.24]]);
      D.poly(g, [[-0.45,1.38],[-0.05,1.17],[-0.05,0.99],[-0.45,1.19]]);
      D.poly(g, [[0.45,1.38],[0.05,1.17],[0.05,0.99],[0.45,1.19]]);
    } else {
      D.poly(g, [[-0.44,1.58],[0.44,1.58],[0,1.28]]);
      D.poly(g, [[-0.44,1.49],[0,1.19],[0.44,1.49],[0.44,1.06],[-0.44,1.06]]);
    }
  }, C.path);
}

export function addGuildSortingDesk(H, C, guilds, seat) {
  const stock = { paper: H.paper, thickness: 0.05, edgeWidth: 0.032, pxPerUnit: 80 };
  const brass = guilds.leader.color, dark = mix(brass, C.ink, 0.72);
  const desk = platform({ ...stock, print: stock, seed: 7610, w: 6.65, d: 2.85, h: 1.22,
    facePts: [[-3.325,0],[-2.82,0],[-2.62,0.29],[2.62,0.29],[2.82,0],[3.325,0],[3.325,1.22],[-3.325,1.22]],
    paints: {
      face(P) {
        P.fill(dark);
        P.layer(g => D.rect(g,-2.64,0.33,5.28,0.79,0.14), C.plaza);
        type(P, 'Guild sorting desk', 0.87, 40, dark);
        type(P, 'Open a letter', 0.52, 24, C.timber);
      },
      deck(P) {
        P.fill(brass);
        for (const [i, order] of orders.entries()) {
          const x = (i-1)*2.10;
          P.layer(g => D.rect(g,x-0.99,0.18,1.98,2.40,0.14), dark);
          P.layer(g => D.rect(g,x-0.84,0.32,1.68,2.10,0.10), guilds[order.guild].color);
        }
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-2.9,-0.86,5.8,0.24), brass);
      },
    } });
  desk.name = 'Guild sorting desk';
  desk.position.x = 4.15;
  seat.pivot.add(desk);

  const letters = orders.map((order, i) => {
    const color = guilds[order.guild].color;
    const ticket = makeCard([[-1,0],[1,0],[1,2.18],[0.78,2.41],[-0.78,2.41],[-1,2.18]], {
      ...stock, seed: 7620 + 2*i, paint(P) {
        P.fill(dark);
        P.layer(g => D.rect(g,-0.91,0.12,1.82,1.85,0.12), C.wall);
        P.layer(g => D.rect(g,-0.86,0.80,1.72,0.56,0.09), color);
        type(P, 'Deliver to', 1.64, 27, dark);
        type(P, order.address, 1.07, 39, C.path);
        type(P, 'Guild', 0.48, 37, dark);
        type(P, order.brief, 2.21, 27, C.path);
      },
    });
    ticket.name = order.address + ' Guild address';
    ticket.position.set((i-1)*2.10, 0.04, -2.28);
    desk.userData.deck.add(ticket);
    const flap = makeCard([[-0.96,0],[0.96,0],[0.96,1.94],[0.80,2.06],[-0.80,2.06],[-0.96,1.94]], {
      ...stock, seed: 7621 + 2*i, paint(P) {
        P.fill(C.wall);
        P.layer(g => D.poly(g,[[-0.96,1.99],[0,0.98],[0.96,1.99]]), C.plaza);
        postage(P, order.guild, color, C);
        P.layer(g => D.ell(g, 0, 0.55, 0.24, 0.23), brass);
        P.layer(g => D.poly(g, [[-0.12,0.54],[0,0.68],[0.12,0.54],[0,0.43]]), dark);
      }, back(P) {
        P.fill(C.path);
        P.layer(g => D.poly(g,[[-0.39,0.92],[0,0.37],[0.39,0.92],[0.16,0.92],[0.16,1.55],[-0.16,1.55],[-0.16,0.92]]), color);
      },
    });
    flap.name = order.brief + ' letter';
    flap.position.set(0, 0.035, 0.069);
    ticket.add(flap);
    return { ticket, flap, order, progress: 0, target: 0 };
  });

  function pose(p) {
    desk.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p, 0.15, 0.94);
    for (const letter of letters) {
      letter.ticket.rotation.x = Math.PI/2 - rise * (Math.PI/2 + 0.30);
      letter.flap.rotation.x = rise * 1.77 * H.THREE.MathUtils.smoothstep(letter.progress, 0, 1);
    }
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    select(mesh, reduced) {
      const letter = letters.find(l => mesh === l.ticket || mesh === l.flap);
      if (!letter) return 'Lift a sample letter to see which guild takes the job.';
      letter.target = 1 - letter.target;
      if (reduced) {
        letter.progress = letter.target;
        pose(seat.p);
        H.renderer.shadowMap.needsUpdate = true;
      }
      return letter.target ? letter.order.message : 'The ' + letter.order.brief.toLowerCase() + ' letter is closed.';
    },
    step(dt) {
      if (letters.every(l => l.progress === l.target)) return;
      for (const l of letters) l.progress += Math.sign(l.target-l.progress) * Math.min(dt/0.46, Math.abs(l.target-l.progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
