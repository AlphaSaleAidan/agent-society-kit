import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const marks = [...'0123456789', '–', '+'];
const pitch = 2 * Math.PI / marks.length;
const axles = [-0.49, 0.49];

function stamp(g, text, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 0);
  g.restore();
}

export function addPlanCounter(H, C, blue, seat) {
  const desk = seat.pivot.getObjectByName('MD Writer’s clipboard desk');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.032, edgeWidth: 0.023, pxPerUnit: 112, folds: [] };
  const binding = mix(blue, C.ink, 0.56);
  const teeth = Array.from({ length: 96 }, (_, i) => {
    const radius = i % 4 < 2 ? 0.94 : 0.90;
    return [radius * Math.cos(i * Math.PI / 48), radius * Math.sin(i * Math.PI / 48)];
  });
  const master = makeCard(teeth, { ...stock, seed: 7610, paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g, 0, 0, 0.87, 0.87), binding);
    P.layer(g => D.ell(g, 0, 0, 0.82, 0.82), C.path);
    P.layer(g => marks.forEach((mark, i) => {
      g.save();
      g.rotate(-i * pitch);
      stamp(g, mark, 0, 0.66, 40);
      g.restore();
    }), C.ink);
  } });

  const register = new H.THREE.Group();
  register.name = 'Writer’s two-wheel plan counter';
  register.position.set(3.23, 0, 0.12);
  desk.add(register);
  const wheels = [master, master.clone()];
  wheels.forEach((wheel, i) => {
    wheel.name = i === 0 ? 'Planned tens' : 'Planned ones';
    wheel.position.set(axles[i], 1.44, i * 0.04);
    register.add(wheel);
  });

  // The left tongue laps the desk leg. Both dials turn behind punched windows in one face.
  const holes = axles.map(x => [[x-0.19,1.89],[x+0.19,1.89],[x+0.22,2.30],[x-0.22,2.30]]);
  const cover = makeCard([[-2.04,0.63],[-1.24,0.63],[-1.08,0.20],[1.09,0.20],[1.30,0.43],
    [1.30,1.92],[1.13,2.26],[0.81,2.43],[-0.81,2.43],[-1.16,2.24],[-1.32,1.91],
    [-1.32,1.38],[-2.04,1.38],[-2.16,1.24],[-2.16,0.77]], {
    ...stock, holes, seed: 7611, paint(P) {
      P.fill(blue);
      P.layer(g => D.rect(g,-1.13,1.76,2.26,0.60,0.13), C.gold);
      P.layer(g => D.rect(g,-0.99,1.83,1.98,0.49,0.08), binding);
      P.layer(g => D.rect(g,-1.14,0.37,2.28,0.64,0.10), C.plaza);
      P.layer(g => stamp(g,'Planned',0,0.68,48), binding);
      for (const x of axles) {
        P.layer(g => D.poly(g,[[x-0.22,1.38],[x,1.08],[x+0.22,1.38],[x+0.13,1.66],[x-0.13,1.66]]), C.gold);
        P.layer(g => D.ell(g,x,1.44,0.077,0.077), binding);
      }
      P.layer(g => D.ell(g,-1.77,1.00,0.16,0.16), C.gold);
    },
  });
  cover.position.z = 0.082;
  register.add(cover);

  let count = null;
  const targets = wheels.map(wheel => (wheel.rotation.z = -2 * pitch));
  return {
    show(board, reduced) {
      const live = board?.source === 'live' && Array.isArray(board.events);
      const planned = new Set();
      if (live) for (const e of board.events) {
        if (e?.type !== 'order.state' || !e.order || !e.to) continue;
        if (e.to === 'planned') planned.add(e.order);
        else planned.delete(e.order);
      }
      const next = live ? planned.size : null;
      if (next === count) return;
      const digits = next === null ? [10, 10] : next > 99 ? [11, 11] : [Math.floor(next / 10), next % 10];
      wheels.forEach((wheel, i) => {
        const delta = digits[i] * pitch - wheel.rotation.z;
        targets[i] = wheel.rotation.z + Math.atan2(Math.sin(delta), Math.cos(delta));
        if (reduced || next === null || count === null) wheel.rotation.z = targets[i];
      });
      count = next;
    },
    step(dt) {
      wheels.forEach((wheel, i) => {
        const delta = targets[i] - wheel.rotation.z;
        if (delta) wheel.rotation.z = Math.abs(delta) < 0.001 ? targets[i] : H.THREE.MathUtils.damp(wheel.rotation.z, targets[i], 14, dt);
      });
    },
    reading() {
      if (count === null) return 'The plan counter is waiting for the job board.';
      return count + (count === 1 ? ' order is' : ' orders are') + ' planned on the recent board.';
    },
  };
}
