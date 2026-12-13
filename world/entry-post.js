import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function entryPost(seats) {
  const bench = seats.find(s => s.workspace === 'bridge-workshop');
  const judge = seats.find(s => s.workspace === 'blind-judging');
  if (!bench || !judge) return null;
  const start = [bench.x + 3.72, bench.z + 0.12];
  const behind = judge.z - bench.z > 5.6;
  const end = [judge.x + 3.6, judge.z + (behind ? -2.58 : 0.12)];
  const dx = end[0] - start[0];
  if (Math.abs(dx) < 6.4 && Math.abs(end[1] - start[1]) < 4.5) return null;

  // Leave the front apron to the side before turning toward the receiving desk.
  const side = Math.sign(dx) || 1;
  const bendX = start[0] + side * 4.15;
  const apron = start[1] + 1.1;
  const receiving = end[1] + (behind ? -1.0 : 1.2);
  return pathLine([start, [start[0] + side * 0.8, apron],
    [bendX - side * 0.6, apron], [bendX, apron + Math.sign(receiving - apron) * 0.55],
    [bendX, receiving], [end[0] - side * 0.9, receiving], end]);
}

function envelope(g, x, z, label, C, ink, red) {
  g.save();
  g.translate(x, z);
  g.fillStyle = C.timber;
  D.rect(g, -0.76, -0.53, 1.58, 1.17, 0.07);
  g.fillStyle = C.wall;
  D.rect(g, -0.80, -0.61, 1.58, 1.17, 0.07);
  g.fillStyle = C.stone;
  D.poly(g, [[-0.78,-0.52],[0,0.16],[0.76,-0.52]]);
  g.fillStyle = C.path;
  D.poly(g, [[-0.78,-0.59],[0,0.02],[0.76,-0.59]]);
  g.fillStyle = red;
  D.ell(g, 0, 0.04, 0.38, 0.38);
  g.fillStyle = C.path;
  g.font = 'bold 0.58px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, 0, 0.07);
  g.fillStyle = ink;
  g.fillRect(0.46, -0.48, 0.20, 0.13);
  g.restore();
}

export function entryPostPrinter(sheet, C, red) {
  const map = sheet.material.map, original = map.image;
  let spare;
  return route => {
    if (!route) return;
    if (map.image === original) {
      spare ??= original.cloneNode();
      spare.getContext('2d').drawImage(original, 0, 0);
      map.image = spare;
    }
    printPost(map.image.getContext('2d'), sheet, route, C, red);
    map.needsUpdate = true;
  };
}

function printPost(g, sheet, route, C, red) {
  const map = sheet.material.map;
  const { width, height } = sheet.geometry.parameters;
  const ink = mix(red, C.ink, 0.68);
  g.save();
  g.scale(map.image.width / width, map.image.height / height);
  g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  route.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
  for (const [color, span] of [[C.timber,1.32],[C.wall,1.19],[red,0.94]]) {
    g.strokeStyle = color;
    g.lineWidth = span;
    g.stroke();
  }
  // A postal braid: cream oblique bars keep the route distinct from the verdict ribbon.
  const lengths = route.pts.slice(1).map(([x,z], i) => Math.hypot(x-route.pts[i][0], z-route.pts[i][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const letters = [{ at: total * 0.23, label: 'A' }, { at: total * 0.73, label: 'B' }];
  let travelled = 0, next = 0.45;
  lengths.forEach((length, i) => {
    if (!length) return;
    const [x,z] = route.pts[i], [bx,bz] = route.pts[i+1];
    const ux = (bx-x)/length, uz = (bz-z)/length;
    while (next <= travelled + length) {
      const offset = next - travelled;
      g.save();
      g.translate(x + ux*offset, z + uz*offset);
      g.rotate(Math.atan2(uz, ux));
      g.fillStyle = C.path;
      D.poly(g, [[-0.25,-0.47],[-0.04,-0.47],[0.25,0.47],[0.04,0.47]]);
      g.restore();
      next += 0.91;
    }
    for (const letter of letters) {
      if (letter.at >= travelled && letter.at < travelled + length) {
        letter.x = x + ux*(letter.at-travelled);
        letter.z = z + uz*(letter.at-travelled);
      }
    }
    travelled += length;
  });
  for (const letter of letters) envelope(g, letter.x, letter.z, letter.label, C, ink, red);
  g.restore();
}
