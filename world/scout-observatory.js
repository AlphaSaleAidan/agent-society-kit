import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function legend(P, text, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

export function addScoutObservatory(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 72 };
  const night = mix(blue, C.ink, 0.62);
  const plan = [[0,0],[3.2,0],[4.1,-0.9],[4.1,-2],[3.2,-2.9],[0,-2.9],[-0.9,-2],[-0.9,-0.9]];
  function siding(P) {
    const w = P.box.w;
    P.fill(blue);
    P.layer(g => {
      g.fillRect(0, 0.12, w, 0.24);
      g.fillRect(0, 2.29, w, 0.36);
    }, night);
    P.layer(g => g.fillRect(0, 2.46, w, 0.10), C.gold);
  }
  function windowBay(P) {
    const cx = P.box.w / 2;
    siding(P);
    P.layer(g => D.rect(g, cx - 0.43, 0.83, 0.86, 1.19, 0.35), night);
    P.layer(g => D.rect(g, cx - 0.30, 0.97, 0.60, 0.91, 0.25), C.window);
    P.layer(g => g.fillRect(cx - 0.31, 1.22, 0.62, 0.12), night);
  }
  const tower = prismFold(plan, { ...stock, print: stock, h: 2.72, seed: 3720,
    paints: {
      wall: [P => {
        siding(P);
        P.layer(g => D.rect(g, 0.14, 0.48, 2.92, 1.74, 0.16), night);
        P.layer(g => D.rect(g, 0.29, 0.64, 2.62, 1.40, 0.07), C.path);
        legend(P, 'Changelog', 1.60, 1.54, 44, night);
        P.layer(g => g.fillRect(0.40, 0.86, 2.40, 0.49), mix(C.gold, C.wall, 0.54));
        legend(P, '+ CSV export', 1.60, 0.97, 34, C.ink);
      }, windowBay, siding, windowBay, siding, windowBay, siding, windowBay],
      roof(P) {
        P.fill(night);
        P.layer(g => D.ell(g, 0, 1.45, 1.43, 1.27), C.gold);
        P.layer(g => D.ell(g, 0, 1.45, 1.28, 1.12), blue);
        P.layer(g => {
          for (let i = 0; i < 8; i++) {
            g.save(); g.translate(0, 1.45); g.rotate(i * Math.PI / 4);
            D.poly(g, [[-0.09,0.95],[0,0.68],[0.09,0.95]]);
            g.restore();
          }
        }, C.path);
      },
    },
  });
  tower.name = 'Tool Scout observatory';
  tower.position.x = 3.6;
  seat.group.rotation.y = 0.10;
  seat.pivot.add(tower);

  const mount = new H.THREE.Group();
  mount.rotation.y = -0.40;
  tower.userData.top.add(mount);
  const fork = makeCard([[-0.96,0],[0.96,0],[0.74,0.27],[0.43,0.40],
    [0.34,1.29],[0.19,1.47],[-0.16,1.47],[-0.36,1.28],[-0.49,0.40],[-0.79,0.26]], {
    ...stock, seed: 3790, paint(P) {
      P.fill(night);
      P.layer(g => g.fillRect(-0.78, 0.10, 1.56, 0.13), C.gold);
      P.layer(g => D.ell(g, 0, 1.20, 0.23, 0.23), C.gold);
      P.layer(g => D.ell(g, 0, 1.20, 0.10, 0.10), C.timber);
    },
  });
  mount.add(fork);
  const barrel = new H.THREE.Group();
  barrel.position.set(0, 1.20, -stock.thickness);
  barrel.rotation.z = -1.18;
  fork.add(barrel);

  // Each sleeve is an octagonal paper tube. Their centre lines meet when the tubes open.
  const sleeves = [
    { foot: -1.89, length: 0.76, r: 0.29, ink: C.timber },
    { foot: -1.13, length: 1.79, r: 0.43, ink: blue },
    { foot: 0.66, length: 1.13, r: 0.58, ink: C.gold },
  ].map(({ foot, length, r, ink }, i) => {
    const octagon = Array.from({ length: 8 }, (_, j) => {
      const a = (j - 0.5) * Math.PI / 4;
      return [r * Math.sin(a), r * Math.cos(a)];
    });
    const tube = prismFold(octagon, { ...stock, print: stock, seed: 3800 + i * 120,
      h: length, roof: i === 2 ? 'flat' : 'none',
      paints: {
        wall(P) {
          P.fill(ink);
          P.layer(g => g.fillRect(0, 0.09, P.box.w, 0.15), night);
          P.layer(g => g.fillRect(0, length - 0.21, P.box.w, 0.10), C.path);
        },
        roof(P) {
          const cy = r * Math.cos(Math.PI / 8);
          P.fill(night);
          P.layer(g => D.ell(g, 0, cy, 0.42, 0.42), blue);
          P.layer(g => D.poly(g, [[-0.26,cy],[0,cy+0.30],[0.26,cy],[0,cy-0.30]]), C.path);
          P.layer(g => D.ell(g, 0, cy, 0.11, 0.11), night);
        },
      },
    });
    tube.position.y = foot;
    barrel.add(tube);
    return { tube, r };
  });

  function fold(p) {
    tower.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p, 0.52, 0.94);
    fork.rotation.x = (rise - 1) * Math.PI / 2;
    for (const { tube, r } of sleeves) {
      tube.userData.follow(rise);
      tube.position.z = (r - 0.43) * Math.cos(Math.PI / 8) * rise;
    }
  }
  seat.pivot.children[0].userData.follow = fold;
  fold(seat.p);
}
