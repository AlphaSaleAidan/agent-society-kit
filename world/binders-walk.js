import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function bindersWalk(seats) {
  const gate = seats.find(s => s.workspace === 'publish-seal');
  const stall = seats.find(s => s.workspace === 'edition-stall');
  if (!gate || !stall) return null;
  const start = [gate.x + 3.5, gate.z + 0.72];
  const end = [stall.x + 3.4, stall.z + 0.16];
  if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 4) return null;
  // Turn in front of the seal desk, then skirt the west side of the Dawn Watch.
  return pathLine([start, [start[0] - 1.0, start[1] + 0.86],
    [gate.x - 1.52, gate.z + 1.45], [gate.x - 2.10, gate.z - 1.50],
    [stall.x - 2.55, stall.z + 3.15], [stall.x - 1.40, stall.z + 1.84],
    [end[0] - 0.64, end[1] + 1.14], end]);
}

function seal(g, x, y, C, guilds) {
  g.save();
  g.translate(x, y);
  const rim = Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12, r = i % 2 ? 0.83 : 0.95;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  g.fillStyle = C.timber;
  D.poly(g, rim);
  g.translate(-0.06, -0.09);
  g.fillStyle = C.gold;
  D.poly(g, rim);
  for (const [side, color] of [[-1, guilds.grader.color], [1, guilds.sheriff.color]]) {
    g.beginPath();
    const angle = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    g.arc(side * 0.025, 0, 0.67, angle, angle + Math.PI);
    g.fillStyle = color;
    g.fill();
  }
  g.fillStyle = C.path;
  D.poly(g, [[-0.47,0.02],[-0.30,-0.15],[-0.11,0.04],[0.31,-0.39],
    [0.48,-0.21],[-0.11,0.39]]);
  g.restore();
}

function edition(g, x, y, C, blue) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.13);
  g.fillStyle = C.timber;
  D.rect(g, -0.92, -0.69, 1.90, 1.46, 0.12);
  g.fillStyle = blue;
  D.rect(g, -0.98, -0.78, 1.90, 1.46, 0.12);
  for (const side of [-1, 1]) {
    g.fillStyle = side < 0 ? C.wall : C.path;
    D.poly(g, [[0,-0.53],[side*0.25,-0.67],[side*0.80,-0.67],
      [side*0.80,0.47],[side*0.22,0.47],[0,0.59]]);
  }
  g.fillStyle = C.timber;
  for (const row of [-0.36,-0.10,0.16]) g.fillRect(-0.65,row,0.45,0.10);
  g.fillStyle = C.gold;
  D.poly(g, [[0.22,-0.66],[0.55,-0.66],[0.55,0.12],[0.38,-0.03],[0.22,0.12]]);
  g.restore();
}

export function bindersWalkPrinter(sheet, C, guilds) {
  const map = sheet.material.map, base = map.image;
  const { width, height } = sheet.geometry.parameters;
  const blue = guilds.tools.color, binding = mix(blue, C.ink, 0.55);
  let spare;
  return route => {
    if (!route) return;
    if (map.image === base) {
      spare ??= base.cloneNode();
      spare.getContext('2d').drawImage(base, 0, 0);
      map.image = spare;
    }
    const canvas = map.image, g = canvas.getContext('2d');
    g.save();
    g.scale(canvas.width / width, canvas.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.beginPath();
    route.pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const [span, ink] of [[1.44,binding],[1.30,C.wall],[1.09,blue]]) {
      g.lineWidth = span;
      g.strokeStyle = ink;
      g.stroke();
    }
    g.strokeStyle = C.gold;
    g.lineWidth = 0.17;
    g.setLineDash([0.49, 0.39]);
    g.stroke();
    const mark = t => route.pts[Math.round(t * (route.pts.length - 1))];
    seal(g, ...mark(0.20), C, guilds);
    edition(g, ...mark(0.85), C, blue);
    g.restore();
    map.needsUpdate = true;
  };
}
