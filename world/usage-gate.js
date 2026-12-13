import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

const dialAngle = percent => (165 - (percent - 80) * 7.5) * Math.PI / 180;
const arc = (r, a) => [r * Math.cos(a), 0.49 + r * Math.sin(a)];
const crown = r => Array.from({ length: 19 }, (_, i) => arc(r, i * Math.PI / 18));

export function addUsageGate(H, C, green, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 72 };
  const binding = mix(green, C.ink, 0.60);
  const arch = x => [[x,0.36],[x+1.86,0.36],[x+1.86,1.39],[x+1.56,1.65],[x+0.30,1.65],[x,1.39]];
  function siding(P) {
    P.fill(green);
    P.layer(g => {
      for (const y of [0.08, 1.81]) g.fillRect(0, y, P.box.w, 0.21);
    }, binding);
    P.layer(g => {
      for (const x of [0.14, P.box.w - 0.14]) D.ell(g, x, 0.20, 0.065, 0.065);
    }, C.gold);
  }
  const ports = [arch(0.46), arch(2.88)];
  const booth = prismFold([[0,0],[5.2,0],[5.2,-2.55],[0,-2.55]], {
    ...stock, print: stock, h: 2.32, holes: { 0: ports, 2: ports },
    paints: { wall: [P => {
      siding(P);
      for (const [i, name] of ['New jobs', 'Running'].entries()) {
        const x = 1.39 + i * 2.42;
        P.layer(g => D.rect(g, x - 1.10, 1.73, 2.20, 0.51, 0.09), C.plaza);
        lettering(P, name, x, 1.85, 38, binding);
      }
    }, siding, siding, siding], roof(P) {
      P.fill(binding);
      P.layer(g => D.rect(g, -2.48, 0.12, 4.96, 2.31, 0.15), green);
      for (const x of [-2.28, 2.06]) {
        P.layer(g => g.fillRect(x, 0.23, 0.22, 2.08), C.gold);
      }
    } },
  });
  booth.name = 'Pause Queue gatehouse';
  booth.position.x = 3.55;
  seat.group.rotation.y = -0.11;
  seat.pivot.add(booth);

  const gauge = makeCard([[-1.78,0],[1.78,0],...crown(1.78)], {
    ...stock, seed: 3640, paint(P) {
      P.fill(binding);
      P.layer(g => D.poly(g, crown(1.64)), C.plaza);
      for (let n = 80; n < 100; n += 2) {
        const a = dialAngle(n) - 0.012, b = dialAngle(n + 2) + 0.012;
        P.layer(g => D.poly(g, [arc(1.51,a),arc(1.51,b),arc(1.23,b),arc(1.23,a)]), n < 90 ? green : red);
      }
      lettering(P, '90%', 0, 1.35, 38, binding);
      lettering(P, 'Tap to try', 0, 0.10, 33, C.path);
    },
  });
  gauge.position.z = -0.12;
  booth.userData.top.add(gauge);
  const needle = makeCard([[-0.16,-0.10],[0.06,-0.12],[1.44,0],[0.06,0.12],[-0.16,0.10]], {
    ...stock, seed: 3641, folds: [], paint(P) {
      P.fill(C.ink);
      P.layer(g => D.ell(g, 0, 0, 0.10, 0.10), C.gold);
    },
  });
  needle.position.set(0, 0.49, 0.072);
  gauge.add(needle);

  const arm = makeCard([[-0.21,-0.21],[1.98,-0.21],[2.12,-0.08],[2.12,0.08],[1.98,0.21],[-0.21,0.21]], {
    ...stock, seed: 3642, folds: [], paint(P) {
      P.fill(C.path);
      P.layer(g => {
        for (const x of [0.27,0.79,1.31]) D.poly(g, [[x,-0.21],[x+0.28,-0.21],[x+0.49,0.21],[x+0.21,0.21]]);
      }, red);
      P.layer(g => D.ell(g, 0, 0, 0.15, 0.15), binding);
      P.layer(g => D.ell(g, 0, 0, 0.075, 0.075), C.gold);
    },
  });
  arm.position.set(-2.29, 0.89, 0.082);
  booth.add(arm);

  const waybill = makeCard([[-0.71,0],[0.71,0],[0.71,1.21],[0.56,1.38],[-0.71,1.38]], {
    ...stock, seed: 3643, back: 'mirror', paint(P) {
      P.fill(C.path);
      P.layer(g => g.fillRect(-0.71, 0.15, 1.42, 0.16), green);
      P.layer(g => {
        g.fillRect(-0.56, 0.57, 0.56, 0.09);
        g.fillRect(-0.56, 0.77, 0.44, 0.09);
      }, binding);
      P.layer(g => D.ell(g, 0.31, 0.87, 0.26, 0.26), C.gold);
      P.layer(g => D.poly(g, [[0.12,0.88],[0.23,0.91],[0.29,0.80],[0.49,1.01],[0.54,0.92],[0.28,0.64]]), binding);
    },
  });
  waybill.position.set(1.20, 0.40, 0.07);
  booth.add(waybill);

  // The gauge demonstrates the rule. Its brass pin links the first arm to the 90% mark.
  const smooth = H.THREE.MathUtils.smoothstep;
  let usage = 95, target = 95;
  function pose(p) {
    booth.userData.follow(p);
    gauge.rotation.x = Math.PI / 2 - 1.79 * smooth(p, 0.54, 1);
    waybill.rotation.x = 1.76 * smooth(p, 0.44, 0.94);
    needle.rotation.z = dialAngle(usage);
    arm.rotation.z = 1.36 * (1 - smooth(usage, 90, 93));
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = target === 95 ? 85 : 95;
      if (reduced) { usage = target; pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }
      return target === 95 ? 'Try 95% usage. New jobs wait. Running jobs finish.' : 'Try 85% usage. Both gates are open.';
    },
    step(dt) {
      if (usage === target) return;
      usage = H.THREE.MathUtils.damp(usage, target, 9, dt);
      if (Math.abs(usage - target) < 0.01) usage = target;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
