import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const width = 2.62, height = 2.34;
const rows = [1.53, 1.05, 0.57];

function lettering(g, words, x, y, size, ink, align = 'center', maxWidth = 220) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = ink;
  g.fillText(words, 0, 0, maxWidth);
  g.restore();
}

export function addReplyIndex(H, C, wax, seat, envelope) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.036, edgeWidth: 0.025, pxPerUnit: 112 };
  const binding = mix(wax, C.ink, 0.50);
  // Each leaf hangs from its right edge. The right leaf is stitched to the envelope.
  const leaves = [0, 1].map(side => {
    const outer = side === 0 ? 0.16 : 0;
    const card = makeCard([[-width,0],[0,0],[0,height],[-width + outer,height],[-width,height - 0.16]], {
      ...stock, seed: 13210 + side, folds: side ? ['left','right'] : ['right'], paint(P) {
        P.fill(binding);
        P.layer(g => D.rect(g,-width + 0.09,0.09,width - 0.18,height - 0.18,0.10), C.gold);
        P.layer(g => D.rect(g,-width + 0.14,0.14,width - 0.28,height - 0.28,0.08), C.wall);
        P.layer(g => D.rect(g,-width + 0.19,1.80,width - 0.38,0.36,0.06), wax);
        for (const y of rows) {
          P.layer(g => D.rect(g,-width + 0.18,y - 0.20,width - 0.36,0.40,0.055), C.path);
          P.layer(g => D.poly(g,[[-width+0.24,y+0.13],[-width+0.59,y+0.13],
            [-width+0.59,y-0.13],[-width+0.42,y-0.07],[-width+0.24,y-0.13]]), binding);
        }
      },
    });
    const map = card.material[0].map, blank = map.image;
    const copy = document.createElement('canvas');
    copy.width = blank.width;
    copy.height = blank.height;
    map.image = copy;
    return { card, map, blank, g: copy.getContext('2d') };
  });
  const [left, right] = leaves.map(leaf => leaf.card);
  left.name = 'Reply index · first leaf';
  right.name = 'Reply index · second leaf';
  right.position.set(-1.80, 0, 0);
  envelope.face.add(right);
  left.position.x = -width;
  right.add(left);

  let orders = null, page = 0;
  function print() {
    leaves.forEach(({ card, map, blank, g }, side) => {
      const { x0, y1, w, h } = card.userData.card.box;
      g.drawImage(blank, 0, 0);
      g.save();
      g.scale(g.canvas.width / w, -g.canvas.height / h);
      g.translate(-x0, -y1);
      const total = orders?.length;
      const heading = total == null ? 'Board offline' : total + (total === 1 ? ' letter' : ' letters');
      lettering(g, side ? heading : 'Reply index', -width / 2, 1.98, 29, C.path);
      rows.forEach((y, row) => {
        const i = page * 6 + side * 3 + row, name = orders?.[i];
        if (!name) return;
        lettering(g, String(i + 1), -width + 0.41, y + 0.025, 20, C.path, 'center', 30);
        const label = name.length <= 12 ? name : name.slice(0,5) + '…' + name.slice(-5);
        lettering(g, label, -width + 0.67, y, Math.min(30, 270 / label.length), C.ink, 'left', 174);
      });
      if (total > 6) lettering(g, side ? 'Turn page ›' : (page + 1) + ' / ' + Math.ceil(total / 6),
        -width / 2, 0.23, 21, binding);
      g.restore();
      map.needsUpdate = true;
    });
  }
  let lastRise;
  function pose() {
    if (seat.p === lastRise) return;
    lastRise = seat.p;
    const rise = H.THREE.MathUtils.smoothstep(seat.p, 0, 1);
    right.rotation.y = 0.25 * rise;
    left.rotation.y = -0.48 * rise;
  }
  print();
  pose();
  return {
    root: right, pose,
    update(board) {
      let next = null;
      if (board?.source === 'live' && Array.isArray(board.events)) {
        const waiting = new Set();
        for (const e of board.events) {
          if (e?.type !== 'order.state' || typeof e.order !== 'string' || !e.order || !e.to) continue;
          if (e.to === 'waiting-owner') waiting.add(e.order);
          else waiting.delete(e.order);
        }
        next = [...waiting];
      }
      if (next === orders || (next && orders && next.length === orders.length && next.every((v,i) => v === orders[i]))) return;
      orders = next;
      page = Math.min(page, Math.max(0, Math.ceil((orders?.length || 0) / 6) - 1));
      print();
    },
    read(mesh, point) {
      if (!orders) return 'The reply index is waiting for the live board.';
      if (!orders.length) return 'No order on the recent board awaits the owner.';
      const y = mesh.worldToLocal(point.clone()).y;
      const row = rows.findIndex(center => Math.abs(center - y) <= 0.23);
      const i = page * 6 + (mesh === left ? 0 : 3) + row;
      if (row >= 0 && orders[i]) return 'Letter ' + (i + 1) + ' of ' + orders.length + ' · ' + orders[i] + ' awaits the owner’s reply.';
      if (orders.length > 6 && mesh === right && y < 0.36) {
        page = (page + 1) % Math.ceil(orders.length / 6);
        print();
      }
      return 'Reply index · ' + (page * 6 + 1) + '–' + Math.min(page * 6 + 6, orders.length) +
        ' of ' + orders.length + '. Tap a name to read the full order ID.';
    },
  };
}
