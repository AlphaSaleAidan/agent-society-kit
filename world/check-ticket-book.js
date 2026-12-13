import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(g, words, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(words, 0, 0, width);
  g.restore();
}

function ticketLines(name) {
  const chars = Array.from(name);
  if (chars.length <= 12) return [name];
  if (chars.length > 24) return [chars.slice(0, 11).join('') + '…', chars.slice(-11).join('')];
  let split = Math.ceil(chars.length / 2);
  for (let i = Math.max(1, chars.length - 12); i <= 12; i++) {
    if (/[\s/_-]/.test(chars[i - 1])) { split = i; break; }
  }
  return [chars.slice(0, split).join('').trim(), chars.slice(split).join('').trim()];
}

export function addCheckTicketBook(H, C, red, seat) {
  const ink = mix(red, C.ink, 0.66);
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 110, thickness: 0.032, edgeWidth: 0.025 };
  const cover = makeCard([[-2,0],[2,0],[2,1.74],[1.84,1.90],[0.98,1.90],
    [0.78,2.22],[-1.71,2.22],[-2,1.93]], {
    ...stock, seed: 15010, paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g,-1.89,0.08,3.78,1.66,0.09), red);
      P.layer(g => type(g,'Check queue',-0.42,1.95,37,222), C.path);
      P.layer(g => g.fillRect(-0.09,0.08,0.18,1.58), C.gold);
    },
  });
  cover.name = 'Grader’s queue ticket book';
  cover.position.set(-6.99,0.025,0.20);
  seat.pivot.add(cover);

  const tickets = [-1, 1].map((side, i) => {
    const page = makeCard([[-0.88,0],[0.88,0],[0.88,1.41],[0.72,1.57],[-0.88,1.57]], {
      ...stock, seed: 15011+i, folds: [], paint(P) {
        P.fill(C.wall);
        P.layer(g => D.rect(g,-0.81,0.24,1.62,0.84,0.06), C.path);
        P.layer(g => D.rect(g,-0.78,1.14,1.56,0.33,0.05), ink);
        P.layer(g => {
          for (let j=0; j<6; j++) g.fillRect(-0.73+j*0.27,0.11,0.13,0.05);
        }, red);
      },
    });
    cover.add(page);
    page.position.set(side*0.95,0.12,0.05);
    const map = page.material[0].map, blank = map.image;
    const copy = blank.cloneNode();
    const g = copy.getContext('2d');
    map.image = copy;
    const { x0, y1, w, h } = page.userData.card.box;
    return {
      page,
      index: 0,
      print(name, place, index) {
        this.index = index;
        g.drawImage(blank,0,0);
        g.save();
        g.scale(copy.width/w,-copy.height/h);
        g.translate(-x0,-y1);
        g.fillStyle = C.path;
        type(g,place,0,1.31,27,143);
        g.fillStyle = ink;
        const rows = ticketLines(name);
        rows.forEach((line,i) => type(g,line,0,rows.length === 1 ? 0.68 : 0.84-i*0.35,34,151));
        g.restore();
        map.needsUpdate = true;
      },
    };
  });

  const dividerPrint = side => P => {
    P.fill(red);
    P.layer(g => D.rect(g,side*0.94-0.77,0.16,1.54,1.27,0.14), ink);
    P.layer(g => D.ell(g,side*0.94,1.06,0.29,0.29), C.gold);
    P.layer(g => D.poly(g,[[side*1.07,1.20],[side*0.78,1.06],[side*1.07,0.92]]), ink);
    P.layer(g => type(g,'Turn',side*0.94,0.57,39,119), C.path);
  };
  const divider = makeCard([[0,0],[1.69,0],[1.87,0.18],[1.87,1.43],[1.70,1.59],[0,1.59]], {
    ...stock, seed: 15013, folds: ['left'], backRes: 1, paint: dividerPrint(1), back: dividerPrint(-1),
  });
  divider.name = 'Turn the queue ticket';
  divider.position.set(0,0.11,0.101);
  cover.add(divider);
  const spring = new FlapSpring({ size: 0.34 });
  let names = null, index = 0;
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  function pose() {
    divider.rotation.y = -Math.PI * Math.max(0,Math.min(1,spring.p));
    H.renderer.shadowMap.needsUpdate = true;
  }
  figure.userData.follow = p => {
    follow(p);
    cover.rotation.x = -0.50 * H.THREE.MathUtils.smoothstep(p,0.42,1);
  };
  figure.userData.follow(seat.p);
  function print(ticket, i) {
    tickets[ticket].print(names?.[i] ?? (names ? 'Tray clear' : 'No board'),
      names?.length ? (i+1) + ' of ' + names.length : 'Ready to check', i);
  }
  function refresh() {
    print(spring.target,index);
    print(1-spring.target,names?.length ? (index+1)%names.length : 0);
  }
  refresh();
  return {
    cover,
    update(waiting) {
      const next = waiting && [...waiting];
      if (next === names || (next && names && next.length === names.length && next.every((v,i) => v === names[i]))) return;
      const current = names?.[index];
      names = next;
      index = Math.max(0,names?.indexOf(current) ?? 0);
      refresh();
    },
    read(mesh,reduced) {
      if (!names) return 'The ticket book is waiting for the live board.';
      if (!names.length) return 'No order on the recent board is ready for check.';
      if (mesh === divider && names.length > 1) {
        index = (index+1)%names.length;
        const side = 1-spring.target;
        print(side,index);
        if (reduced) spring.reset(side); else spring.set(side);
        pose();
      }
      const selected = tickets.find(ticket => ticket.page === mesh)?.index ?? index;
      return 'Ready for check · ' + (selected+1) + ' of ' + names.length + ' · ' + names[selected];
    },
    step(dt) { if (!spring.atRest) { spring.step(dt); pose(); } },
    reset() { spring.reset(); index = 0; refresh(); pose(); },
  };
}
