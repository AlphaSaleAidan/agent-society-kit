import { draw2 as D, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function replyPost(seats) {
  const herald = seats.find(s => s.workspace === 'dispatch-window');
  const owner = seats.find(s => s.workspace === 'owner-typewriter');
  if (!herald || !owner) return null;
  const from = [herald.x + 3.08, herald.z + 0.18];
  const to = [owner.x + 3.65, owner.z + 0.18];
  if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 4) return null;
  // Leave both front aprons clear and pass the compass hall on the typewriter side.
  const side = Math.sign(to[0] - from[0]) || -1;
  const aisle = to[0] + side * 1.85;
  return pathLine([from, [from[0], from[1] + 1.05],
    [from[0] + side * 3.55, from[1] + 1.20],
    [aisle, from[1] + (to[1] - from[1]) * 0.30],
    [aisle, to[1] + 3.40], [to[0], to[1] + 1.40], to]);
}

function letter(g, x, z, addressee, C, wax) {
  g.save();
  g.translate(x, z);
  g.rotate(addressee ? 0.08 : -0.09);
  const width = 2.94, height = 1.68;
  g.fillStyle = C.timber;
  D.rect(g, -1.41, -0.76, width, height, 0.12);
  g.fillStyle = C.path;
  D.rect(g, -1.47, -0.84, width, height, 0.12);
  g.fillStyle = C.gold;
  if (addressee) {
    D.rect(g, 0.75, -0.69, 0.53, 0.49, 0.05);
    g.fillStyle = wax;
    D.poly(g, [[0.83,-0.40],[1.02,-0.61],[1.21,-0.40],[1.02,-0.27]]);
  } else {
    D.poly(g, [[-1.40,-0.76],[1.40,-0.76],[0,0.13]]);
    g.fillStyle = wax;
    D.ell(g, 0, 0.02, 0.25, 0.23);
  }
  g.scale(0.01, 0.01);
  g.fillStyle = C.ink;
  g.font = 'bold 54px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(addressee ? 'For the owner' : 'Herald', 0, addressee ? 14 : 52);
  g.restore();
}

export function replyPostPrinter(sheet, C, wax) {
  const map = sheet.material.map, original = map.image;
  const binding = mix(wax, C.timber, 0.55);
  let spare;
  return route => {
    if (!route) return;
    // The first lane restores the pristine page each pass, even in a town with no other lanes.
    if (map.image === original) {
      spare ??= original.cloneNode();
      spare.getContext('2d').drawImage(original, 0, 0);
      map.image = spare;
    }
    const canvas = map.image, g = canvas.getContext('2d');
    const { width, height } = sheet.geometry.parameters;
    g.save();
    g.scale(canvas.width / width, canvas.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    route.pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    for (const [ink, span] of [[binding,1.42],[C.path,1.28],[wax,0.98]]) {
      g.strokeStyle = ink;
      g.lineWidth = span;
      g.stroke();
    }
    let travel = 0, next = 0.74;
    for (let i = 1; i < route.pts.length; i++) {
      const [x, z] = route.pts[i - 1], [bx, bz] = route.pts[i];
      const dx = bx - x, dz = bz - z, length = Math.hypot(dx, dz);
      while (length && next <= travel + length) {
        const t = (next - travel) / length;
        g.save();
        g.translate(x + t * dx, z + t * dz);
        g.rotate(Math.atan2(dz, dx));
        g.fillStyle = C.wall;
        D.poly(g, [[-0.36,-0.39],[0.06,-0.33],[0.43,0],[-0.05,0.29],[-0.27,0.22],[0.05,0],[-0.20,-0.13]]);
        g.restore();
        next += 1.56;
      }
      travel += length;
    }
    const marker = t => route.pts[Math.round((route.pts.length - 1) * t)];
    letter(g, ...marker(0.16), false, C, wax);
    letter(g, ...marker(0.87), true, C, wax);
    g.restore();
    map.needsUpdate = true;
  };
}
