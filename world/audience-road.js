import { draw2, mix, pathLine } from 'papercraft/lib/paperkit-2d.js';

export function audienceRoad(seats) {
  const posts = seats.find(s => s.workspace === 'draft-calendar');
  const booth = seats.find(s => s.workspace === 'audience-booth');
  if (!posts || !booth) return null;
  const start = [posts.x + 3.55 + 2.60, posts.z - 1.8];
  const end = [booth.x + 4.45, booth.z + 0.18];
  if (Math.hypot(start[0] - end[0], start[1] - end[1]) < 4) return null;

  // The published copy leaves the calendar's east gable and arrives at the booth's front slot.
  const east = Math.max(start[0], end[0] + 3.6) + 1.9;
  const landing = end[1] + 1.7;
  if (Math.abs(start[1] - landing) < 2) {
    return pathLine([start, [east, start[1]], [east, landing + 1.6], [end[0], landing], end]);
  }
  return pathLine([start, [east - 0.7, start[1]], [east, start[1] + Math.sign(landing - start[1]) * 0.78],
    [east, landing], [end[0] + 1.55, landing], [end[0] + 0.30, end[1] + 1.12], end]);
}

function ticket(g, reader, C, inks) {
  const cut = [[-0.92,-0.56],[0.92,-0.56],[0.92,-0.20],[0.74,0],[0.92,0.20],[0.92,0.56],
    [-0.92,0.56],[-0.92,0.20],[-0.74,0],[-0.92,-0.20]];
  g.fillStyle = C.timber;
  draw2.poly(g, cut.map(([x, y]) => [x + 0.04, y + 0.09]));
  g.fillStyle = C.path;
  draw2.poly(g, cut);
  g.fillStyle = inks[reader];
  draw2.rect(g, -0.64, -0.42, 0.97, 0.84, 0.08);
  g.fillStyle = C.path;
  if (reader === 0) draw2.ell(g, -0.16, 0, 0.27, 0.27);
  else if (reader === 1) draw2.poly(g, [[-0.16,-0.32],[0.14,0],[-0.16,0.32],[-0.46,0]]);
  else draw2.poly(g, [[-0.16,-0.33],[0.16,0.26],[-0.48,0.26]]);
  g.fillStyle = C.timber;
  for (const y of [-0.42, -0.09, 0.24]) g.fillRect(0.50, y, 0.10, 0.18);
}

export function audienceRoadPrinter(sheet, C, guilds) {
  const map = sheet.material.map, master = map.image;
  const inks = [guilds.social.color, guilds.tools.color, C.gold];
  const binding = mix(inks[0], C.ink, 0.55);
  const { width, height } = sheet.geometry.parameters;
  let copy;
  return route => {
    if (!route) return;
    if (map.image === master) {
      copy ??= master.cloneNode();
      copy.getContext('2d').drawImage(master, 0, 0);
      map.image = copy;
    }
    const g = map.image.getContext('2d');
    g.save();
    g.scale(map.image.width / width, map.image.height / height);
    g.translate(width / 2 - sheet.position.x, height / 2 - sheet.position.z);
    const pts = route.pts;
    g.beginPath();
    pts.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z));
    g.lineJoin = 'round';
    for (const [span, color] of [[1.72, binding], [1.57, C.wall], [1.35, inks[0]]]) {
      g.strokeStyle = color;
      g.lineWidth = span;
      g.stroke();
    }

    const lengths = pts.slice(1).map(([x, z], i) => Math.hypot(x - pts[i][0], z - pts[i][1]));
    const spacing = lengths.reduce((sum, length) => sum + length, 0) / 6;
    let segment = 0, travelled = 0;
    for (const [i, reader] of [0, 1, 0, 2, 1, 0].entries()) {
      const at = (i + 0.5) * spacing;
      while (segment < lengths.length - 1 && travelled + lengths[segment] <= at) travelled += lengths[segment++];
      const [x, z] = pts[segment];
      const dx = pts[segment + 1][0] - x, dz = pts[segment + 1][1] - z;
      const t = (at - travelled) / lengths[segment];
      g.save();
      g.translate(x + dx * t, z + dz * t);
      g.rotate(Math.atan2(dz, dx));
      const size = Math.min(1, spacing / 2.25);
      g.scale(size, size);
      ticket(g, reader, C, inks);
      g.restore();
    }
    g.restore();
    map.needsUpdate = true;
  };
}
