"""Ported from the older Pierce Skill Kit: link-check, secret-in, post-once and the optional hooks. python3 tests/test_foldin.py"""
import json, os, shutil, stat, subprocess, tempfile

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
home, tmp = tempfile.mkdtemp(), tempfile.mkdtemp()
env = dict(os.environ, SOCIETY_HOME=home, SECRETS_DIR=os.path.join(tmp, 'sec'), SOCIETY_BIN=os.path.join(KIT, 'bin'))


def sh(args, inp=None, e=None):
    return subprocess.run(args, input=inp, capture_output=True, text=True, env=dict(env, **(e or {})))


# fake browser: prints a page; the "secret" word only appears inside a script, which must not count
fb = os.path.join(tmp, 'browser')
with open(fb, 'w') as f:
    f.write('#!/bin/sh\necho "<html><script>var x=\'hidden\'</script><body><h1>Welcome Crumb</h1></body></html>"\n')
os.chmod(fb, 0o755)
lc = os.path.join(KIT, 'bin', 'link-check')
b = {'LINK_BROWSER': fb}
assert sh([lc, '--fresh', 'https://example.test/a']).returncode == 1
assert sh([lc, 'https://example.test/a', 'welcome crumb'], e=b).returncode == 0
assert sh([lc, '--fresh', 'https://example.test/a']).returncode == 0
assert sh([lc, '--fresh', 'https://example.test/a?x=1']).returncode == 1          # exact URL only
assert sh([lc, 'https://example.test/b', 'hidden'], e=b).returncode == 1           # script text is not page text
assert sh([lc, 'ftp://x', 'a'], e=b).returncode == 2

# send-guard: unchecked link blocked, checked link allowed, identical send blocked after it is recorded
if shutil.which('jq'):
    g = os.path.join(KIT, 'hooks', 'send-guard.sh')
    ev = lambda name, url: json.dumps({'hook_event_name': name, 'tool_name': 'send', 'tool_input': {'body': f'see {url}'}})
    out = sh([g], ev('PreToolUse', 'https://example.test/new')).stdout
    assert 'deny' in out and 'link-check' in out, out
    assert sh([g], ev('PreToolUse', 'https://example.test/a')).stdout.strip() == ''
    sh([g], ev('PostToolUse', 'https://example.test/a'))
    assert 'already sent' in sh([g], ev('PreToolUse', 'https://example.test/a')).stdout
    m = os.path.join(KIT, 'hooks', 'mail-no-links.sh')
    assert 'deny' in sh([m], json.dumps({'tool_input': {'body': 'go to https://x.test'}})).stdout
    assert sh([m], json.dumps({'tool_input': {'body': 'no link'}})).stdout.strip() == ''
    r = os.path.join(KIT, 'hooks', 'review-gate.sh')
    cmd = json.dumps({'tool_input': {'command': 'pm2 restart pay'}})
    assert sh([r], cmd).stdout.strip() == ''
    mk = tempfile.mkdtemp()
    assert 'deny' in sh([r], cmd, {'REVIEW_GATED': 'pay', 'REVIEW_MARKERS': mk}).stdout
    open(os.path.join(mk, 'review-ok-pay'), 'w').close()
    assert sh([r], cmd, {'REVIEW_GATED': 'pay', 'REVIEW_MARKERS': mk}).stdout.strip() == ''
    mk2 = tempfile.mkdtemp()   # other command forms of the same restart are gated too
    for c in ('pm2 restart --update-env pay', 'systemctl restart pay.service', 'pm2 restart all', 'pm2 reload web pay'):
        assert 'deny' in sh([r], json.dumps({'tool_input': {'command': c}}), {'REVIEW_GATED': 'pay', 'REVIEW_MARKERS': mk2}).stdout, c
    assert sh([r], json.dumps({'tool_input': {'command': 'pm2 restart web'}}), {'REVIEW_GATED': 'pay', 'REVIEW_MARKERS': mk2}).stdout.strip() == ''
# without jq every hook refuses (fails closed) instead of letting the send through unchecked
nojq = tempfile.mkdtemp()
for d in os.environ['PATH'].split(os.pathsep):
    for n in (os.listdir(d) if os.path.isdir(d) else ()):
        if n != 'jq' and not os.path.exists(os.path.join(nojq, n)):
            os.symlink(os.path.join(d, n), os.path.join(nojq, n))
for hook, extra in (('send-guard.sh', {}), ('mail-no-links.sh', {}), ('review-gate.sh', {'REVIEW_GATED': 'pay'})):
    out = sh([os.path.join(KIT, 'hooks', hook)], json.dumps({'tool_input': {'body': 'hi', 'command': 'pm2 restart pay'}}), dict(extra, PATH=nojq)).stdout
    assert '"deny"' in out and 'needs jq' in out, (hook, out)

# secret-in: key goes to a 600 file in a 700 folder; the output never shows the value
si = os.path.join(KIT, 'bin', 'secret-in')
p = sh([si, '--prompt', 'api.env', 'API_KEY'], 'sk-test-12345\n')
f = os.path.join(tmp, 'sec', 'api.env')
assert p.returncode == 0 and 'sk-test-12345' not in p.stdout + p.stderr, p
assert open(f).read() == 'API_KEY=sk-test-12345\n'
assert stat.S_IMODE(os.stat(f).st_mode) == 0o600 and stat.S_IMODE(os.stat(os.path.dirname(f)).st_mode) == 0o700
assert sh([si, '--prompt', 'a/b'], 'x\n').returncode == 2
assert sh([si, '--prompt', 'c.env'], '\n').returncode == 1

# post-once: second identical post refused; count check catches a post that did not land
po = os.path.join(KIT, 'bin', 'post-once')
out = os.path.join(tmp, 'posts.txt')
post = ['sh', '-c', f'echo hi >> {out}']
assert sh([po, 'k1', '--'] + post).returncode == 0
r = sh([po, 'k1', '--'] + post)
assert r.returncode == 3 and open(out).read() == 'hi\n', r
cnt = f'wc -l < {out}'
assert sh([po, '--count', cnt, 'k2', '--'] + post).returncode == 3             # target already shows a post
assert sh([po, '--count', 'echo 0', 'k3', '--'] + post).returncode == 4        # count did not go up by one
assert sh([po, 'k4']).returncode == 2
print('test_foldin: all checks passed')
