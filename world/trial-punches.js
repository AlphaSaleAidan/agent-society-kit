import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function letter(g, word, x, y, height) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + height + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 0, 0);
  g.restore();
}

export function addTrialPunches(H, C, red, seat, archive) {
  const record = seat.pivot.getObjectByName('Route trial record');
  const cover = seat.pivot.getObjectByName('Archive cover');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.025, pxPerUnit: 96 };
  const binding = mix(red, C.ink, 0.72);
  const tests = ['Read', 'Route', 'Log'];
  const columns = [-0.32, 0.66, 1.64];
  const tickets = [
    { name: 'Current', y: 1.40, pass: [true, true, true] },
    { name: 'Branch', y: 0.52, pass: [true, false, true] },
  ];
  const carrier = makeCard([[-2.12,0],[2.12,0],[2.12,0.36],[2.24,0.48],[2.24,2.47],
    [2.03,2.68],[-2.03,2.68],[-2.24,2.47],[-2.24,0.48],[-2.12,0.36]], {
    ...stock, seed: 19700, paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g,-2.10,0.37,4.20,2.19,0.13), C.gold);
      P.layer(g => D.rect(g,-2.02,0.46,4.04,2.02,0.08), binding);
      P.layer(g => {
        letter(g,'TRIAL',-1.34,2.29,27);
        tests.forEach((name, i) => letter(g,name,columns[i],2.29,26));
      }, C.path);
      for (const { pass, y } of tickets) {
        columns.forEach((x, i) => {
          if (!pass[i]) return;
          P.layer(g => D.ell(g,x,y+0.37,0.26,0.26), C.greenB);
          P.layer(g => D.poly(g,[[x-0.16,y+0.39],[x-0.10,y+0.46],[x-0.02,y+0.37],
            [x+0.13,y+0.52],[x+0.19,y+0.45],[x-0.02,y+0.23]]), C.path);
        });
      }
    },
  });
  carrier.name = 'Frozen trial punch file';
  carrier.position.set(0,3.00,-0.085);
  record.add(carrier);

  for (const [index, { name, y, pass }] of tickets.entries()) {
    const punches = columns.filter((_, i) => pass[i]).map(x =>
      Array.from({ length: 24 }, (_, j) => {
        const a = j * Math.PI / 12;
        return [x + 0.248 * Math.cos(a), 0.37 + 0.248 * Math.sin(a)];
      }));
    const ticket = makeCard([[-2.08,0],[1.98,0],[2.08,0.10],[2.08,0.22],[1.95,0.37],
      [2.08,0.52],[2.08,0.64],[1.98,0.74],[-2.08,0.74],[-2.08,0.50],[-1.99,0.37],[-2.08,0.24]], {
      ...stock, seed: 19701 + index, holes: punches, folds: [], contact: null, paint(P) {
        P.fill(C.wall);
        P.layer(g => D.rect(g,-1.94,0.09,1.24,0.56,0.10), binding);
        P.layer(g => letter(g,name,-1.32,0.37,31), C.path);
        columns.forEach((x, i) => {
          if (pass[i]) {
            P.layer(g => D.ell(g,x,0.37,0.305,0.305), C.gold);
          } else {
            P.layer(g => D.poly(g,[[x-0.30,0.37],[x,0.68],[x+0.30,0.37],[x,0.06]]), red);
            P.layer(g => letter(g,'×',x,0.37,43), C.path);
          }
        });
      },
    });
    ticket.name = name + ' trial ticket';
    ticket.position.set(0,y,0.055);
    carrier.add(ticket);
  }

  let open = false;
  function pose() {
    const lift = H.THREE.MathUtils.smoothstep(cover.rotation.x, 0.12, 1.52)
      * H.THREE.MathUtils.smoothstep(seat.p, 0.78, 1);
    carrier.rotation.x = -Math.PI * (1 - lift);
  }
  const figure = seat.pivot.children[0], fold = figure.userData.follow;
  figure.userData.follow = p => { fold(p); pose(); };
  pose();
  return {
    flip(reduced) {
      open = !open;
      const reading = archive.flip(reduced);
      pose();
      return open ? 'Sample trials · Current earns three punches. The branch earns Read and Log. Route stays unpunched, so the current harness stays in use.' : reading;
    },
    step(dt) {
      const before = cover.rotation.x;
      archive.step(dt);
      if (before !== cover.rotation.x) pose();
    },
    reset() {
      if (open) archive.flip(true);
      else archive.step(1);
      open = false;
      pose();
    },
  };
}
