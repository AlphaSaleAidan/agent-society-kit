"""Append-only evidence for a single job. Completion tracks attempts independently of the final grade."""
import fcntl
import json
import os
from pathlib import Path

STAGES = ('decompose', 'steps', 'grade_steps', 'loop', 'grade_whole', 'rust')


def record(job_dir, stage, **data):
    if stage not in STAGES:
        raise ValueError(stage)
    root = Path(job_dir)
    root.mkdir(parents=True, exist_ok=True)
    path = root / 'pipeline.json'
    with (root / 'pipeline.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        events = json.loads(path.read_text()) if path.exists() else []
        events.append(dict(data, stage=stage))
        tmp = root / 'pipeline.json.tmp'
        tmp.write_text(json.dumps(events, indent=2) + '\n')
        os.replace(tmp, path)


def check(pipeline_json, *, allow_dry=True):
    try:
        events = json.loads(Path(pipeline_json).read_text())
    except (OSError, ValueError, TypeError):
        return list(STAGES)
    if not isinstance(events, list) or not all(isinstance(e, dict) for e in events):
        return list(STAGES)
    by = {s: [(i, e) for i, e in enumerate(events) if e.get('stage') == s] for s in STAGES}
    plan = by['decompose'][0][1] if by['decompose'] else {}
    ids = plan.get('ids')
    valid = (len(by['decompose']) == 1 and by['decompose'][0][0] == 0
             and type(plan.get('rust')) is bool and isinstance(ids, list) and ids
             and all(isinstance(k, str) and k.strip() for k in ids) and len(set(ids)) == len(ids))
    failed = {s for s in ('decompose', 'steps', 'grade_whole', 'rust') if not by[s]}
    if not valid or (not allow_dry and plan.get('dry_plan')):
        failed.add('decompose')
    previous = 0
    for key in ids if valid else []:
        workers = [(i, e) for i, e in by['steps'] if e.get('id') == key]
        if not workers or any(i <= previous or type(e.get('ok')) is not bool for i, e in workers):
            failed.add('steps')
        if workers:
            previous = workers[-1][0]
    for s in ('steps', 'grade_steps', 'loop'):
        if valid and any(e.get('id') not in ids for _, e in by[s]):
            failed.add(s)
    for stage in ('grade_whole', 'rust'):
        if by[stage]:
            i, e = by[stage][-1]
            skipped = e.get('skipped')
            ok = e.get('ok') is True and 'skipped' not in e
            if stage == 'grade_whole':
                ok = type(e.get('ok')) is bool and 'skipped' not in e
            if stage == 'rust' and plan.get('rust') is False and isinstance(skipped, str) and skipped.strip():
                ok = True
            if i <= previous or not ok:
                failed.add(stage)
            previous = i
    return [s for s in STAGES if s in failed]


def run_job(job_dir):
    failed = check(Path(job_dir) / 'pipeline.json')
    if failed:
        raise ValueError('Incomplete pipeline: ' + ', '.join(failed))
    return 'done'
