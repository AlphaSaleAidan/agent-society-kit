"""Grader seat: takes ready-for-check orders, runs society grade on the order's proof files, records grade.result in the ledger.
Advisory only in v0: the current society grade path stays the one that verifies."""
import json, os, re, subprocess, tempfile

GRADE_CLEAN = os.environ.get('GRADE_CLEAN', 'grade-clean')   # any command taking <rubric.md> <files...> and printing JSON {overall, summary}

def queue(rows):
    return [r for r in rows if r['state'] == 'ready-for-check']

def proofs(reports_path, order_id):
    """Existing files named in the order's latest ready-for-check report."""
    from .board import REPORT_COLS, _tsv
    found = []
    for r in _tsv(reports_path, REPORT_COLS):
        if r.get('order') == str(order_id) and r.get('status') == 'ready-for-check':
            found = [p for p in re.split(r'[\s,]+', r.get('proof') or '') if p.startswith('/') and os.path.isfile(p)]
    return found

def grade(ledger, row, files, timeout=1800):
    rubric = tempfile.NamedTemporaryFile('w', suffix='.md', delete=False)
    rubric.write(f"# Rubric for order #{row['id']}\nThe ask, in the owner's words: {row['ask']}\n\n"
                 "Score 0-10: does the evidence prove the ask is done for real (not just written)? 8+ = done. "
                 "List what is proven and what is missing.\n")
    rubric.close()
    p = subprocess.run([GRADE_CLEAN, rubric.name, *files], capture_output=True, text=True, timeout=timeout)
    try:
        r = json.loads(p.stdout)
    except ValueError:
        r = {}
    return ledger.append('grade.result', 'grader', order=row['id'], proof=files,
                         data={'score': r.get('overall'), 'summary': r.get('summary') or (p.stdout + p.stderr)[-600:], 'exit': p.returncode})
