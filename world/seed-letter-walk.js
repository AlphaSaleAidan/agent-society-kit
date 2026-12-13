import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function seedLetterWalk(seats) {
  const press = seats.find(s => s.workspace === 'seed-proof-press');
  const posts = seats.find(s => s.workspace === 'draft-calendar');
  if (!press || !posts) return null;
  const start = [press.x + 3.10, press.z + 0.12];
  const side = start[0] < posts.x + 3.55 ? -1 : 1;
  const end = [posts.x + 3.55 + side * 2.60, posts.z - 2.05];
  const dx = end[0] - start[0], dz = end[1] - start[1];
  if (Math.hypot(dx, dz) < 5) return null;
  // Leave the platen at the front and approach the calendar from its gable.
  const aisle = end[0] + side * 1.85;
  return pathLine([start, [start[0], start[1] + 1.1],
    [start[0] + dx * 0.46, start[1] + 2.6], [aisle, start[1] + dz * 0.53],
    [aisle, end[1] - Math.sign(dz) * 1.25], end]);
}

function seedLetter(g, x, z, pocket, C, rose) {
  g.save();
  g.translate(x, z);
  g.rotate(pocket ? 0.06 : -0.09);
  const card = [[-1.52,-0.98],[1.05,-0.98],[1.52,-0.51],[1.52,0.98],[-1.52,0.98]];
  g.fillStyle = C.timber;
  g.translate(0.08, 0.10);
  D.poly(g, card);
  g.translate(-0.08, -0.10);
  g.fillStyle = C.path;
  D.poly(g, card);
  g.fillStyle = C.gold;
  D.poly(g, [[1.05,-0.98],[1.52,-0.51],[1.05,-0.51]]);
  g.fillStyle = C.greenB;
  D.poly(g, [[-0.08,-0.04],[-0.56,-0.25],[-0.74,-0.68],[-0.30,-0.58],[-0.04,-0.32],
    [0.24,-0.65],[0.70,-0.77],[0.55,-0.36],[0.08,-0.12],[0.05,0.08],[-0.08,0.08]]);
  g.fillStyle = C.gold;
  D.ell(g, -0.09, 0.06, 0.22, 0.13, -0.35);
  if (pocket) {
    g.fillStyle = mix(rose, C.ink, 0.57);
    D.poly(g, [[-1.64,-0.13],[-0.58,0.14],[0.58,0.14],[1.64,-0.13],[1.64,1.08],[-1.64,1.08]]);
    g.fillStyle = rose;
    D.poly(g, [[-1.64,0.02],[-0.58,0.29],[0.58,0.29],[1.64,0.02],[1.64,1.0],[-1.64,1.0]]);
  }
  g.scale(0.01, 0.01);
  g.fillStyle = pocket ? C.cloud : C.ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 64px Georgia, serif';
  g.fillText(pocket ? 'DRAFT' : 'Seed swap', 0, pocket ? 65 : 54, 276);
  g.restore();
}

export function seedLetterPrinter(sheet, C, rose) {
  const map = sheet.material.map, master = map.image;
  let copy;
  return route => {
    if (!route) return;
    // A town with only these two seats still needs a clean master when a seat moves.
    if (map.image === master) {
      copy ??= master.cloneNode();
      copy.getContext('2d').drawImage(master, 0, 0);
      map.image = copy;
    }
    printWalk(map.image, sheet, route, C, rose);
    map.needsUpdate = true;
  };
}

function printWalk(canvas, sheet, route, C, rose) {
  const { width, height } = sheet.geometry.parameters;
  const g = canvas.getContext('2d');
  g.save();
  g.scale(canvas.width / width, canvas.height / height);
  g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
  g.lineJoin = g.lineCap = 'round';
  g.beginPath();
  route.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
  for (const [color, span] of [[C.timber,1.54],[C.wall,1.43],[C.greenB,1.24],[C.path,0.90]]) {
    g.strokeStyle = color;
    g.lineWidth = span;
    g.stroke();
  }
  let travelled = 0, nextSeed = 0.65;
  for (let i = 1; i < route.pts.length; i++) {
    const [x, z] = route.pts[i-1], [bx, bz] = route.pts[i];
    const dx = bx-x, dz = bz-z, length = Math.hypot(dx, dz);
    if (!length) continue;
    while (nextSeed <= travelled + length) {
      const t = (nextSeed - travelled) / length;
      g.save();
      g.translate(x + dx*t, z + dz*t);
      g.rotate(Math.atan2(dz, dx));
      g.fillStyle = C.timber;
      D.ell(g, -0.17, 0.04, 0.24, 0.15);
      g.fillStyle = C.gold;
      D.ell(g, -0.20, 0, 0.23, 0.14);
      g.fillStyle = C.greenB;
      for (const side of [-1,1]) D.poly(g, [[0,0],[0.17,side*0.24],[0.47,side*0.32],[0.30,side*0.09]]);
      g.restore();
      nextSeed += 1.45;
    }
    travelled += length;
  }
  const at = t => route.pts[Math.round((route.pts.length-1)*t)];
  seedLetter(g, ...at(0.17), false, C, rose);
  seedLetter(g, ...at(0.85), true, C, rose);
  g.restore();
}
