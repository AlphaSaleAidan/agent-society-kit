"""Renders the job board as one static HTML page (refreshes itself every 60 s)."""
import html, time

STATES = [('building', 'Building', '#2f5bd3'), ('ready-for-check', 'Ready for check', '#7a4bc2'), ('waiting-aidan', 'Waiting on the owner', '#b7791f'),
          ('new', 'New', '#4a5568'), ('planned', 'Planned', '#4a5568'), ('waiting-3p', 'Waiting on a third party', '#8a6d3b'),
          ('waiting', 'Waiting', '#8a6d3b'), ('parked', 'Parked', '#718096'), ('verified', 'Verified (last 3 days)', '#2e7d4f'), ('done', 'Done (last 3 days)', '#2e7d4f')]
e = html.escape

def ago(t, now):
    if not t:
        return '-'
    s = int(now - t)
    return f'{s // 60} min ago' if s < 3600 else f'{s // 3600} h ago' if s < 172800 else f'{s // 86400} days ago'

def clip(t, n):
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0] + '…'

def card(r, now, colour):
    rep = r['report']
    ack = r['ack']
    ack_txt = {'acked': 'read by the tab', 'late': 'not read in 5 min', 'pending': 'sent, waiting', 'unsent': 'not sent'}.get(ack['state']) if ack else 'no message yet'
    flags = ''.join(f'<li>{e(f)}</li>' for f in r['flags'])
    return f'''<article id="o{e(r['id'])}" class="card{' flagged' if r['flags'] else ''}" style="--c:{colour}">
  <header><span class="id">#{e(r['id'])}</span><span class="owner">Owner: {e(r['owner'])}</span></header>
  {f'<ul class="flags">{flags}</ul>' if flags else ''}
  <p class="ask">{e(clip(r['ask'], 120))}</p>
  {f'<p class="rep"><b>{e(rep["status"])}</b> {ago(rep["at"], now)}: {e(clip(rep["msg"], 110))}</p>' if rep else '<p class="rep none">No report yet</p>'}
  {f'<details><summary>Full text</summary><p>{e(r["ask"])}</p>' + (f'<p>{e(rep["msg"])}</p>' if rep else '') + '</details>' if len(r['ask']) > 120 or (rep and len(rep['msg']) > 110) else ''}
  <p class="pipeline pipeline-{r['pipeline']}">Pipeline {dict(green="passed", red="incomplete", grey="pending")[r['pipeline']]}</p>
  <p class="ack ack-{ack['state'] if ack else 'none'}">Last message: {ack_txt}{f", resent {ack['resends']}x" if ack and ack['resends'] else ''}</p>
</article>'''

def alert(flagged):
    if not flagged:
        return ''
    groups = {}
    for r in flagged:
        for f in r['flags']:
            groups.setdefault(f, []).append(r)
    link = lambda rs: ', '.join(f'<a href="#o{e(r["id"])}">#{e(r["id"])} {e(r["owner"])}</a>' for r in rs)
    body = ''.join(f'<p><b>{e(f[0].upper() + f[1:])}</b> ({len(rs)}): {link(rs[:5])}'
                   + (f'<details><summary>{len(rs) - 5} more</summary>{link(rs[5:])}</details>' if len(rs) > 5 else '') + '</p>'
                   for f, rs in groups.items())
    return f'<section class="alert"><h2>{len(flagged)} jobs need a look</h2>{body}</section>'

def render(rows, now, leader, grades):
    by = {s: [r for r in rows if r['state'] == s] for s, _, _ in STATES}
    flagged = [r for r in rows if r['flags']]
    counts = ''.join(f'<a href="#{s}" style="--c:{c}"><b>{len(by[s])}</b>{e(t)}</a>' for s, t, c in STATES if by[s])
    cols = ''.join(f'<section class="col" id="{s}" style="--c:{c}"><h2>{e(t)} <span>{len(by[s])}</span></h2>'
                   + ''.join(card(r, now, c) for r in sorted(by[s], key=lambda r: -(r['report']['at'] if r['report'] else r['opened'] or 0)))
                   + '</section>' for s, t, c in STATES if by[s])
    g = ''.join(f'<li>#{e(x["order"])}: {x["data"].get("score")}/10, {e(str(x["data"].get("summary") or "")[:160])} <i>{e(x["at"])}</i></li>' for x in grades[-5:][::-1]) or '<li>No grades yet</li>'
    stamp = time.strftime('%H:%M UTC', time.gmtime(now))
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="60"><title>The Agent Society: job board</title><style>
:root {{ --bg:#eef1f5; --ink:#17202b; --soft:#5b6575; --line:#d3d9e2; --flag:#c2362b; }}
* {{ box-sizing:border-box; }} body {{ margin:0; background:var(--bg); color:var(--ink); font:15px/1.45 "Avenir Next","Segoe UI",system-ui,sans-serif; }}
.top {{ padding:22px 24px 10px; display:flex; flex-wrap:wrap; gap:6px 24px; align-items:baseline; }}
h1 {{ margin:0; font-size:28px; letter-spacing:-.02em; }} .meta {{ color:var(--soft); }}
.jump {{ display:none; }}
.rail {{ display:flex; flex-wrap:wrap; gap:8px; padding:6px 24px 14px; }}
.rail a {{ flex:none; text-decoration:none; color:var(--ink); background:#fff; border:1px solid var(--line); border-left:5px solid var(--c); border-radius:8px; padding:6px 12px; }}
.rail b {{ font-size:20px; margin-right:6px; }}
.alert {{ margin:0 24px 16px; background:#fff; border:1px solid var(--line); border-left:5px solid var(--flag); border-radius:8px; padding:10px 14px; }}
.alert h2 {{ margin:0 0 4px; font-size:16px; }} .alert p {{ margin:4px 0; }} .alert a {{ color:var(--ink); white-space:nowrap; }}
details {{ font-size:13px; color:var(--soft); margin:0 0 6px; }} summary {{ cursor:pointer; }}
.board {{ display:flex; gap:14px; overflow-x:auto; padding:0 24px 24px; align-items:flex-start; }}
.col {{ flex:0 0 310px; }} .col h2 {{ font-size:15px; margin:0 0 8px; border-bottom:3px solid var(--c); padding-bottom:4px; }} .col h2 span {{ color:var(--soft); font-weight:500; }}
.card {{ background:#fff; border:1px solid var(--line); border-radius:8px; padding:10px 12px; margin-bottom:8px; }}
.card.flagged {{ border-color:var(--flag); }}
.card header {{ display:flex; justify-content:space-between; font-size:13px; }} .id {{ font-weight:700; color:var(--c); }} .owner {{ color:var(--soft); }}
.ask {{ margin:4px 0 6px; font-weight:600; }} .rep {{ margin:0 0 6px; color:var(--soft); font-size:13.5px; overflow-wrap:anywhere; }} .rep b {{ color:var(--ink); }}
.pipeline {{ margin:0; font-size:13px; color:var(--soft); }} .pipeline-green {{ color:#2e7d4f; }} .pipeline-red {{ color:var(--flag); }}
.ack {{ margin:0; font-size:13px; }} .ack-late {{ color:var(--flag); font-weight:600; }} .ack-acked {{ color:#2e7d4f; }}
.flags {{ margin:4px 0 2px; font-weight:600; padding-left:18px; color:var(--flag); font-size:13px; }}
.side {{ margin:0 24px 30px; color:var(--soft); font-size:13.5px; }} .side ul {{ padding-left:18px; }}
a:focus-visible {{ outline:3px solid var(--ink); outline-offset:2px; }}
@media (max-width:700px) {{ .rail {{ display:grid; grid-template-columns:1fr 1fr; overflow:visible; }} .rail a {{ padding:5px 8px; font-size:13.5px; }} .rail b {{ font-size:17px; }}
  .jump {{ display:flex; gap:6px; overflow-x:auto; position:sticky; top:0; z-index:2; background:var(--bg); padding:8px 14px; border-bottom:1px solid var(--line); }}
  .jump a {{ flex:none; color:var(--ink); background:#fff; border:1px solid var(--line); border-radius:999px; padding:4px 10px; font-size:13px; text-decoration:none; }}
  .col {{ scroll-margin-top:52px; }} .card {{ scroll-margin-top:52px; }} .board {{ display:block; padding:0 14px 20px; }} .top,.rail {{ padding-left:14px; padding-right:14px; }} .alert,.side {{ margin-left:14px; margin-right:14px; }} .col {{ margin-bottom:18px; }} }}
</style></head><body>
<div class="top"><h1>The Agent Society</h1><span class="meta">{len(rows)} open jobs from orders.tsv + reports.tsv, updated {stamp}, leader epoch {e(str(leader.get('epoch') if leader else '-'))} (pid {e(str(leader.get('pid') if leader else '-'))})</span></div>
<nav class="rail" aria-label="Jobs by state">{counts}</nav>
<nav class="jump" aria-label="Jump to a state">{''.join(f'<a href="#{s}">{e(t.split(" (")[0])} {len(by[s])}</a>' for s, t, c in STATES if by[s])}</nav>
{alert(flagged)}
<main class="board">{cols}</main>
<section class="side"><h2>Grader seat (advisory, the Fable check still decides)</h2><ul>{g}</ul>
<p>Read-only view: Agent Society v0 never writes orders.tsv or reports.tsv and replaces nothing yet.</p></section>
</body></html>'''
