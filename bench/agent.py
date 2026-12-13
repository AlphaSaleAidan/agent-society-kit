"""Run one bench job on a Claude model with your own Claude Code login: claude -p, hooks off, tools limited to the job's folder.
Returns (final text, total tokens, exit code)."""
import json, os, subprocess


def is_claude(model): return not model.startswith('gpt')


def run(model, work, prompt, readonly=False, timeout=1200):
    tools = 'Read,Glob,Grep' if readonly else 'Read,Write,Edit,Glob,Grep,Bash'
    cmd = ['claude', '-p', '--settings', '{"disableAllHooks":true}', '--model', model, '--output-format', 'json',
           '--permission-mode', 'acceptEdits', '--allowedTools', tools, '--', prompt]
    p = subprocess.run(cmd, cwd=str(work), stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=timeout)
    try: d = json.loads(p.stdout)
    except ValueError: return '', 0, p.returncode or 1
    u = d.get('usage') or {}
    tok = sum(u.get(k) or 0 for k in ('input_tokens', 'output_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens'))
    return d.get('result') or '', tok, (1 if d.get('is_error') else p.returncode)
