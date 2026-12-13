import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function receiptWalk(seats) {
  const clock = seats.find(s => s.workspace === 'coin-hourglass');
  const till = seats.find(s => s.workspace === 'counting-house');
  if (!clock || !till) return null;
  const start = [clock.x + 5.04, clock.z + 0.1];
  const end = [till.x + 3.15, till.z + 0.14];
  if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 3) return null;
  // Feed the strip out below the tally, round the platform, then into the serving hatch.
  return pathLine([start, [start[0] + 0.15, start[1] + 1.17],
    [clock.x + 6.95, clock.z + 1.12], [clock.x + 7.12, clock.z - 1.05],
    [clock.x + 6.65, clock.z - 3.05], [end[0] + 0.35, end[1] + 1.72], end]);
}

function amountStamp(g, point, amount, total, C, green) {
  g.save();
  g.translate(...point);
  g.rotate(total ? -0.07 : 0.08);
  const stub = [[-0.93,-0.68],[0.94,-0.68],[0.94,-0.24],[0.76,0],
    [0.94,0.24],[0.94,0.68],[-0.93,0.68],[-0.93,0.23],[-0.76,0],[-0.93,-0.23]];
  g.fillStyle = C.timber;
  D.poly(g, stub);
  g.translate(-0.04, -0.08);
  g.fillStyle = total ? green : C.wall;
  D.poly(g, stub);
  g.fillStyle = C.gold;
  g.fillRect(-0.64, -0.57, 1.28, 0.13);
  g.fillRect(-0.64, 0.42, 1.28, 0.1);
  g.scale(0.01, 0.01);
  g.fillStyle = total ? C.path : green;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 83px Georgia, serif';
  g.fillText(amount, 0, 0);
  g.restore();
}

export function receiptWalkPrinter(sheet, C, guild) {
  const map = sheet.material.map, base = map.image;
  const { width, height } = sheet.geometry.parameters;
  const green = mix(guild, C.ink, 0.48);
  let copy;
  return route => {
    if (!route) return;
    if (map.image === base) {
      copy ??= base.cloneNode();
      copy.getContext('2d').drawImage(base, 0, 0);
      map.image = copy;
    }
    const canvas = map.image, g = canvas.getContext('2d');
    g.save();
    g.scale(canvas.width / width, canvas.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.lineJoin = 'round';
    g.beginPath();
    route.pts.forEach(([x,z], i) => i ? g.lineTo(x,z) : g.moveTo(x,z));
    for (const [span, color] of [[1.56,C.timber],[1.42,C.path],[1.14,guild],[0.98,C.wall]]) {
      g.lineWidth = span;
      g.strokeStyle = color;
      g.stroke();
    }
    // Short transverse perforations mark where each receipt tears off the roll.
    g.setLineDash([0.1, 0.84]);
    g.lineWidth = 0.78;
    g.strokeStyle = C.stone;
    g.stroke();
    const point = t => route.pts[Math.round(t * (route.pts.length - 1))];
    amountStamp(g, point(0.19), '2¢', false, C, green);
    amountStamp(g, point(0.53), '3¢', false, C, green);
    amountStamp(g, point(0.85), '5¢', true, C, green);
    g.restore();
    map.needsUpdate = true;
  };
}
