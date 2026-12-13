import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function docketRoad(seats) {
  const examiner = seats.find(s => s.workspace === 'trial-balance');
  const archive = seats.find(s => s.workspace === 'branch-archive');
  if (!examiner || !archive) return null;

  const end = [archive.x + 3.55, archive.z];
  const direction = Math.sign(end[0] - examiner.x - 3.65) || 1;
  const start = [examiner.x + 3.65 + direction * 2.3, examiner.z];
  const apron = Math.max(start[1], end[1]) + 1.65;
  const span = end[0] - start[0];
  if (Math.abs(span) < 4.8) {
    if (Math.abs(start[1] - end[1]) < 4.6) return null;
    // In a single file the docket goes round the east ends of both tables.
    const rim = Math.max(examiner.x + 6.55, archive.x + 6.25) + 1.20;
    return pathLine([[examiner.x + 6.0, start[1]], [examiner.x + 6.55, start[1] + 0.8],
      [rim, start[1] + 0.9], [rim, end[1] + 0.9], [end[0] + 1, end[1] + 1], end]);
  }
  return pathLine([start, [start[0] + direction * 0.44, start[1] + 0.78],
    [start[0] + span * 0.28, apron], [start[0] + span * 0.78, apron],
    [end[0], end[1] + 0.86], end]);
}

function printSlip(g, x, z, pass, C, red) {
  const cut = [[-1.08,-0.64],[0.77,-0.64],[1.08,-0.33],[1.08,0.64],[-1.08,0.64]];
  g.save();
  g.translate(x, z);
  g.rotate(pass ? -0.08 : 0.06);
  g.fillStyle = C.timber;
  draw2.poly(g, cut.map(([u,v]) => [u + 0.06, v + 0.09]));
  g.fillStyle = C.path;
  draw2.poly(g, cut);
  g.fillStyle = C.gold;
  draw2.poly(g, [[0.77,-0.64],[1.08,-0.33],[0.77,-0.33]]);
  g.fillStyle = pass ? C.greenB : red;
  draw2.ell(g, -0.53, -0.02, 0.40, 0.40);
  g.strokeStyle = C.path;
  g.lineWidth = 0.12;
  g.beginPath();
  if (pass) {
    g.moveTo(-0.77, -0.02); g.lineTo(-0.59, 0.17); g.lineTo(-0.30, -0.20);
  } else {
    g.moveTo(-0.72, -0.20); g.lineTo(-0.34, 0.17);
    g.moveTo(-0.34, -0.20); g.lineTo(-0.72, 0.17);
  }
  g.stroke();
  g.fillStyle = C.ink;
  g.font = 'bold 42px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.scale(0.01, 0.01);
  g.fillText(pass ? 'Current' : 'Branch', 41, 0, 95);
  g.restore();
}

export function docketRoadPrinter(sheet, C, red) {
  const map = sheet.material.map, master = map.image;
  const { width, height } = sheet.geometry.parameters;
  const binding = mix(red, C.ink, 0.48);
  let copy;
  return route => {
    if (!route) return;
    if (map.image === master) {
      copy ??= master.cloneNode();
      copy.getContext('2d').drawImage(master, 0, 0);
      map.image = copy;
    }
    const g = map.image.getContext('2d'), pts = route.pts;
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
    for (const [w, ink] of [[1.36, binding], [1.22, C.path], [1.08, red]]) {
      g.lineWidth = w;
      g.strokeStyle = ink;
      g.stroke();
    }
    g.strokeStyle = C.gold;
    g.lineWidth = 0.15;
    g.setLineDash([0.44, 0.24]);
    g.stroke();
    g.setLineDash([]);
    for (const [index, at] of [0.32, 0.70].entries()) {
      const [x, z] = pts[Math.round((pts.length - 1) * at)];
      printSlip(g, x, z, index === 0, C, red);
    }
    g.restore();
    map.needsUpdate = true;
  };
}
