"""Skill stewardship, held by the Specialist seat (#987). Weekly report, dry-run first; it never deletes anything.
  - check_used: on done, the skills a task's guild playbook names vs the task's skills-used.txt (missing -> Sheriff flag)
  - report: skills used in the last 30 days (Skill calls in session transcripts), playbook coverage, adopt and retire candidates
Retire = archive-first: `mv <skills>/<name> <skills-archive>/<name>`, undo = the reverse mv, run only on the Specialist's live pass."""
import glob, os, re, subprocess, time
from difflib import SequenceMatcher

def playbook_skills(path):
    """Skill names in a PLAYBOOK.md's Skills table (column 2, comma- or slash-separated, backticks optional)."""
    s = open(path).read()
    sec = s[s.index('## Skills'):s.index('## Protocol')]
    out = []
    for row in sec.splitlines()[3:]:
        cells = [c.strip() for c in row.split('|')]
        if len(cells) >= 4:
            out += [n.strip().strip('`').strip() for n in re.split(r'[,/]| and ', cells[2]) if n.strip().strip('`').strip()]
    return list(dict.fromkeys(out))

def check_used(playbook, used_path):
    """Playbook skills the task never invoked. A plan may excuse one with a line 'skip: <skill> <why>' in skills-used.txt."""
    used = set()
    if os.path.exists(used_path):
        for line in open(used_path):
            w = line.split()
            if w:
                used.add(w[1] if w[0] == 'skip:' and len(w) > 1 else w[0])
    return [s for s in playbook_skills(playbook) if s not in used and s.split(':')[-1] not in used]

def usage(transcript_roots, days=30):
    """{skill: calls} from Skill tool calls in .jsonl transcripts modified in the last `days`."""
    cmd = 'find {} -name "*.jsonl" -mtime -{} -print0 | xargs -0 grep -ohE \'"name":"Skill","input":\\{{"skill":"[^"]+"\' 2>/dev/null'.format(
        ' '.join(transcript_roots), days)
    out = {}
    for m in subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.splitlines():
        n = m.rsplit('"skill":"', 1)[1].rstrip('"')
        out[n] = out.get(n, 0) + 1
    return out

def installed(skill_dirs):
    """{name: added-epoch} for every skill folder with a SKILL.md."""
    out = {}
    for d in skill_dirs:
        for p in glob.glob(os.path.join(d, '*', 'SKILL.md')):
            out[os.path.basename(os.path.dirname(p))] = os.path.getctime(os.path.dirname(p))
    return out

def report(inst, used, playbooks, now, new_days=14):
    short = {k.split(':')[-1]: v for k, v in used.items()}
    in_pb = {}
    for p in playbooks:
        for s in playbook_skills(p):
            in_pb.setdefault(s.split(':')[-1], []).append(p.split('/')[-2])
    unused = sorted(n for n in inst if n not in short)
    adopt = sorted(n for n in inst if now - inst[n] < new_days * 86400 and n not in in_pb)
    retire = [n for n in unused if n not in in_pb and now - inst[n] > 30 * 86400]   # unused 30 d, in no playbook, not brand new
    pb_unused = sorted(n for n in in_pb if n in inst and n not in short)
    missing = sorted(n for n in in_pb if n not in inst)
    names = sorted(inst)
    twins = [(a, b) for i, a in enumerate(names) for b in names[i + 1:] if SequenceMatcher(None, a, b).ratio() >= 0.85]
    return {'installed': len(inst), 'used': sorted(short.items(), key=lambda x: -x[1]), 'unused': unused, 'adopt': adopt,
            'retire': retire, 'playbook_unused': pb_unused, 'playbook_missing': missing, 'twins': twins}
