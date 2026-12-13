import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function backfillWalk(seats) {
  const fast = seats.find(s => s.workspace === 'turn-ticket');
  const office = seats.find(s => s.workspace === 'backfill-docket');
  if (!fast || !office) return null;
  const start = [fast.x + 7.02, fast.z - 0.88];
  const end = [office.x + 3.7, office.z + 0.28];
  const landing = [end[0], end[1] + 1.36];
  if (Math.hypot(start[0] - end[0], start[1] - end[1]) < 3) return null;
  // Leave from the signed seal on the lamp lane. The outside bend clears both counters.
  const edge = Math.max(start[0] + 1.55, office.x + 7.36);
  return pathLine([start, [edge, start[1] - 0.55], [edge, landing[1]], landing, end]);
}

function counterfoil(g, x, z, C, ink) {
  const cut = [[-1.10,-0.64],[1.10,-0.64],[1.10,-0.21],[0.92,0],[1.10,0.21],
    [1.10,0.64],[-1.10,0.64],[-1.10,0.21],[-0.92,0],[-1.10,-0.21]];
  g.save();
  g.translate(x, z);
  g.rotate(-0.12);
  g.fillStyle = C.timber;
  D.poly(g, cut);
  g.translate(-0.04, -0.08);
  g.fillStyle = C.gold;
  D.poly(g, cut);
  g.fillStyle = C.path;
  D.rect(g, -0.84, -0.51, 1.68, 1.02, 0.07);
  g.fillStyle = ink;
  g.font = 'bold 0.83px Georgia, serif';
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.fillText('V2', 0, 0.03);
  g.restore();
}

export function backfillWalkPrinter(sheet, C, guild) {
  const map = sheet.material.map, base = map.image;
  const { width, height } = sheet.geometry.parameters;
  const ink = mix(guild, C.ink, 0.55);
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
    for (const [w, color] of [[1.26,C.timber],[1.15,C.path],[0.93,guild]]) {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.stroke();
    }
    const marks = [0.23, 0.50, 0.82];
    for (const t of marks) {
      const i = Math.round((route.pts.length - 1) * t);
      const [x,z] = route.pts[i], [nx,nz] = route.pts[i+1];
      if (t === 0.50) {
        counterfoil(g, x, z, C, ink);
      } else {
        g.save();
        g.translate(x,z);
        g.rotate(Math.atan2(nz-z,nx-x));
        g.fillStyle = C.path;
        D.poly(g, [[-0.34,-0.33],[-0.04,-0.33],[0.35,0],[-0.04,0.33],[-0.34,0.33],[0.05,0]]);
        g.restore();
      }
    }
    g.restore();
    map.needsUpdate = true;
  };
}
