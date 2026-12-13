import { draw2, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function planLane(seats) {
  const writer = seats.find(s => s.workspace === 'plan-desk');
  const builder = seats.find(s => s.workspace === 'builder-bench');
  if (!writer || !builder) return null;
  // Leave the clipboard at its right edge; meet the proof lane at the keyboard's front lip.
  const x = writer.x + 5.28, z = writer.z - 1.16;
  const bx = builder.x + 2.98, bz = builder.z + 0.4;
  const reach = Math.min(2.25, Math.hypot(bx - x, bz - z) / 3);
  if (reach < 0.6) return null;
  return pathLine([[x, z], [x + reach, z], [(x + bx) / 2 + reach, (z + bz) / 2],
    [bx, bz + reach], [bx, bz]]);
}

function packet(g, C, blue) {
  // The gold slip sticks out from under the plan. Its play mark points to the Builder.
  g.fillStyle = C.timber;
  g.fillRect(-0.73, -0.59, 1.53, 1.23);
  g.fillStyle = C.gold;
  g.fillRect(-0.78, -0.66, 1.52, 1.22);
  g.fillStyle = C.cloud;
  draw2.poly(g, [[-0.78, -0.66], [0.15, -0.66], [0.39, -0.42], [0.39, 0.56], [-0.78, 0.56]]);
  g.fillStyle = blue;
  for (const v of [-0.35, 0.10]) {
    g.fillRect(-0.64, v, 0.16, 0.16);
    g.fillRect(-0.36, v, 0.48, 0.13);
  }
  g.fillStyle = C.ink;
  draw2.poly(g, [[0.45, -0.24], [0.70, -0.02], [0.45, 0.20]]);
}

// Compose on the printed town sheet so the route adds no geometry or draw calls.
export function planLanePrinter(sheet, C, blue) {
  const map = sheet.material.map;
  const print = document.createElement('canvas');
  print.width = map.image.width;
  print.height = map.image.height;
  const g = print.getContext('2d');
  const { width, height } = sheet.geometry.parameters;
  return route => {
    if (!route) return;
    // The proof lane printer has just restored the ground, including its own current route.
    g.drawImage(map.image, 0, 0);
    g.save();
    g.scale(print.width / width, print.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    const pts = route.pts;
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    for (const [ink, span] of [[C.timber, 1.98], [blue, 1.83], [C.path, 1.52]]) {
      g.strokeStyle = ink;
      g.lineWidth = span;
      g.stroke();
    }
    let distance = 0, next = 2.1;
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1], dx = pts[i][0] - x, dz = pts[i][1] - z;
      const length = Math.hypot(dx, dz);
      if (length && next <= distance + length) {
        const t = (next - distance) / length;
        g.save();
        g.translate(x + dx * t, z + dz * t);
        g.rotate(Math.atan2(dz, dx));
        packet(g, C, blue);
        g.restore();
        next += 3.7;
      }
      distance += length;
    }
    g.restore();
    map.image = print;
    map.needsUpdate = true;
  };
}
