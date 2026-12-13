import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addLockdownCrossing(H, C, guilds, seat) {
  const blue = guilds.sheriff.color, rust = guilds.grader.color;
  const shade = mix(blue, C.ink, 0.45);
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, pxPerUnit: 84, thickness: 0.045, edgeWidth: 0.032 };

  function lettering(P, words, x, y, size, ink) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillText(words, 0, 0);
      g.restore();
    }, ink);
  }

  const cabin = prismFold([[0,0],[2.8,0],[2.8,-1.5],[0,-1.5]], {
    ...stock, print: stock, seed: 9800, h: 2.35, roof: 'pyramid', roofH: 0.94,
    paints: {
      wall(P) {
        const w = P.box.w;
        P.fill(blue);
        P.layer(g => D.rect(g, 0.12, 0.16, w - 0.24, 1.98, 0.09), shade);
        P.layer(g => D.rect(g, 0.24, 1.41, w - 0.48, 0.58, 0.17), C.wall);
        if (w > 2) lettering(P, 'Merge crossing', w / 2, 1.70, 29, shade);
        else P.layer(g => g.fillRect(w / 2 - 0.07, 1.40, 0.14, 0.61), C.timber);
        P.layer(g => g.fillRect(0, 2.16, w, 0.14), C.gold);
      },
      roof(P) {
        const { w, h } = P.box;
        P.fill(blue);
        P.layer(g => D.poly(g, [[0.20,0.14],[w*0.49,h*0.84],[w*0.39,0.14]]), C.gold);
        P.layer(g => D.poly(g, [[w*0.46,0.14],[w*0.51,h*0.80],[w*0.79,0.14]]), C.wall);
        P.layer(g => g.fillRect(0, 0, w, 0.12), shade);
      },
    },
  });
  cabin.name = 'Merge crossing';
  cabin.position.x = 2.33;
  seat.group.rotation.y = 0;
  seat.pivot.add(cabin);

  function envelope(x, label, ink, key) {
    const card = makeCard([[-0.57,0],[0.57,0],[0.57,0.85],[0.42,1.03],[-0.46,1.03],[-0.57,0.92]], {
      ...stock, seed: key ? 9842 : 9843, folds: [], paint(P) {
        P.fill(C.wall);
        P.layer(g => D.poly(g,[[-0.57,0.13],[0,0.49],[0.57,0.13],[0.57,0.74],[0,0.54],[-0.57,0.74]]), ink);
        P.layer(g => D.rect(g,-0.51,0.10,1.02,0.31,0.055), C.plaza);
        lettering(P, label, 0, 0.25, 24, C.ink);
        if (key) {
          P.layer(g => {
            D.ell(g,-0.20,0.77,0.16,0.16);
            g.fillRect(-0.15,0.70,0.47,0.12);
            g.fillRect(0.19,0.62,0.1,0.11);
          }, C.ink);
          P.layer(g => D.ell(g,-0.20,0.77,0.065,0.065), C.gold);
        } else {
          P.layer(g => D.poly(g,[[-0.33,0.69],[-0.20,0.83],[-0.07,0.70],[0.23,0.94],[0.34,0.79],[-0.08,0.48]]), C.timber);
        }
      },
    });
    card.position.set(x,0.24,0.082);
    card.name = label + ' envelope';
    cabin.add(card);
    return card;
  }
  const keyMail = envelope(-0.68, 'Owner', blue, true);
  const repairMail = envelope(0.53, 'Hotfix', rust, false);

  const boom = makeCard([[-0.43,-0.22],[0.28,-0.22],[2.98,-0.15],[3.11,0],[2.98,0.15],[0.28,0.22],[-0.43,0.22],[-0.52,0]], {
    ...stock, seed: 9844, folds: [], paint(P) {
      P.fill(C.wall);
      for (const x of [0.36,1.04,1.72,2.40]) {
        P.layer(g => D.poly(g,[[x,-0.23],[x+0.28,-0.23],[x+0.51,0.23],[x+0.23,0.23]]), rust);
      }
      P.layer(g => D.ell(g,0,0,0.20,0.20), shade);
      P.layer(g => D.ell(g,0,0,0.105,0.105), C.gold);
    },
  });
  boom.name = 'Striped barrier';
  boom.position.set(1.33,1.35,0.19);
  cabin.add(boom);

  const stop = prismFold([[0,0],[0.48,0],[0.48,-0.53],[0,-0.53]], {
    ...stock, print: stock, h: 1.17, seed: 9850,
    paints: {
      wall(P) {
        P.fill(blue);
        P.layer(g => g.fillRect(0,0.77,P.box.w,0.24), C.plaza);
        P.layer(g => g.fillRect(0,0.13,P.box.w,0.15), C.gold);
      },
      roof(P) { P.fill(C.timber); P.layer(g => D.rect(g,-0.18,0.06,0.36,0.41,0.06), C.gold); },
    },
  });
  stop.position.set(4.22,0,0.42);
  cabin.add(stop);

  const spring = new FlapSpring({ p: 1, size: 0.48 });
  let paused = false;
  function pose(p) {
    cabin.userData.follow(p);
    stop.userData.follow(p);
    boom.rotation.z = 1.12 * spring.p * H.THREE.MathUtils.smoothstep(p, 0.30, 0.90);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    select(mesh, reduced) {
      for (let o = mesh; o; o = o.parent) {
        if (o === keyMail) return 'The owner receives the request to rotate the affected keys.';
        if (o === repairMail) return 'The hotfix lane receives the repair slip for the affected system.';
      }
      paused = !paused;
      if (reduced) spring.reset(Number(!paused));
      else spring.set(Number(!paused));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return paused ? 'Practice lockdown. Merges pause on the affected system. Tap either envelope to follow its errand.'
        : 'The practice gate is open again. Tap the striped arm to try a lockdown.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
