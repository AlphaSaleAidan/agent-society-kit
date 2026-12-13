import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { prismFold } from 'papercraft/lib/paperkit-3d.js';

function letter(P, text, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

export function addEventDrum(H, C, green, seat) {
  const ink = mix(green, C.ink, 0.7);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.044, edgeWidth: 0.029, pxPerUnit: 72 };
  const routes = [
    ['Scope changes', 'Re-plan', 'The brief changes. The MD Writer revises the plan and tests, and keeps the finished work.'],
    ['Client feedback', 'Fix tasks', 'The client sends a note. Each requested fix gets a small task quoting their words.'],
    ['Vendor delay', 'Park + chase', 'A vendor owes a reply. Park that task and chase it on a timer while the others carry on.'],
  ];
  const pencil = g => D.poly(g, [[-0.39,-0.37],[-0.29,-0.04],[0.24,0.46],[0.44,0.24],[-0.09,-0.28]]);
  const note = g => D.poly(g, [[-0.44,0.36],[0.44,0.36],[0.44,-0.17],[-0.07,-0.17],[-0.31,-0.40],[-0.31,-0.17],[-0.44,-0.17]]);
  const glass = g => {
    D.poly(g, [[-0.38,0.39],[0.38,0.39],[0.07,0],[0.38,-0.39],[-0.38,-0.39],[-0.07,0]]);
  };
  const marks = [pencil, note, glass];
  function badge(P, i, x, y) {
    P.layer(g => D.ell(g,x,y,0.61,0.61), ink);
    P.layer(g => { g.save(); g.translate(x,y); marks[i](g); g.restore(); }, C.gold);
  }

  const plinth = prismFold([[0,0],[3.8,0],[4.5,-0.7],[4.5,-4.4],[3.8,-5.1],[0,-5.1],[-0.7,-4.4],[-0.7,-0.7]], {
    ...stock, print: stock, seed: 8420, h: 0.94,
    paints: {
      wall(P) {
        const w = P.box.w;
        P.fill(ink);
        P.layer(g => D.rect(g,0.06,0.09,w-0.12,0.76,0.07), green);
        if (Math.abs(w - 3.8) < 0.01) letter(P,'Turn the drum',w/2,0.47,40,C.path);
        else P.layer(g => D.ell(g,w/2,0.46,0.12,0.12), C.gold);
      },
      roof(P) {
        P.fill(C.stone);
        P.layer(g => D.ell(g,0,2.55,2.40,2.40), ink);
        P.layer(g => D.ell(g,0,2.55,2.23,2.23), green);
        P.layer(g => D.poly(g,[[-0.20,0.10],[0.20,0.10],[0,0.45]]), C.gold);
      },
    },
  });
  plinth.name = 'Mid-job event drum';
  plinth.position.x = 3.20;
  seat.group.rotation.y = 0;
  seat.pivot.add(plinth);

  const side = 4, depth = Math.sqrt(3) * side / 2;
  const drum = prismFold([[0,0],[side,0],[side/2,-depth]], {
    ...stock, print: stock, seed: 8500, h: 2.72, roof: 'pyramid', roofH: 1.25,
    paints: {
      wall: routes.map(([cause, destination], i) => P => {
        P.fill(green);
        P.layer(g => D.rect(g,0.13,0.12,3.74,2.47,0.16), ink);
        P.layer(g => D.rect(g,0.26,0.26,3.48,2.19,0.10), C.wall);
        P.layer(g => D.poly(g,[[0.43,0.44],[3.14,0.44],[3.60,0.88],[3.14,1.32],[0.43,1.32]]), ink);
        letter(P,cause,2,1.93,43,ink);
        letter(P,destination,1.89,0.88,45,C.path);
      }),
      roof: routes.map((_, i) => P => {
        P.fill(ink);
        P.layer(g => D.poly(g,[[0.18,0.07],[3.82,0.07],[2,1.61]]), green);
        badge(P,i,2,0.67);
      }),
    },
  });
  const lid = plinth.userData.top;
  const spindle = new H.THREE.Group();
  spindle.name = 'Three-way routing drum';
  lid.add(spindle);
  spindle.add(drum);
  drum.position.z = depth / 3;
  const tick = Math.PI * 2 / routes.length;
  let index = 0, angle = 0, start = 0, elapsed = 1;
  seat.pivot.children[0].userData.follow = p => {
    plinth.userData.follow(p);
    // The front crease lies on the lid even when both paper tubes fold shut.
    drum.rotation.x = -(lid.rotation.x + lid.parent.rotation.x);
    drum.userData.follow(p);
  };
  seat.pivot.children[0].userData.follow(seat.p);

  return {
    flip(reduced) {
      index = (index + 1) % routes.length;
      start = spindle.rotation.y;
      angle -= tick;
      elapsed = reduced ? 1 : 0;
      if (reduced) spindle.rotation.y = angle;
      H.renderer.shadowMap.needsUpdate = true;
      return routes[index][2];
    },
    step(dt) {
      if (elapsed === 1) return;
      elapsed = Math.min(1, elapsed + dt / 0.58);
      const t = elapsed - 1;
      const ease = 1 + t*t*(2.2*t + 1.2);
      spindle.rotation.y = start + (angle - start) * ease;
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
