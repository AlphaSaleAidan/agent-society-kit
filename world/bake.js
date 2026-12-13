// Baked paper prints (#983 UPDATE 12, lead OK 12-02): the world prints hundreds of paper cards and the ground on the CPU
// at load. A bake run records every print in build order and packs them into WebP atlas pages (bake/); a normal load
// replays them from the atlas (drawImage of a region) instead of printing. Same pixels, a fraction of the time.
// The server only serves a manifest whose input hash matches the current files, so a stale bake is never used.

const PAGE = 4096;

/** Before building: if a fresh bake exists, load its pages and switch the kit to replay. Returns 'replay' | 'live' | 'record'. */
export async function loadBake() {
  if (new URLSearchParams(location.search).has('bake')) { globalThis.__paperBake = { mode: 'record', items: [] }; return 'record'; }
  if (new URLSearchParams(location.search).has('nobake')) return 'live';
  if (!globalThis.__bakeEarly) return 'live';   // ponytail: the kit ships no bake (no bake/ folder, no manifest fetch): print live; a bake run sets __bakeEarly
  const early = await (globalThis.__bakeEarly || null);   // index.html started the download already (UPDATE 32)
  const man = early ? early.m : await fetch('./bake/manifest.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!man || man.stale) return 'live';   // stale or missing: print live this once (the server is rebaking)
  const pages = await Promise.all(man.pages.map((f, i) => (early ? early.pages[i] : fetch('./bake/' + f).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })))).catch(() => null);
  if (!pages) return 'live';   // 12-03: an atlas that fails to load must never stop the town: print live instead
  const cut = ([p, x, y, w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(pages[p], x, y, w, h, 0, 0, w, h); return c; };
  globalThis.__paperBake = {
    mode: 'replay', i: 0, items: man.items,
    take(e) {
      if (e.kind === 'card') return { canvas: cut(e.canvas), glow: e.glow ? cut(e.glow) : null, box: e.box, pxPerUnit: e.pxPerUnit, mean: e.mean };
      return cut(e.canvas);
    },
  };
  return 'replay';
}

/** After a record build: pack every print into atlas pages (shelf packing), return { manifest, pages: [dataURL] }. */
export function packBake(hash) {
  const B = globalThis.__paperBake, rects = [];
  const add = (canvas, lossless) => { const r = { canvas, w: canvas.width, h: canvas.height, lossless }; rects.push(r); return r; };
  const items = B.items.map(({ kind, r }) => kind === 'card'
    ? { kind, c: add(r.canvas, false), g: r.glow ? add(r.glow, false) : null, box: r.box, pxPerUnit: r.pxPerUnit, mean: r.mean }
    : { kind, c: add(r, false) });                                   // one lossy class (q 0.72, UPDATE 32)
  const pages = [];                                                   // { lossless, canvas, x, y, rowH }
  for (const lossless of [false, true]) {
    const mine = rects.filter((r) => r.lossless === lossless).sort((a, b) => b.h - a.h);
    let pg = null;
    for (const r of mine) {
      if (!pg || pg.x + r.w > PAGE) { if (pg) { pg.y += pg.rowH; pg.x = 0; pg.rowH = 0; } }
      if (!pg || pg.y + r.h > PAGE) { pg = { lossless, x: 0, y: 0, rowH: 0, used: 0, canvas: document.createElement('canvas') }; pg.canvas.width = PAGE; pg.canvas.height = PAGE; pages.push(pg); }
      pg.canvas.getContext('2d').drawImage(r.canvas, pg.x, pg.y);
      r.at = [pages.indexOf(pg), pg.x, pg.y, r.w, r.h]; pg.used = Math.max(pg.used, pg.y + r.h); pg.usedW = Math.max(pg.usedW || 0, pg.x + r.w);
      pg.x += r.w + 2; pg.rowH = Math.max(pg.rowH, r.h + 2);
    }
  }
  // trim each page to its used height, then encode (lossy WebP for prints, lossless for paper / normals)
  const out = pages.map((pg, i) => { const t = document.createElement('canvas'); t.width = Math.max(2, pg.usedW); t.height = Math.max(2, pg.used); t.getContext('2d').drawImage(pg.canvas, 0, 0);
    return t.toDataURL('image/webp', 0.72); });   // UPDATE 32: 0.9 -> 0.72 roughly halves the atlas; the prints sit in the blur band
  const manifest = { hash, made: new Date().toISOString(), pages: out.map((_, i) => `page-${i}.webp`),
    items: items.map((it) => it.kind === 'card' ? { kind: 'card', canvas: it.c.at, glow: it.g ? it.g.at : null, box: it.box, pxPerUnit: it.pxPerUnit, mean: it.mean } : { kind: it.kind, canvas: it.c.at }) };
  return { manifest, pages: out };
}
