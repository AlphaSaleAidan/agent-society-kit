// The world's tiny server: serves world/ as static files, /flow/ (the flow map), /theme/ (the active theme folder),
// /config.json (what this server allows), GET /api/board (the society ledger, read-only), and, only when
// SOCIETY_GOD_KEY is set, POST /api/world (the god's edits, saved to world/world.json). Run: node world/server.mjs [port]
// Env: SOCIETY_LEDGER_DIR (default $SOCIETY_HOME/ledger, else ~/.agent-society/ledger), SOCIETY_THEME_DIR (default
// world/themes/default), SOCIETY_GOD_KEY (off by default), SOCIETY_HITOGAMI_DIR (his chat; needs oracle.py and the key).
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, renameSync, readdirSync, existsSync, statSync } from 'node:fs';
import { brotliCompressSync, gzipSync, constants as Z } from 'node:zlib';
import { join, extname, normalize, resolve, sep } from 'node:path';
import { homedir } from 'node:os';
import { spawn } from 'node:child_process';

const ROOT = new URL('.', import.meta.url).pathname, PORT = +process.argv[2] || 8761;
const LEDGER_DIR = process.env.SOCIETY_LEDGER_DIR || join(process.env.SOCIETY_HOME || join(homedir(), '.agent-society'), 'ledger');
const FLOW = resolve(ROOT, '../flow') + sep, THEME = resolve(process.env.SOCIETY_THEME_DIR || join(ROOT, 'themes/default')) + sep;
// the god's tools are off unless SOCIETY_GOD_KEY is set (the link carries it in its #fragment, so it never reaches a log);
// his chat also needs his own folder with oracle.py (not shipped: it runs on its owner's model keys)
const KEY = process.env.SOCIETY_GOD_KEY || '', HG = process.env.SOCIETY_HITOGAMI_DIR || '';
const GOD = KEY.length >= 8, CHAT = GOD && !!HG && existsSync(join(HG, 'oracle.py'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

export function validWorld(w) {
  if (!w || w.version !== 1 || typeof w.guilds !== 'object' || !Array.isArray(w.halls) || !Array.isArray(w.seats)) return 'bad shape';
  if (w.halls.length > 60 || w.seats.length > 400) return 'too many pieces';
  const num = (v) => Number.isFinite(v) && Math.abs(v) < 80, str = (v) => typeof v === 'string' && v.length > 0 && v.length < 80;
  for (const h of w.halls) if (!str(h.id) || !w.guilds[h.guild] || !num(h.x) || !num(h.z)) return 'bad hall ' + JSON.stringify(h).slice(0, 80);
  for (const s of w.seats) if (!str(s.id) || !str(s.name) || !w.guilds[s.guild] || !num(s.x) || !num(s.z)) return 'bad seat ' + JSON.stringify(s).slice(0, 80);
  return null;
}

function board() {
  const files = existsSync(LEDGER_DIR) ? readdirSync(LEDGER_DIR).filter((f) => /^ledger-\d+\.jsonl$/.test(f)).sort() : [];
  if (!files.length) return { source: 'empty', note: 'no ledger yet', events: [] };   // a calm, empty town
  const f = join(LEDGER_DIR, files.at(-1)), lines = readFileSync(f, 'utf8').trim().split('\n').slice(-80);
  const events = lines.flatMap((l) => { try { const e = JSON.parse(l); return [{ id: e.id, at: e.at, seat: e.seat, type: e.type, order: e.order, to: e.data?.to ?? null, owner: e.data?.owner ?? null, ask: e.data?.ask ?? null, status: e.data?.status ?? null, score: e.data?.score ?? null }]; } catch { return []; } });
  return { source: 'live', modified: statSync(f).mtime.toISOString(), events };
}

const ZCACHE = new Map(), ASKING = new Set();
const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };

createServer((req, res) => {
  let url; try { url = new URL(req.url, 'http://x'); } catch { return send(res, 400, 'bad path', 'text/plain'); }   // a request for "//" threw here and took the whole server down (12-05)
  // the static CDN copy of the page (Vercel) calls these endpoints across origins; writes still need the god's key
  if (url.pathname.startsWith('/api/')) { res.setHeader('access-control-allow-origin', '*'); res.setHeader('access-control-allow-headers', 'content-type, x-god-key'); res.setHeader('access-control-allow-methods', 'GET, POST'); }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (url.pathname === '/api/board') return send(res, 200, board());
  if (url.pathname === '/config.json') return send(res, 200, { god: GOD, chat: CHAT, board: './api/board' });   // static copies ship config.json instead
  // heaven chat (only when CHAT): read his last words (open); ask him something (the god's key). The oracle's caps apply.
  if (url.pathname === '/api/hito-chat' && CHAT) {
    const f = join(HG, 'chat.jsonl'), rows = existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').slice(-12).flatMap((l) => { try { const e = JSON.parse(l); return [{ at: e.at, kind: e.kind, who: e.who, text: e.text, decision: e.decision, mood: e.mood, say: e.say }]; } catch { return []; } }) : [];
    return send(res, 200, { rows, waiting: ASKING.size });
  }
  if (url.pathname === '/api/ask' && req.method === 'POST' && CHAT) {
    if (req.headers['x-god-key'] !== KEY) return send(res, 403, { error: 'only the key holder may speak to him from here' });
    if (ASKING.size >= 2) return send(res, 429, { error: 'he is still answering' });
    let body = ''; req.on('data', (c) => { body += c; if (body.length > 4000) req.destroy(); });
    req.on('end', () => {
      let text = ''; try { text = String(JSON.parse(body).text || '').slice(0, 1200).trim(); } catch {}
      if (!text) return send(res, 400, { error: 'say something' });
      const id = Date.now().toString(36), p = spawn('python3', [join(HG, 'oracle.py'), 'ask', '--from', 'owner', '--text', text], { stdio: 'ignore', detached: true });
      ASKING.add(id); p.on('exit', () => ASKING.delete(id)); setTimeout(() => ASKING.delete(id), 900e3); p.unref();
      send(res, 202, { queued: id });
    });
    return;
  }
  if (url.pathname === '/api/world' && req.method === 'POST' && GOD) {
    if (req.headers['x-god-key'] !== KEY) return send(res, 403, { error: 'only the god may change the world' });
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 512e3) req.destroy(); });
    req.on('end', () => {
      let w; try { w = JSON.parse(body); } catch { return send(res, 400, { error: 'not json' }); }
      const bad = validWorld(w); if (bad) return send(res, 400, { error: bad });
      const tmp = join(ROOT, 'world.json.tmp');
      writeFileSync(tmp, JSON.stringify(w, null, 1) + '\n'); renameSync(tmp, join(ROOT, 'world.json'));   // atomic: never a half-written world
      send(res, 200, { ok: true, halls: w.halls.length, seats: w.seats.length });
    });
    return;
  }
  if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'off' });
  // /flow/ -> the flow map, /theme/ -> the active theme folder, everything else -> world/
  let path; try { path = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'bad path', 'text/plain'); }
  const [base, rest] = path.startsWith('/flow/') || path === '/flow' ? [FLOW, path.slice(5)] : path.startsWith('/theme/') ? [THEME, path.slice(6)] : [ROOT, path];
  if (base === FLOW && path === '/flow') { res.writeHead(301, { location: '/flow/' }); return res.end(); }
  let p = normalize(join(base, rest)); if (rest.endsWith('/') || rest === '') p = join(p, 'index.html');
  if (!p.startsWith(base) || !existsSync(p) || statSync(p).isDirectory()) return send(res, 404, 'not found', 'text/plain');
  // compressed (brotli, else gzip) and cached: the kit and three never change between deploys of a page, so they keep a
  // day; the page, scene and world.json revalidate by ETag so Hitogami's edits show on the next load
  const type = TYPES[extname(p)] || 'application/octet-stream', st = statSync(p), etag = `"${st.size.toString(36)}-${st.mtimeMs.toString(36)}"`;
  const cache = /\/papercraft\/lib\//.test(p) ? 'public, max-age=86400' : 'no-cache';
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, { etag, 'cache-control': cache }); return res.end(); }
  let body = readFileSync(p); const ae = String(req.headers['accept-encoding'] || ''), headers = { 'content-type': type, 'cache-control': cache, etag, vary: 'accept-encoding' };
  if (/text|javascript|json|css/.test(type) && body.length > 1024) {
    const key = p + etag + (ae.includes('br') ? 'br' : 'gz');
    if (!ZCACHE.has(key)) ZCACHE.set(key, ae.includes('br') ? brotliCompressSync(body, { params: { [Z.BROTLI_PARAM_QUALITY]: 9 } }) : gzipSync(body, { level: 9 }));
    if (ae.includes('br') || ae.includes('gzip')) { body = ZCACHE.get(key); headers['content-encoding'] = ae.includes('br') ? 'br' : 'gzip'; }
  }
  res.writeHead(200, headers); res.end(body);
}).listen(PORT, '127.0.0.1', () => console.log(`society world on http://127.0.0.1:${PORT}/${GOD ? '#key=' + KEY : ''}  ledger: ${LEDGER_DIR}  theme: ${THEME}`));
