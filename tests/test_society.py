"""Runs every law refusal, the grade loop (with a stub grader), the Sloth flags and the leader lock. python3 tests/test_society.py"""
import os, subprocess, sys, tempfile, time

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
home = tempfile.mkdtemp()
work = tempfile.mkdtemp()
env = dict(os.environ, SOCIETY_HOME=home)


def run(*args, ok=True, **extra):
    p = subprocess.run([sys.executable, os.path.join(KIT, 'society.py'), *args], cwd=work, capture_output=True, text=True,
                       env=dict(env, **extra))
    assert (p.returncode == 0) == ok, (args, p.returncode, p.stdout, p.stderr)
    return p.stdout + p.stderr


def write(name, text):
    with open(os.path.join(work, name), 'w') as f:
        f.write(text)


assert 'order #1' in run('order', 'Build a landing page for a bakery')
assert 'L2' in run('plan', '9', 'x.md', ok=False)                                   # no such order
assert 'L3' in run('report', '1', 'progress', 'started', ok=False)                  # no plan yet
write('bad.md', '# Plan\n## Steps\n1. build it\n')
assert 'L3' in run('plan', '1', 'bad.md', ok=False)                                 # no acceptance test
write('empty.md', '# Plan\n## Acceptance test\n\n## Steps\n')
assert 'L3' in run('plan', '1', 'empty.md', ok=False)                               # empty acceptance test
write('plan.md', '# Plan\n## Acceptance test\nRun `cat out.txt`; it prints "hello".\n## Steps\n1. write out.txt\n')
run('plan', '1', 'plan.md')
run('report', '1', 'progress', 'it should work now')
assert 'L4' in run('report', '1', 'done', 'finished', ok=False)                     # no proof
assert 'L4' in run('report', '1', 'done', 'finished', 'nope.txt', ok=False)         # proof missing
assert 'L5' in run('grade', '1', ok=False)                                          # not done yet
write('out.txt', 'hello\n')
run('report', '1', 'done', 'out.txt written', 'out.txt')

fail = 'cat >/dev/null; echo "WHAT\'S WRONG: thin"; echo "SCORE: 6/10"'
assert 'FAILED' in run('grade', '1', SOCIETY_GRADER=fail)
run('report', '1', 'done', 'fixed', 'out.txt')
out = run('grade', '1', SOCIETY_GRADER=fail)
assert 'L6' in out
assert 'two failed grades' in run('check')
run('report', '1', 'done', 'again', 'out.txt')
assert 'no "SCORE' in run('grade', '1', SOCIETY_GRADER='cat >/dev/null; echo looks fine', ok=False)
# not signed in to Claude: one plain line, not "no SCORE line"; checked before the grader runs when the check can tell
out = run('grade', '1', SOCIETY_GRADER='cat >/dev/null; echo "Not logged in - Please run /login"; exit 1', ok=False)
assert 'Claude Code is not signed in: run `claude` once and log in' in out and 'SCORE' not in out, out
signed_out = 'echo \'{"loggedIn": false}\'; exit 1'
out = run('grade', '1', SOCIETY_AUTH_CHECK=signed_out, SOCIETY_GRADER=f'touch {work}/graded; echo "SCORE: 9/10"', ok=False)
assert 'not signed in' in out and not os.path.exists(os.path.join(work, 'graded')), out
assert 'not signed in' in run('lead', '0', ok=False, SOCIETY_CLAUDE='sleep', SOCIETY_AUTH_CHECK=signed_out)
run('plan', '1', 'plan.md')                                                         # new plan clears L6
run('report', '1', 'done', 'redone', 'out.txt')
got = os.path.join(work, 'prompt.txt')
assert 'PASSED' in run('grade', '1', SOCIETY_GRADER=f'cat > {got}; echo "SCORE: 8.5/10"')
prompt = open(got).read()
assert 'bakery' in prompt and 'plan.md' in prompt and 'out.txt' in prompt and 'SCORE: N/10' in prompt

run('report', '1', 'progress', 'small fix after the grade')
assert 'changed after a passing grade' in run('check')
run('report', '1', 'done', 'redone again', 'out.txt')
c = run('check')
assert 'should work' not in c                                                        # last report line is "redone"
os.remove(os.path.join(work, 'out.txt'))
assert 'proof no longer exists' in run('check')

run('order', 'Second job')
assert 'L4' in run('charge', '2', 'L4', 'claimed done with no file') and 'charges' in run('board')
run('board', '--html', os.path.join(work, 'b.html'))
assert 'verified' in open(os.path.join(work, 'b.html')).read()
assert 'task.reported' in run('log', '1')

# L1: a second leader is refused while the first runs
first = subprocess.Popen([sys.executable, os.path.join(KIT, 'society.py'), 'lead', '5'], cwd=work,
                         env=dict(env, SOCIETY_CLAUDE='sleep'))
time.sleep(0.5)
assert 'already running' in run('lead', '0', ok=False, SOCIETY_CLAUDE='sleep')
first.kill(); first.wait()
run('lead', '0', SOCIETY_CLAUDE='sleep')                                            # lock freed when the leader exits
run('lead', '0', SOCIETY_CLAUDE='sleep', SOCIETY_AUTH_CHECK='echo \'{"loggedIn": true}\'')   # signed in: no stop

# theme: the kit's own themes by kit path or by name, from any folder (work is not the kit). Skipped in a copy without world/.
if os.path.isdir(os.path.join(KIT, 'world', 'themes', 'night')):
    assert 'night applied' in run('theme', 'world/themes/night')
    assert 'night applied' in run('theme', 'night')
    assert 'night' in run('theme', 'no-such-theme', ok=False)                       # the refusal lists the shipped themes

print('all society tests passed')
