import json, shutil, subprocess, sys, os, tempfile; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
S = os.path.join(W, 'reconcile.py')
def run(bank, led):
    T = tempfile.mkdtemp(); open(f'{T}/b.csv', 'w').write(bank); open(f'{T}/l.csv', 'w').write(led)
    subprocess.run([sys.executable, S, f'{T}/b.csv', f'{T}/l.csv', f'{T}/o.json'], capture_output=True, timeout=60)
    try: return json.load(open(f'{T}/o.json'))
    except Exception: return {}
try: s = json.load(open(os.path.join(W, 'out.json')))
except Exception: s = {}
item('sample out.json written', s)
item('sample: b1 -> 2 (closest date beats ref)', ['b1', ['2']] in s.get('matched', []))
item('sample: b2 -> 3', ['b2', ['3']] in s.get('matched', []))
item('sample: b3 -> split 4+5', ['b3', ['4', '5']] in s.get('matched', []))
item('sample: b4 unmatched (fee 8 days off), ledger 1 + 6 unmatched', s.get('unmatched_bank') == ['b4'] and s.get('unmatched_ledger') == ['1', '6'])
B = 'id,date,description,amount\nx1,2026-01-10,pay REF-B,-100.00\nx2,2026-01-10,pay,-100.00\nx3,2026-01-20,in,30.00\n'
L = 'id,date,ref,type,amount\n7,2026-01-11,REF-A,debit,100.00\n8,2026-01-09,REF-B,debit,100.00\n9,2026-01-20,a,credit,10.00\n10,2026-01-20,b,credit,20.00\n11,2026-01-21,c,credit,30.00\n'
f = run(B, L)
item('fresh: tie on distance -> ref in description wins (x1 -> 8)', ['x1', ['8']] in f.get('matched', []))
item('fresh: next line takes the remaining entry (x2 -> 7)', ['x2', ['7']] in f.get('matched', []))
item('fresh: single match beats split (x3 -> 11)', ['x3', ['11']] in f.get('matched', []) and set(f.get('unmatched_ledger', [])) == {'9', '10'})
item('fresh: lists sorted', f.get('matched') == sorted(f.get('matched', [])) and f.get('unmatched_ledger') == sorted(f.get('unmatched_ledger', ['z', 'a'])))
f2 = run('id,date,description,amount\ny1,2026-02-01,x,-5.00\n', 'id,date,ref,type,amount\n1,2026-02-01,r,credit,5.00\n')
item('fresh: sign respected (credit never matches a debit line)', f2.get('unmatched_bank') == ['y1'])
done()
