import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addBridgeWorkshop(H, C, guilds, seat) {
  const red = guilds.grader.color, water = guilds.studio.color;
  const dark = mix(red, C.ink, 0.62);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.032, pxPerUnit: 80 };
  const near = 0.83, far = 3.15;
  const table = platform({ ...stock, print: stock, w: 5.6, d: 3.95, h: 1.38, seed: 6590,
    facePts: [[-2.8,0],[-2.31,0],[-2.12,0.4],[2.12,0.4],[2.31,0],[2.8,0],[2.8,1.38],[-2.8,1.38]],
    paints: {
      face(P) {
        P.fill(red);
        P.layer(g => D.rect(g, -2.48, 0.47, 4.96, 0.80, 0.13), dark);
        lettering(P, 'Bridge contest', 0, 0.88, 51, C.path);
        P.layer(g => { for (const x of [-2.27,2.27]) D.ell(g, x, 0.88, 0.09, 0.09); }, C.gold);
      },
      deck(P) {
        P.fill(C.green);
        P.layer(g => g.fillRect(-2.8, near - 0.08, 5.6, far - near + 0.16), C.stone);
        P.layer(g => g.fillRect(-2.8, near, 5.6, far - near), water);
        P.layer(g => {
          for (const [x,y] of [[-2.48,2.4],[-1.78,1.52],[-0.57,2.77],[-0.36,1.90],[1.0,2.36],[2.08,1.46]]) {
            D.poly(g, [[x,y],[x+0.22,y+0.09],[x+0.66,y+0.07],[x+0.40,y-0.05]]);
          }
        }, mix(water, C.path, 0.63));
        P.layer(g => {
          for (const x of [-1.3,1.3]) {
            D.rect(g, x-0.86, near-0.32, 1.72, 0.32, 0.05);
            D.rect(g, x-0.86, far, 1.72, 0.36, 0.05);
          }
        }, C.wall);
        lettering(P, 'Tap to test both spans', 0, 0.28, 33, C.ink);
      },
      support(P) {
        P.fill(dark);
        P.layer(g => g.fillRect(-2.5, -0.53, 5, 0.19), C.gold);
      },
    },
  });
  table.name = 'Competition bridge workshop';
  table.position.x = 3.72;
  seat.group.rotation.y = 0;
  seat.pivot.add(table);

  const decks = ['A', 'B'].map((entry, i) => {
    const length = i ? 2.63 : 1.64;
    const planks = i ? 5 : 3;
    const pitch = length / planks;
    const deck = makeCard([[-0.77,0],[0.77,0],[0.77,length-0.12],[0.65,length],[-0.65,length],[-0.77,length-0.12]], {
      ...stock, seed: 6600 + i, paint(P) {
        P.fill(dark);
        P.layer(g => {
          for (let n = 0; n < planks; n++) D.rect(g, -0.66, n*pitch+0.05, 1.32, pitch-0.09, 0.05);
        }, i ? C.wall : C.stone);
        P.layer(g => D.ell(g, 0, length*0.50, 0.38, 0.38), red);
        lettering(P, entry, 0, length*0.50, 48, C.path);
      },
    });
    deck.name = 'Entry ' + entry;
    deck.position.set(i ? 1.30 : -1.30, stock.thickness, -near);
    table.userData.deck.add(deck);

    // Each parapet shares its long crease with the deck. The openings go through the stock.
    const rails = [-1,1].map(side => {
      const height = i ? 0.51 : 0.28;
      const outline = [[0,0],[height*0.52,0],[height,0.20],[height,length-0.20],[height*0.52,length],[0,length]];
      const holes = i ? Array.from({ length: 3 }, (_, n) => {
        const y = 0.16 + n*0.80;
        return [[0.11,y],[0.11,y+0.69],[0.39,y+0.34]];
      }) : [];
      const rail = makeCard(outline, { ...stock, holes, seed: 6610+i, folds: ['left'], back: 'mirror', paint(P) {
        P.fill(i ? red : C.timber);
        P.layer(g => g.fillRect(height-0.11, 0.2, 0.08, length-0.4), C.gold);
        P.layer(g => { for (const y of [0.18,length-0.18]) D.ell(g, 0.14, y, 0.065, 0.065); }, C.wall);
      } });
      rail.position.set(side*0.75, 0, stock.thickness);
      deck.add(rail);
      return rail;
    });
    return { deck, rails };
  });

  let progress = 0, target = 0;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    table.userData.follow(p);
    const rise = smooth(p, 0.32, 0.96);
    decks.forEach(({ deck, rails }, i) => {
      const lower = smooth(progress, i*0.08, 0.92+i*0.08);
      deck.rotation.x = -Math.PI/2 + 1.18*rise*(1-lower);
      rails.forEach((rail, j) => {
        const opening = rise*(0.72 + 0.28*lower);
        rail.rotation.y = j ? -Math.PI + opening*Math.PI/2 : -opening*Math.PI/2;
      });
    });
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Two builders, one brief. A stops in the creek. B lands on the far bank.'
        : 'Both entries are up. The brief for each builder is to span the same creek.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target-progress) * Math.min(dt/0.64, Math.abs(target-progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
