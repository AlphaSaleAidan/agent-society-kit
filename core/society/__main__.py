"""python3 -m society grade <order-id>   the grader seat grades one ready-for-check order (grade.result in the ledger)
python3 -m society skills [out.md]     the Specialist's weekly skill report, dry-run (nothing archived)"""
import glob, json, os, sys, time
from . import board, grader, skills
from .ledger import Ledger
from .serve import DATA, M

if len(sys.argv) == 3 and sys.argv[1] == 'grade':
    rows = board.build(f'{M}/orders.tsv', f'{M}/reports.tsv', f'{M}/outbox', time.time())
    row = next((r for r in grader.queue(rows) if r['id'] == sys.argv[2]), None) or sys.exit(f'#{sys.argv[2]} is not ready-for-check')
    files = grader.proofs(f'{M}/reports.tsv', row['id']) or sys.exit('no proof files on its ready-for-check report')
    print(json.dumps(grader.grade(Ledger(DATA), row, files), indent=1))
elif len(sys.argv) in (2, 3) and sys.argv[1] == 'skills':
    now = time.time()
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    plug = skills.installed(sorted({os.path.dirname(os.path.dirname(p)) for p in glob.glob(os.path.expanduser('~/.claude/plugins')+'/**/skills/*/SKILL.md', recursive=True)}))
    inst = {**{n: 0 for n in plug}, **skills.installed([os.path.expanduser('~/.claude/skills')])}   # plugin caches are re-extracted on update, so their dates mean nothing: never "new"; retire candidates come from user skills only
    plugin_only = set(plug) - set(skills.installed([os.path.expanduser('~/.claude/skills')]))
    used = skills.usage([os.path.expanduser('~/.claude/projects')])
    pbs = sorted(glob.glob(os.path.join(root, 'guilds', '*', 'PLAYBOOK.md')))
    r = skills.report(inst, used, pbs, now)
    r['retire'] = [n for n in r['retire'] if n not in plugin_only]   # plugin skills go with their plugin, not one by one
    md = [f"# Weekly skill report (Specialist, DRY-RUN) {time.strftime('%Y-%m-%d %H:%MZ', time.gmtime(now))}",
          f"Installed skills: {r['installed']}. Used at least once in the last 30 days: {len(r['used'])} (Skill tool calls in session transcripts; skills typed as /commands are not counted).",
          '', '## Most used (30 days)', ', '.join(f'{n} {c}' for n, c in r['used'][:25]),
          '', f"## Adopt: new in the last 14 days and in no playbook ({len(r['adopt'])})", ', '.join(r['adopt']) or 'none',
          'Path: Scout finds -> Integrator wires it into the right PLAYBOOK.md Skills table + the router -> Examiner proves it on one real task.',
          '', f"## Named by a playbook but not used in 30 days ({len(r['playbook_unused'])})", ', '.join(r['playbook_unused']) or 'none',
          'Action: the Specialist names these in each matching task assignment; still unused next week -> playbook review.',
          '', f"## Named by a playbook but not installed ({len(r['playbook_missing'])})", ', '.join(r['playbook_missing']) or 'none',
          '', f"## Retire candidates: unused 30 days, in no playbook, older than 30 days ({len(r['retire'])})",
          'Archive-first, nothing deleted. Live pass (not run): `mv ~/.claude/skills/<name> ~/.claude/skills-archive/<name>`; undo: the reverse `mv`.',
          ', '.join(r['retire']) or 'none',
          '', f"## Possible duplicates (names >= 85% alike, check which supersedes) ({len(r['twins'])})", ', '.join(f'{a} / {b}' for a, b in r['twins']) or 'none']
    out = '\n'.join(md) + '\n'
    if len(sys.argv) == 3:
        open(sys.argv[2], 'w').write(out)
    print(out)
else:
    sys.exit(__doc__)
