import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function carbonWalk(seats) {
  const ask = seats.find(s => s.workspace === 'owner-typewriter');
  const intake = seats.find(s => s.workspace === 'intake-counter');
  if (!ask || !intake) return null;
  const ax = ask.x + 3.65, az = ask.z - 1.55;
  const bx = intake.x + 1.55, bz = intake.z - 2.37;
  const side = Math.sign(bx - ax) || 1;
  // Join the side walls at carriage height in plan. If the counters line up,
  // go around their right sides so the ribbon stays outside both footprints.
  if (Math.abs(bx - ax) < 7) {
    if (Math.abs(bz - az) < 4.9) return null;
    const outer = Math.max(ax + 2.45, bx + 2.2) + 1.65;
    return pathLine([[ax + 2.45, az], [outer, az], [outer, bz], [bx + 2.2, bz]]);
  }
  const start = ax + side * 2.45, end = bx - side * 2.2;
  const reach = Math.min(1.6, Math.abs(end - start) / 3) * side;
  return pathLine([[start, az], [start + reach, az], [end - reach, bz], [end, bz]]);
}

function impression(g, C, x, z, copy, scale) {
  g.save();
  g.translate(x, z);
  g.rotate(copy ? 0.045 : -0.07);
  g.scale(scale, scale);
  const slip = [[-1.13, -0.82], [0.79, -0.82], [1.13, -0.48], [1.13, 0.82], [-1.13, 0.82]];
  g.fillStyle = C.timber;
  g.translate(0.08, 0.09);
  draw2.poly(g, slip);
  g.translate(-0.08, -0.09);
  g.fillStyle = copy ? mix(C.wall, C.stone, 0.32) : C.path;
  draw2.poly(g, slip);
  g.fillStyle = C.gold;
  draw2.poly(g, [[0.79, -0.82], [1.13, -0.48], [0.79, -0.48]]);
  g.fillStyle = C.ink;
  g.font = 'bold 44px monospace';
  g.save();
  g.scale(0.01, 0.01);
  g.fillText('To Intake', -95, -10, 188);
  g.restore();
  g.fillRect(-0.93, 0.10, 1.47, 0.11);
  g.fillRect(-0.93, 0.37, 0.99, 0.11);
  if (copy) {
    g.strokeStyle = C.timber;
    g.lineWidth = 0.11;
    g.beginPath();
    g.arc(0.73, 0.43, 0.23, 0, 2 * Math.PI);
    g.stroke();
  }
  g.restore();
}

export function carbonWalkPrinter(sheet, C, ribbon) {
  const map = sheet.material.map, master = map.image;
  const { width, height } = sheet.geometry.parameters;
  let spare;
  return route => {
    if (!route) return;
    if (map.image === master) {
      spare ??= master.cloneNode();
      spare.getContext('2d').drawImage(master, 0, 0);
      map.image = spare;
    }
    const g = map.image.getContext('2d'), pts = route.pts;
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.lineJoin = 'round';
    // Two ink bands share a cut edge, like the ribbon on the owner's machine.
    for (const [offset, span, color] of [[0.08, 1.65, C.timber], [0, 1.61, C.wall],
      [0, 1.47, C.ink], [0.36, 0.70, ribbon]]) {
      g.beginPath();
      pts.forEach(([x, z], i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1;
        const u = x - offset * dz / n, v = z + offset * dx / n;
        if (i) g.lineTo(u, v); else g.moveTo(u, v);
      });
      g.lineWidth = span;
      g.strokeStyle = color;
      g.stroke();
    }
    const last = pts.length - 1;
    const a = pts[Math.round(last * 0.24)], b = pts[Math.round(last * 0.76)];
    const scale = Math.min(1, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.8);
    impression(g, C, ...a, false, scale);
    impression(g, C, ...b, true, scale);
    g.restore();
    map.needsUpdate = true;
  };
}
