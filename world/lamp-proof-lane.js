import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function lampProofLane(seats) {
  const bench = seats.find(s => s.workspace === 'lamp-mender');
  const grade = seats.find(s => s.workspace === 'turn-ticket');
  if (!bench || !grade) return null;

  // The two worktops face south. Leave a way round the bench even after a move from heaven.
  let start = [bench.x + 6.85, bench.z - 0.98];
  let end = [grade.x + 7.02, grade.z - 0.88];
  let corners;
  if (Math.abs(start[1] - end[1]) < 4.2) {
    if (Math.abs(start[0] - end[0]) < 6.8) return null;
    start = [bench.x + 4.7, bench.z + 0.96];
    end = [grade.x + 3.65, grade.z + 1.26];
    const front = Math.max(start[1], end[1]) + 1.4;
    corners = [[start[0], front], [end[0], front]];
  } else {
    const outside = Math.max(start[0], end[0]) + 1.7;
    corners = [[outside, start[1]], [outside, end[1]]];
  }
  const controls = [start];
  for (const [x, z] of [...corners, end]) {
    const [ax, az] = controls.at(-1);
    const count = Math.ceil(Math.hypot(x - ax, z - az) / 1.5);
    for (let i = 1; i <= count; i++) controls.push([ax + (x - ax) * i / count, az + (z - az) * i / count]);
  }
  return { ...pathLine(controls), start, end };
}

function seal(g, [x, z], C, ink, signed) {
  g.save();
  g.translate(x, z);
  const rim = Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12, r = i % 2 ? 0.75 : 0.85;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  g.fillStyle = C.timber;
  draw2.poly(g, rim);
  g.translate(-0.035, -0.08);
  g.fillStyle = C.gold;
  draw2.poly(g, rim);
  g.fillStyle = ink;
  draw2.ell(g, 0, 0, 0.62, 0.62);
  g.fillStyle = C.path;
  if (signed) {
    draw2.poly(g, [[-0.41,0.05],[-0.27,-0.10],[-0.10,0.08],[0.29,-0.32],[0.44,-0.17],[-0.10,0.38]]);
  } else {
    draw2.poly(g, [[-0.34,-0.12],[0,-0.43],[0.34,-0.12],[0.22,0.19],[-0.22,0.19]]);
    g.fillRect(-0.19, 0.28, 0.38, 0.12);
  }
  g.restore();
}

export function lampProofPrinter(sheet, C, green) {
  const map = sheet.material.map, base = map.image;
  const { width, height } = sheet.geometry.parameters;
  const ink = mix(green, C.ink, 0.58);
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
    g.lineJoin = 'round';
    g.beginPath();
    route.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    for (const [span, color] of [[1.21, C.timber], [1.12, C.gold], [0.87, C.path]]) {
      g.lineWidth = span;
      g.strokeStyle = color;
      g.stroke();
    }
    let traveled = 0, next = 1.65;
    for (let i = 1; i < route.pts.length; i++) {
      const [x, z] = route.pts[i - 1], dx = route.pts[i][0] - x, dz = route.pts[i][1] - z;
      const length = Math.hypot(dx, dz);
      if (length && next <= traveled + length) {
        const t = (next - traveled) / length;
        g.save();
        g.translate(x + t * dx, z + t * dz);
        g.rotate(Math.atan2(dz, dx));
        g.fillStyle = ink;
        draw2.poly(g, [[-0.34,-0.27],[-0.03,-0.27],[0.29,0],[-0.03,0.27],[-0.34,0.27],[-0.02,0]]);
        g.restore();
        next += 1.75;
      }
      traveled += length;
    }
    seal(g, route.start, C, ink, false);
    seal(g, route.end, C, ink, true);
    g.restore();
    map.needsUpdate = true;
  };
}
