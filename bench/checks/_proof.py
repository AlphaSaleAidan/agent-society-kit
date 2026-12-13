"""Society tasks: the Grader opens the proof for every acceptance check (seats/grader-prompt.md step 3), so these items check
that proof/ has an index naming a file for each check, and that the named file shows that check's evidence."""
import os, re
from _lib import W, item

def proof_items(evidence):
    """evidence: {'A1': [regex, ...], ...}. One index item + one evidence item per check."""
    pdir = os.path.join(W, 'proof')
    files = {}
    for d, _, fs in os.walk(pdir):
        for f in fs:
            p = os.path.join(d, f)
            files[os.path.relpath(p, W)] = open(p, errors='replace').read() if os.path.getsize(p) < 2_000_000 else ''
    for cid, pats in evidence.items():
        named = set()
        for txt in files.values():
            for line in txt.splitlines():
                if re.search(rf'\b{cid}\b', line):
                    named |= {m.strip('`\'"()[],:;') for m in re.findall(r'[\w./-]+\.\w+', line)}
        hits = [f for f in files if any(f == n or f.endswith('/' + n) or os.path.basename(f) == os.path.basename(n) for n in named)]
        item(f'{cid}: proof index names a proof file', hits)
        item(f'{cid}: that file shows the evidence', any(all(re.search(p, files[f], re.I | re.M) for p in pats) for f in hits))
