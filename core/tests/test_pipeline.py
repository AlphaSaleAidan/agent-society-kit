import json
import pytest
from core.society import pipeline


def complete(path, rust=False):
    pipeline.record(path, 'decompose', ids=['a'], rust=rust)
    pipeline.record(path, 'steps', id='a', ok=True)
    pipeline.record(path, 'grade_steps', id='a', ok=True)
    pipeline.record(path, 'loop', id='a', loops=1)
    pipeline.record(path, 'grade_whole', ok=True)
    pipeline.record(path, 'rust', skipped='Python job')
    return path / 'pipeline.json'


def test_complete(tmp_path):
    assert pipeline.check(complete(tmp_path)) == []
    assert pipeline.run_job(tmp_path) == 'done'


@pytest.mark.parametrize('stage', ['decompose', 'steps', 'grade_whole', 'rust'])
def test_missing(tmp_path, stage):
    path = complete(tmp_path)
    path.write_text(json.dumps([e for e in json.loads(path.read_text()) if e['stage'] != stage]))
    assert stage in pipeline.check(path)
    with pytest.raises(ValueError):
        pipeline.run_job(tmp_path)


def test_required_rust(tmp_path):
    assert pipeline.check(complete(tmp_path, True)) == ['rust']


def test_board_pipeline(tmp_path):
    from core.society import board, page
    import time
    now = time.time()
    stamp = time.strftime('%m-%dT%H:%M', time.gmtime(now))
    orders = tmp_path / 'orders.tsv'
    orders.write_text('id\topened\tstatus\n' + ''.join(f'{i}\t{stamp}\t{s}\n' for i, s in
                                                       enumerate(('verified', 'done', 'building'))))
    reports = tmp_path / 'reports.tsv'
    reports.touch()
    complete(tmp_path / 'jobs' / '0')
    rows = board.build(orders, reports, tmp_path, now)
    assert [r['pipeline'] for r in rows] == ['green', 'red', 'grey']
    assert 'Pipeline passed' in page.render(rows, now, None, [])


def test_order_retries_then_converts_to_rust(tmp_path, monkeypatch):
    from argparse import Namespace
    from bench import v3

    work = tmp_path / 'work'
    work.mkdir()
    brief = tmp_path / 'order.md'
    brief.write_text('Deliver a greeting, then convert to Rust.')
    job = tmp_path / 'jobs' / '123'
    order = Namespace(work=work, brief=brief, job_dir=job, rust=True)
    step = dict(id='greet', output='greeting', check='equals hello')
    prompts = []
    answers = iter([json.dumps([step]), ValueError('missing hello'), 'fixed',
                    '{"pass":true,"evidence":"greeting verified"}', 'converted',
                    '{"pass":true,"evidence":"cargo test passed"}'])

    def stub(model, workspace, prompt, readonly, count):
        assert workspace == work
        if not readonly:
            assert json.loads((job / 'steps.json').read_text()) == [step]
        prompts.append((prompt, readonly))
        answer = next(answers)
        if isinstance(answer, Exception):
            raise answer
        return answer, 1

    monkeypatch.setattr(v3, 'call', stub)
    result = v3.one('123', 'fixture', 'order', False, len, '', order=order)
    assert result['pass']
    assert 'missing hello' in prompts[2][0]
    assert [readonly for _, readonly in prompts] == [True, False, False, True, False, True]
    assert pipeline.check(job / 'pipeline.json') == []


@pytest.fixture
def bench_run(tmp_path, monkeypatch):
    from bench import v3

    brief = 'guild: fixture\nBuild a file containing finished.'
    plan = [dict(id=k, output=k + '.txt', check='inspect file') for k in ('one', 'two', 'three')]
    task = tmp_path / 'tasks' / 'fixture'
    task.mkdir(parents=True)
    (task / 'task.md').write_text(brief)
    (tmp_path / 'steps_rules.md').write_text('')
    checks = tmp_path / 'checks'
    checks.mkdir()
    checker = checks / 'fixture.py'
    checker.write_text("import json, pathlib, sys\nok = (pathlib.Path(sys.argv[1]) / 'three.txt').exists()\n"
                       "print(json.dumps({'pass': ok, 'score': 1 if ok else 0.25, 'items': []}))")
    monkeypatch.setattr(v3, 'B', tmp_path)
    prompts = []
    job = tmp_path / 'results' / 'run' / 'fixture'

    def run(worker):
        def stub(model, work, prompt, readonly, count):
            if readonly:
                if prompt.startswith('Plan only'):
                    return json.dumps(plan), 0
                pytest.fail('unexpected per-step grader')
            prompts.append(prompt)
            worker(work, prompt)
            return 'built', 0

        monkeypatch.setattr(v3, 'call', stub)
        return v3.one('fixture', 'stub', 'run', False, len, '')

    return run, brief, plan + [v3.FINAL], prompts, job   # the runner appends the closing whole-task step (lead 12-04)


def test_workers_receive_task_and_plan(bench_run):
    run, brief, plan, prompts, job = bench_run
    run(lambda *_: None)
    for prompt, step in zip(prompts, plan, strict=True):
        assert brief in prompt
        assert (job / 'steps.json').read_text() in prompt
        assert 'your step: ' + step['id'] in prompt


def test_failed_step_retries_and_continues(bench_run):
    run, _, _, prompts, job = bench_run

    def worker(work, prompt):
        if 'your step: two' in prompt:
            raise ValueError('write failed')
        if 'your step: three' in prompt:
            (work / 'three.txt').touch()

    result = run(worker)
    assert len(prompts) == 5 and 'your step: final-check' in prompts[-1]   # 3 steps + 1 retry + the closing whole-task step
    assert 'write failed' in prompts[2]
    events = json.loads((job / 'pipeline.json').read_text())
    attempts = [e for e in events if e.get('id') == 'two' and e['stage'] == 'steps']
    assert [e['ok'] for e in attempts] == [False, False]
    assert any(e.get('id') == 'two' and e.get('loops') == 2 for e in events)
    assert result['pass'] and result['score'] == 1
    assert pipeline.check(job / 'pipeline.json') == []


def test_hidden_failure_is_a_completed_grade(bench_run):
    run, _, _, _, job = bench_run
    result = run(lambda *_: None)
    assert result['pass'] is False and result['score'] == 0.25
    assert pipeline.check(job / 'pipeline.json') == []


def test_completion_requires_every_planned_step(tmp_path):
    path = complete(tmp_path)
    events = json.loads(path.read_text())
    events[0]['ids'].append('b')
    path.write_text(json.dumps(events))
    assert pipeline.check(path) == ['steps']


def test_browser_verification_deferred_to_hidden_check(bench_run):
    run, _, _, prompts, _ = bench_run
    run(lambda *_: None)
    assert all('Do not launch Chromium' in p and 'hidden check' in p for p in prompts)
