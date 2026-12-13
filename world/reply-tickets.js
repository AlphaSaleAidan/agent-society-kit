import { draw2 as D } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function stamp(P, word, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(word, 0, 0);
    g.restore();
  }, ink);
}

export function addReplyTickets(H, C, wax, seat) {
  const booth = seat.pivot.getObjectByName('Herald’s dispatch window');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.032, edgeWidth: 0.024, pxPerUnit: 88 };
  const rack = makeCard([[-1.6, 0], [1.6, 0], [1.6, 0.92], [1.43, 1.09],
    [-1.43, 1.09], [-1.6, 0.92]], {
    ...stock, seed: 5030, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g, -1.51, 0.08, 1.42, 0.93, 0.08), C.wall);
      P.layer(g => g.fillRect(-1.51, 0.71, 1.42, 0.25), wax);
      stamp(P, 'RECENT', -0.8, 0.82, 20, C.path);
      stamp(P, 'Orders', -0.8, 0.43, 36, C.ink);
      P.layer(g => g.fillRect(0, 0.08, 1.49, 0.91), C.ink);
    },
  });
  rack.name = 'Recent order tickets';
  rack.position.set(0, 1.09, 0.11);
  booth.add(rack);

  const outline = [[-0.32, 0], [0.32, 0], [0.32, 0.78], [0.22, 0.88],
    [-0.22, 0.88], [-0.32, 0.78]];
  const dies = new Map();
  for (const mark of '0123456789–') {
    dies.set(mark, makeCard(outline, {
      ...stock, seed: 5031, paint(P) {
        P.fill(C.path);
        P.layer(g => g.fillRect(-0.32, 0, 0.64, 0.1), C.gold);
        P.layer(g => D.ell(g, 0, 0.79, 0.034, 0.034), C.timber);
        stamp(P, mark, 0, 0.42, 74, C.ink);
      },
      back(P) {
        P.fill(C.wall);
        P.layer(g => g.fillRect(-0.22, 0.72, 0.44, 0.065), wax);
      },
    }).material);
  }

  const slots = [];
  let reading, elapsed = 0, duration = 0;
  function pose(p) {
    for (const slot of slots) {
      if (!slot.old.visible) continue;
      const t = H.THREE.MathUtils.smoothstep(elapsed - slot.delay, 0, 0.34);
      slot.old.rotation.x = t * Math.PI / 2 * H.THREE.MathUtils.smoothstep(p, 0.5, 1);
    }
  }
  const figure = seat.pivot.children[0], followWindow = figure.userData.follow;
  figure.userData.follow = p => { followWindow(p); pose(p); };

  function show(count, reduced) {
    if (count === reading) return;
    const marks = count == null ? '––' : String(count).padStart(2, '0');
    const turn = !reduced && reading != null && count != null &&
      marks.length === String(reading).padStart(2, '0').length;
    elapsed = duration = 0;
    for (let i = 0; i < marks.length; i++) {
      if (!slots[i]) {
        const page = makeCard(outline, { ...stock, materials: dies.get('–') });
        const old = page.clone();
        rack.add(page, old);
        slots.push({ page, old, delay: i * 0.05 });
      }
      const { page, old } = slots[i];
      const x = 0.74 + ((i + 0.5) / marks.length - 0.5) * 1.42;
      page.position.set(x, 0.09, 0.043);
      old.position.set(x, 0.09, 0.083);
      page.scale.x = old.scale.x = 2 / marks.length;
      old.material = page.material;
      page.material = dies.get(marks[i]);
      page.visible = true;
      old.visible = turn && old.material !== page.material;
      if (old.visible) duration = slots[i].delay + 0.34;
    }
    for (const slot of slots.slice(marks.length)) slot.old.visible = slot.page.visible = false;
    reading = count;
    pose(seat.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  show(null, true);
  return {
    show,
    step(dt) {
      if (elapsed >= duration) return;
      elapsed = Math.min(duration, elapsed + dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
