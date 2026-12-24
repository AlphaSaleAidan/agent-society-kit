import json, os, subprocess, sys, tempfile, time, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from society import board, grader, msglog, skills, sloth
from society.ledger import Ledger, StaleEpoch
from society.lock import Leader

NOW = 1796180000  # 2026-12-02T~02:13Z
def iso(t): return time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(t))
def short(t): return time.strftime('%m-%dT%H:%M', time.gmtime(t))

class Fixture(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp()
        self.ledger = Ledger(os.path.join(self.d, 'data'))
        self.orders, self.reports, self.outbox = (os.path.join(self.d, n) for n in ('orders.tsv', 'reports.tsv', 'outbox'))
        os.mkdir(self.outbox)
        cols = 'id opened project tab status ask note lane plan action unblocks prev deadline'.split()
        rows = [['1', short(NOW - 7200), 'p', 'Web', 'building', 'build the site'],
                ['2', short(NOW - 3600), 'p', 'auto', 'new', 'no owner yet'],
                ['3', short(NOW - 86400), 'p', 'Ops', 'building', 'stale job'],
                ['4', short(NOW - 600), 'p', 'Web', 'ready-for-check', 'check me'],
                ['5', short(NOW - 600), 'p', 'Web', 'shipped', 'done long ago']]
        with open(self.orders, 'w') as f:
            f.write('\t'.join(cols) + '\n' + ''.join('\t'.join(r + [''] * (len(cols) - len(r))) + '\n' for r in rows))
        proof = os.path.join(self.d, 'proof.txt'); open(proof, 'w').write('x')
        with open(self.reports, 'w') as f:
            f.write('time_utc\tproject\tstatus\tmessage\tproof\ttab\n')   # real header: 6 names, rows carry a 7th (order)
            f.write(f'{short(NOW - 1800)}\tp\tprogress\t#1 half done NEXT: rest\t\tWeb\t1\n')
            f.write(f'{short(NOW - 300)}\tp\tready-for-check\t#4 done NEXT: wait\t{proof} /nope\tWeb\t4\n')
        ev = [{'type': 'msg', 'id': 'a', 'tab': 'Web', 'text': 'hi', 't': iso(NOW - 900)}, {'type': 'sent', 'id': 'a', 't': iso(NOW - 899)},
              {'type': 'ack', 'id': 'a', 't': iso(NOW - 898)},
              {'type': 'msg', 'id': 'b', 'tab': 'Ops', 'text': 'go', 't': iso(NOW - 700)}, {'type': 'sent', 'id': 'b', 't': iso(NOW - 699)},
              {'type': 'resend', 'id': 'b', 't': iso(NOW - 300)}]
        with open(os.path.join(self.outbox, 'x.jsonl'), 'w') as f:
            f.write(''.join(json.dumps(e) + '\n' for e in ev))
        self.proof = proof

class LedgerTest(Fixture):
    def test_append_and_read(self):
        self.ledger.append('x', 'seat', order=7, data={'k': 1})
        e = list(self.ledger.events())
        self.assertEqual((len(e), e[0]['order'], e[0]['data']), (1, '7', {'k': 1}))

    def test_stale_epoch_refused(self):
        self.ledger.append('leader.acquired', 'leader', epoch=2)
        with self.assertRaises(StaleEpoch):
            self.ledger.append('send', 'leader', epoch=1)
        self.ledger.append('send', 'leader', epoch=2)   # current epoch still writes

class LockTest(Fixture):
    def test_second_leader_refused_then_takes_over_with_higher_epoch(self):
        lock = os.path.join(self.d, 'data', 'leader.lock')
        a = Leader(self.ledger, lock)
        self.assertEqual(a.acquire(), 1)
        code = f"import sys; sys.path.insert(0, {os.path.dirname(os.path.dirname(os.path.abspath(__file__)))!r});" \
               f"from society.ledger import Ledger; from society.lock import Leader;" \
               f"print(Leader(Ledger({os.path.join(self.d, 'data')!r}), {lock!r}).acquire())"
        self.assertEqual(subprocess.run([sys.executable, '-c', code], capture_output=True, text=True).stdout.strip(), 'None')
        a.release()
        self.assertEqual(subprocess.run([sys.executable, '-c', code], capture_output=True, text=True).stdout.strip(), '2')
        with self.assertRaises(StaleEpoch):   # the old leader can no longer write
            a.write('send')

class MsgLogTest(Fixture):
    def test_ack_states(self):
        d = {r['id']: r for r in msglog.deliveries(self.outbox, NOW)}
        self.assertEqual(d['a']['state'], 'acked')
        self.assertEqual((d['b']['state'], d['b']['resends']), ('late', 1))
        self.assertEqual(msglog.deliveries(self.outbox, NOW - 600)[-1]['state'], 'pending')

    def test_save_message_verbatim(self):
        p = os.path.join(self.d, 'messages.jsonl')
        msglog.save_message(p, 'terminal', 'yes  exact words!', iso(NOW))
        self.assertEqual(json.loads(open(p).read())['text'], 'yes  exact words!')

class BoardTest(Fixture):
    def test_rows_states_and_flags(self):
        rows = {r['id']: r for r in board.build(self.orders, self.reports, self.outbox, NOW)}
        self.assertEqual(sorted(rows), ['1', '2', '3', '4'])                 # shipped is off the board
        self.assertEqual(rows['1']['report']['status'], 'progress')
        self.assertEqual(rows['1']['ack']['state'], 'acked')
        self.assertEqual(rows['1']['flags'], [])
        self.assertIn('no owner after 15 min (L18)', rows['2']['flags'])
        self.assertIn('building, no report for 3 h+', rows['3']['flags'])
        self.assertIn('last message to the tab not acked in 5 min (L19)', rows['3']['flags'])

    def test_sync_records_only_changes(self):
        st = os.path.join(self.d, 'state.json')
        rows = board.build(self.orders, self.reports, self.outbox, NOW)
        self.assertEqual(len(board.sync(self.ledger, rows, st)), 4)
        self.assertEqual(board.sync(self.ledger, rows, st), [])
        rows[0]['state'] = 'ready-for-check'
        moved = board.sync(self.ledger, rows, st)
        self.assertEqual((len(moved), moved[0]['data']['from'], moved[0]['data']['to']), (1, 'building', 'ready-for-check'))

    def test_waiting_owner_and_old_waiting_aidan_alias(self):
        with open(self.orders, 'a') as f:
            f.write('\t'.join(['6', short(NOW - 600), 'p', 'Web', 'waiting-aidan', 'old ledger row'] + [''] * 7) + '\n')
            f.write('\t'.join(['7', short(NOW - 600), 'p', 'Web', 'waiting-owner', 'new name'] + [''] * 7) + '\n')
        rows = {r['id']: r for r in board.build(self.orders, self.reports, self.outbox, NOW)}
        self.assertEqual((rows['6']['state'], rows['7']['state']), ('waiting-owner', 'waiting-owner'))
        self.assertNotIn('waiting-aidan', board.OPEN)

    def test_sources_never_written(self):
        before = [os.stat(p).st_mtime_ns for p in (self.orders, self.reports)]
        board.sync(self.ledger, board.build(self.orders, self.reports, self.outbox, NOW), os.path.join(self.d, 's.json'))
        self.assertEqual(before, [os.stat(p).st_mtime_ns for p in (self.orders, self.reports)])

class GraderTest(Fixture):
    def test_queue_proofs_and_grade_with_stub(self):
        rows = board.build(self.orders, self.reports, self.outbox, NOW)
        q = grader.queue(rows)
        self.assertEqual([r['id'] for r in q], ['4'])
        files = grader.proofs(self.reports, '4')
        self.assertEqual(files, [self.proof])                               # /nope (missing) is dropped
        stub = os.path.join(self.d, 'gc'); open(stub, 'w').write('#!/bin/sh\necho \'{"overall": 9, "summary": "proven"}\'\n'); os.chmod(stub, 0o755)
        grader.GRADE_CLEAN = stub
        e = grader.grade(self.ledger, q[0], files)
        self.assertEqual((e['type'], e['order'], e['data']['score']), ('grade.result', '4', 9))

class SlothTest(Fixture):
    def test_dry_run_plans_each_flag_once_then_live_nudges_only(self):
        rows = board.build(self.orders, self.reports, self.outbox, NOW)
        said, log = [], os.path.join(self.d, 'sloth.log')
        say = lambda tab, text: said.append((tab, text)) or subprocess.CompletedProcess([], 0, 'working', '')
        first = sloth.run(self.ledger, rows, log=log, now=NOW, say=say, owners=sloth.owners_by_project(board._tsv(self.orders)))
        self.assertIn('Proposed owner: Web.', [e['data']['text'] for e in first if e['order'] == '2'][0])
        self.assertEqual(sorted((e['order'], e['data']['action']) for e in first),
                         [('2', 'propose-owner'), ('3', 'nudge'), ('3', 'resend')])
        self.assertEqual(said, [])                                            # dry-run types nothing
        self.assertEqual(sloth.run(self.ledger, rows, log=log, now=NOW + 60, say=say), [])   # no repeats inside the cooldown
        live = sloth.run(self.ledger, rows, live={'nudge'}, log=log, now=NOW + 120, say=say)
        self.assertEqual([(e['order'], e['data']['action'], e['data']['mode']) for e in live], [('3', 'nudge', 'live')])
        self.assertEqual(said[0][0], 'Ops')
        self.assertEqual(len(open(log).read().splitlines()), 4)

    def test_one_unread_message_is_resent_once_for_many_orders(self):
        rows = board.build(self.orders, self.reports, self.outbox, NOW)
        twin = dict(next(r for r in rows if r['id'] == '3'), id='9')
        acts = sloth.run(self.ledger, rows + [twin], now=NOW, say=None)
        self.assertEqual(sum(e['data']['action'] == 'resend' for e in acts), 1)

class SkillsTest(Fixture):
    def setUp(self):
        super().setUp()
        self.pb = os.path.join(self.d, 'g', 'web', 'PLAYBOOK.md'); os.makedirs(os.path.dirname(self.pb))
        open(self.pb, 'w').write('# x\n## Skills\n| Step | Skill | Why |\n|---|---|---|\n| 1 | `website-build` | a |\n| 2 | impeccable, tdd | b |\n## Protocol\n1.\n')

    def test_check_used_flags_missing_and_honours_skip(self):
        u = os.path.join(self.d, 'skills-used.txt')
        open(u, 'w').write('website-build\nskip: tdd no code in this job\n')
        self.assertEqual(skills.check_used(self.pb, u), ['impeccable'])

    def test_report_adopt_retire_and_coverage(self):
        inst = {'website-build': NOW - 90 * 86400, 'impeccable': NOW - 90 * 86400, 'tdd': NOW - 90 * 86400,
                'old-thing': NOW - 90 * 86400, 'shiny-new': NOW - 86400}
        r = skills.report(inst, {'website-build': 5, 'ponytail:tdd': 1}, [self.pb], NOW)
        self.assertEqual(r['adopt'], ['shiny-new'])                 # new and in no playbook
        self.assertEqual(r['retire'], ['old-thing'])               # a brand-new skill is never a retire candidate
        self.assertEqual(r['playbook_unused'], ['impeccable'])     # named by a playbook, never called in 30 days

if __name__ == '__main__':
    unittest.main(verbosity=2)
