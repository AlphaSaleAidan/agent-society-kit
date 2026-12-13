import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function type(P, text, x, y, size, colour, align = 'center') {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(.01, -.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, colour);
}

export function addCartReceipt(H, C, green, seat, envelope) {
  const press = seat.pivot.getObjectByName('Feedback envelope');
  // The cover is the outermost sheet, hinged in front of both repair tickets.
  const cover = press.children.at(-1);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: .022, edgeWidth: .018, pxPerUnit: 128 };
  const ink = mix(green, C.ink, .70);
  const slip = makeCard([[-2.40,.10],[-2.29,0],[2.28,0],[2.40,.12],[2.40,1.95],
    [2.30,2.03],[-2.30,2.03],[-2.40,1.93]], {
    ...stock, seed: 18300, folds: [], paint(P) {
      P.fill(C.path);
      P.layer(g => D.rect(g,-2.30,.13,1.88,1.78,.12), C.plaza);
      P.layer(g => D.rect(g,-2.30,.13,1.88,.48,.10), ink);
      type(P,'After reload',-1.36,.37,29,C.path);
      P.layer(g => {
        for (let i = 0; i < 7; i++) g.fillRect(-.29,.14+i*.26,.055,.13);
      }, C.timber);
      for (const [label, price, y] of [['2 spools','4¢',1.58],['Postage','1¢',1.04]]) {
        type(P,label,-.07,y,35,ink,'left');
        type(P,price,2.15,y,38,ink,'right');
      }
      P.layer(g => D.rect(g,-.12,.12,2.37,.61,.10), green);
      type(P,'Total',.03,.42,39,C.path,'left');
      type(P,'5¢',2.13,.42,46,C.path,'right');
    },
  });
  slip.name = 'Reloaded cart receipt';
  slip.rotation.x = Math.PI;
  slip.position.set(0,2.14,-.046);
  cover.position.z += .045; // room for the two extra plies with the envelope shut
  cover.add(slip);

  const spoolDie = [[-.38,0],[.38,0],[.39,.17],[.27,.24],[.27,.85],
    [.39,.94],[.37,1.09],[-.37,1.09],[-.39,.94],[-.27,.85],[-.27,.24],[-.39,.17]];
  const spools = [green, C.gold].map((colour, i) => {
    const spool = makeCard(spoolDie, {
      ...stock, seed: 18301+i, folds: ['bottom'], back: 'mirror', paint(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-.32,.19,.64,.73,.08), colour);
        P.layer(g => {
          for (const y of [.30,.49,.68]) {
            D.poly(g,[[-.30,y],[.30,y+.10],[.30,y+.17],[-.30,y+.07]]);
          }
        }, mix(colour,C.wall,.64));
        P.layer(g => D.ell(g,0,.98,.20,.05), ink);
      },
    });
    spool.name = i ? 'Ochre spool' : 'Green spool';
    spool.position.set(-1.81+i*.89,.70,.029);
    slip.add(spool);
    return spool;
  });

  let lastAngle;
  function pose() {
    if (lastAngle === cover.rotation.x) return;
    lastAngle = cover.rotation.x;
    spools.forEach((spool, i) => {
      spool.rotation.x = .89 * H.THREE.MathUtils.smoothstep(cover.rotation.x,.29+i*.12,1.49+i*.08);
    });
  }
  const figure = seat.pivot.children[0], fold = figure.userData.follow;
  figure.userData.follow = p => { fold(p); pose(); };
  let open = false;
  return {
    flip(reduced) {
      const reading = envelope.flip(reduced);
      open = !open;
      pose();
      return open ? 'Both spools stay in the sample cart after reload. Four cents for thread and one for postage make five.' : reading;
    },
    step(dt) { envelope.step(dt); pose(); },
    reset() {
      if (open) envelope.flip(true);
      else envelope.step(2);
      open = false;
      pose();
    },
  };
}
