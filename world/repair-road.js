import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function repairRoad(seats) {
  const wheel = seats.find(s => s.workspace === 'rollback-wheel');
  const bench = seats.find(s => s.workspace === 'lamp-mender');
  if (!wheel || !bench) return null;
  const dispatch = [wheel.x + 5.4, wheel.z + 0.99];
  const receipt = [bench.x + 2.07, bench.z + 0.99];
  const dx = receipt[0] - dispatch[0], dz = receipt[1] - dispatch[1];
  if (Math.abs(wheel.x - bench.x) < 6.6 && Math.abs(dz) < 4.6) return null;

  let bends;
  if (Math.abs(dz) < 4.6) {
    const apron = Math.max(dispatch[1], receipt[1]) + 1.35;
    bends = [[dispatch[0], apron], [receipt[0], apron]];
  } else {
    // Both doors face south. Round the outer wall of the southern counter.
    const south = dz < 0 ? wheel : bench;
    const outside = south.x + ((dz < 0 ? dx : -dx) < -6.6 ? -2.4 : 8.15);
    bends = [[outside, dispatch[1]], [outside, receipt[1]]];
  }
  // Short control intervals keep a long cart run from bowing through a doorway.
  const controls = [dispatch];
  for (const corner of [...bends, receipt]) {
    const [x, z] = controls.at(-1);
    const steps = Math.ceil(Math.hypot(corner[0] - x, corner[1] - z) / 1.7);
    for (let i = 1; i <= steps; i++) controls.push([x + (corner[0] - x) * i / steps, z + (corner[1] - z) * i / steps]);
  }
  return { ...pathLine(controls), dispatch, receipt };
}

function printStub(g, [x, z], incoming, C, green, binding) {
  // The clip on the dispatch copy fits the notch on the receipt.
  const bite = incoming ? -1 : 1;
  const profile = [[-1.14,-0.71],[0.92,-0.71],[0.92,-0.34],[0.92 + bite * 0.28,0],
    [0.92,0.34],[0.92,0.71],[-1.14,0.71],[-1.27,0.56],[-1.27,-0.56]];
  g.save();
  g.translate(x, z);
  g.fillStyle = C.timber;
  draw2.poly(g, profile);
  g.translate(-0.04, -0.085);
  g.fillStyle = C.path;
  draw2.poly(g, profile);
  g.fillStyle = green;
  g.fillRect(-1.23, -0.55, 0.33, 1.10);
  g.fillStyle = binding;
  for (const y of [-0.35, 0, 0.35]) draw2.ell(g, -1.06, y, 0.085, 0.085);
  g.font = 'bold 0.95px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('V2', -0.04, 0.02);
  g.restore();
}

export function repairRoadPrinter(sheet, C, green) {
  const map = sheet.material.map, base = map.image;
  const { width, height } = sheet.geometry.parameters;
  const binding = mix(green, C.ink, 0.55);
  let spare;
  return route => {
    if (!route) return;
    if (map.image === base) {
      spare ??= base.cloneNode();
      spare.getContext('2d').drawImage(base, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d');
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.beginPath();
    route.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    for (const [w, ink] of [[1.4, C.timber], [1.29, C.path], [1.05, green]]) {
      g.lineWidth = w;
      g.strokeStyle = ink;
      g.stroke();
    }
    let travel = 0, next = 2.15;
    for (let i = 1; i < route.pts.length; i++) {
      const [x, z] = route.pts[i - 1];
      const dx = route.pts[i][0] - x, dz = route.pts[i][1] - z;
      const length = Math.hypot(dx, dz);
      if (travel + length >= next) {
        const t = (next - travel) / length;
        g.save();
        g.translate(x + t * dx, z + t * dz);
        g.rotate(Math.atan2(dz, dx));
        g.fillStyle = C.path;
        draw2.poly(g, [[-0.35,-0.31],[0,-0.31],[0.39,0],[0,0.31],[-0.35,0.31],[0,0]]);
        g.restore();
        next += 2.45;
      }
      travel += length;
    }
    printStub(g, route.dispatch, false, C, green, binding);
    printStub(g, route.receipt, true, C, green, binding);
    g.restore();
    map.needsUpdate = true;
  };
}
