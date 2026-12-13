import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const marks = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10+', '–'];
const pitch = 2 * Math.PI / marks.length;

function stamp(g, word, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.fillText(word, 0, 0);
  g.restore();
}

export function addPlanWheel(H, C, blue, seat) {
  const desk = seat.pivot.getObjectByName('MD Writer’s clipboard desk');
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.036,
    edgeWidth: 0.024, pxPerUnit: 92, folds: [] };
  const binding = mix(blue, C.ink, 0.53);
  // The long left ear fastens to the desk leg, clear of the hanging test slip.
  const register = new H.THREE.Group();
  register.position.x = 3.46;
  register.scale.setScalar(0.80);
  desk.add(register);
  const axle = [1.06, 1.19];
  const teeth = Array.from({ length: 96 }, (_, i) => {
    const angle = i * Math.PI / 48;
    const radius = i % 4 < 2 ? 1.12 : 1.07;
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  });
  const wheel = makeCard(teeth, { ...stock, seed: 7610, paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g, 0, 0, 1.015, 1.015), binding);
    P.layer(g => D.ell(g, 0, 0, 0.98, 0.98), C.path);
    P.layer(g => {
      marks.forEach((mark, i) => {
        g.save();
        g.rotate(-i * pitch);
        stamp(g, mark, 0, 0.77, mark === '10+' ? 27 : 41);
        g.restore();
      });
    }, C.ink);
  } });
  wheel.name = 'Planned order wheel';
  wheel.position.set(...axle, 0.09);
  register.add(wheel);

  const aperture = [[0.855, 1.73], [1.265, 1.73], [1.32, 2.17], [0.80, 2.17]];
  const cover = makeCard([[-2.14, 0.72], [-1.96, 0.55], [0.12, 0.55], [0.44, 0.20],
    [1.56, 0.20], [1.96, 0.51], [2.02, 1.66], [1.82, 2.08], [1.46, 2.32],
    [0.70, 2.32], [0.30, 2.10], [-0.12, 1.70], [-1.96, 1.70], [-2.14, 1.52]], {
    ...stock, seed: 7611, holes: [aperture], paint(P) {
      P.fill(blue);
      P.layer(g => D.rect(g, -2.03, 0.67, 2.20, 0.91, 0.11), C.gold);
      P.layer(g => D.rect(g, -1.96, 0.74, 2.06, 0.77, 0.07), C.path);
      P.layer(g => stamp(g, 'Planned', -0.93, 1.10, 47), binding);
      P.layer(g => D.poly(g, [[0.71, 1.62], [1.41, 1.62], [1.47, 2.25], [0.65, 2.25]]), C.gold);
      // A pen nib points up at the reading. Its breather hole is the axle pin.
      P.layer(g => D.poly(g, [[0.80, 0.54], [1.32, 0.54], [1.41, 0.91],
        [1.06, 1.53], [0.71, 0.91]]), binding);
      P.layer(g => D.poly(g, [[0.84, 0.82], [1.27, 0.82], [1.06, 1.43]]), C.gold);
      P.layer(g => D.ell(g, ...axle, 0.075, 0.075), C.ink);
    },
  });
  cover.name = 'Plan tally window';
  cover.position.z = 0.14;
  register.add(cover);

  let count = null, target = -pitch;
  wheel.rotation.z = target;
  return {
    show(board, reduced) {
      const planned = new Set();
      const live = board?.source === 'live' && Array.isArray(board.events);
      if (live) for (const e of board.events) {
        if (e?.type !== 'order.state' || !e.order || !e.to) continue;
        if (e.to === 'planned') planned.add(e.order);
        else planned.delete(e.order);
      }
      const next = live ? planned.size : null;
      if (next === count) return;
      const angle = (next === null ? -1 : Math.min(10, next)) * pitch - wheel.rotation.z;
      target = wheel.rotation.z + Math.atan2(Math.sin(angle), Math.cos(angle));
      if (reduced || next === null || count === null) wheel.rotation.z = target;
      count = next;
    },
    step(dt) {
      if (wheel.rotation.z === target) return;
      wheel.rotation.z = H.THREE.MathUtils.damp(wheel.rotation.z, target, 14, dt);
      if (Math.abs(target - wheel.rotation.z) < 0.001) wheel.rotation.z = target;
    },
    reading() {
      if (count === null) return 'The plan wheel is waiting for the job board.';
      return count + (count === 1 ? ' order is' : ' orders are') + ' planned on the recent board.';
    },
  };
}
