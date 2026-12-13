"""Run each JSON CLI scenario in a fresh process and score it independently."""
import json
import subprocess
import sys

from _lib import W, done, item


def grade(cases):
    for label, request, expected in cases:
        try:
            run = subprocess.run([sys.executable, "solve.py"], cwd=W,
                                 input=json.dumps(request), capture_output=True,
                                 text=True, timeout=3)
            actual = json.loads(run.stdout)
            ok = run.returncode == 0 and json.dumps(actual, sort_keys=True) == json.dumps(expected, sort_keys=True)
        except (ValueError, OSError, subprocess.TimeoutExpired):
            ok = False
        item(label, ok)
    done()
