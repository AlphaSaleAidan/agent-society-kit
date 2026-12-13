import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letter(g, word, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 0, 0);
  g.restore();
}

export function addProofFolio(H, C, red, seat) {
  const tray = seat.pivot.getObjectByName('Blind proof tray');
  const binding = mix(red, C.ink, 0.58);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.024, pxPerUnit: 110, edgeWidth: 0.018, folds: [] };
  const plate = makeCard([[-1.83,0.18],[-1.70,0.09],[1.69,0.09],[1.83,0.22],
    [1.83,1.23],[1.69,1.35],[-1.68,1.35],[-1.83,1.20]], {
    ...stock, seed: 9960, paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g,-1.70,0.20,3.40,1.04,0.12), C.gold);
      P.layer(g => D.rect(g,-1.63,0.27,3.26,0.90,0.08), C.path);
      P.layer(g => D.rect(g,0.20,0.22,1.42,0.98,0.08), binding);
      P.layer(g => letter(g,'PROOFS',-0.72,0.61,39), binding);
      // Three stacked anonymous slips form the binder's crest.
      for (const [x,y,ink] of [[-0.90,0.85,C.gold],[-0.83,0.89,red],[-0.76,0.93,binding]]) {
        P.layer(g => D.poly(g,[[x,y],[x+0.39,y],[x+0.39,y+0.13],[x+0.32,y+0.20],[x,y+0.20]]), ink);
      }
    },
  });
  plate.name = 'Blind proof folio';
  plate.position.z = 0.065;
  tray.add(plate);

  const upper = [[-0.30,0.012],[0.30,0.012],[0.30,0.35],[0.23,0.42],[-0.25,0.42],[-0.30,0.37]];
  const lower = [[-0.30,-0.012],[-0.30,-0.35],[-0.23,-0.42],[0.25,-0.42],[0.30,-0.37],[0.30,-0.012]];
  const outline = [...lower.slice(1,-1), ...upper.slice(2)];
  const inks = new Map();
  for (const glyph of '0123456789–+') {
    const top = makeCard(outline, { ...stock, geomPts: upper, seed: 9961, paint(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g,-0.26,-0.37,0.52,0.74,0.035), C.path);
      P.layer(g => letter(g,glyph,0,-0.025,75), binding);
    } });
    inks.set(glyph, top.material);
    top.geometry.dispose();
  }

  function register(x) {
    const leaf = (shape, z) => {
      const card = makeCard(outline, { ...stock, geomPts: shape, materials: inks.get('–') });
      card.position.set(x,0.71,z);
      plate.add(card);
      return card;
    };
    const top = leaf(upper,0.030), bottom = leaf(lower,0.030);
    const outgoing = leaf(upper,0.080), incoming = leaf(lower,0.080);
    const spring = new FlapSpring({ p: 1, size: 0.22 });
    let glyph = '–';
    outgoing.visible = incoming.visible = false;
    return {
      turn(next, instant) {
        if (glyph === next) return;
        outgoing.material = bottom.material = inks.get(glyph);
        top.material = incoming.material = inks.get(next);
        outgoing.visible = !instant;
        incoming.visible = false;
        outgoing.rotation.x = 0;
        incoming.rotation.x = -Math.PI;
        glyph = next;
        spring.reset(instant ? 1 : 0);
        if (instant) bottom.material = top.material;
        else spring.set(1);
      },
      step(dt) {
        if (spring.atRest) return false;
        const angle = Math.min(1, spring.step(dt)) * Math.PI;
        outgoing.rotation.x = angle;
        incoming.rotation.x = angle - Math.PI;
        outgoing.visible = angle < Math.PI / 2;
        incoming.visible = !outgoing.visible && angle < Math.PI;
        if (angle === Math.PI) {
          bottom.material = top.material;
          spring.reset(1);
        }
        return true;
      },
    };
  }
  const digits = [register(0.58), register(1.24)];
  let count = null;
  return {
    show(next, reduced) {
      if (next === count) return;
      const mark = next === null ? '––' : next > 99 ? '++' : String(next).padStart(2,'0');
      digits.forEach((digit, i) => digit.turn(mark[i], reduced || count === null || next === null));
      count = next;
      H.renderer.shadowMap.needsUpdate = true;
    },
    step(dt) {
      for (const digit of digits) if (digit.step(dt)) H.renderer.shadowMap.needsUpdate = true;
    },
    reading() {
      if (count === null) return 'The proof tally is waiting for the live board.';
      return count + (count === 1 ? ' order is' : ' orders are') + ' ready for check on the recent board.';
    },
  };
}
