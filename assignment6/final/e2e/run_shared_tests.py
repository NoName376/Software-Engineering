"""Runs the shared test cases (shared/test-cases.json) in order through the UI of either implementation.
usage: python3 e2e/run_shared_tests.py code|lowcode <base-url> <out-dir> [cases.json]
  code:    npm run build && npm run preview      -> http://localhost:4173
  lowcode: see lowcode-node-red/README.md        -> http://127.0.0.1:1880
Env: CHROME_PATH (optional), NODE_RED_LOG (default lowcode-node-red/node-red.log)."""
import json, os, sys, time
from playwright.sync_api import sync_playwright

track, base, out = sys.argv[1], sys.argv[2], sys.argv[3]
cases_file = sys.argv[4] if len(sys.argv) > 4 else os.path.join(os.path.dirname(__file__), '..', 'shared', 'test-cases.json')
CASES = json.load(open(cases_file, encoding='utf-8'))
LOG = os.environ.get('NODE_RED_LOG', os.path.join(os.path.dirname(__file__), '..', 'lowcode-node-red', 'node-red.log'))
os.makedirs(out, exist_ok=True)


def decisions_logged():
    """The low-code flow logs one 'reasonCode' line per decision (debug node, console=true)."""
    with open(LOG, encoding='utf-8', errors='ignore') as f:
        return sum('reasonCode' in line for line in f)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None)
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.goto(base + ('/' if track == 'code' else '/dashboard/events'))
    pg.wait_for_load_state('networkidle')
    pg.wait_for_timeout(1500)
    rows = []
    for c in CASES:
        t0 = time.time()
        if track == 'code':
            if c['resetBefore']:
                pg.click('#reset-data')
            pg.fill('#studentId', c['studentId'])
            pg.fill('#studentName', c['name'])
            pg.select_option('#eventId', c['eventId'])
            pg.click('#register-btn')
            pg.wait_for_selector('#result[data-reason]')
            code = pg.get_attribute('#result', 'data-reason')
            seats = pg.get_attribute('#result', 'data-seats')
            msg = pg.inner_text('#result .result-message')
        else:
            if c['resetBefore']:
                pg.get_by_role('button', name='Reset demo data').click()
                pg.wait_for_timeout(400)
            pg.get_by_role('button', name='Clear').click()
            inputs = pg.locator('input[type=text]')
            inputs.nth(0).fill(c['studentId'])
            inputs.nth(1).fill(c['name'])
            if c['eventId']:
                pg.locator('.v-select').first.click()
                pg.locator('.v-list-item', has_text=c['eventId'] + ' –').first.click()
            n0 = decisions_logged()
            pg.get_by_role('button', name='Register').click()
            for _ in range(80):  # wait for exactly one new decision, so a previous result is never read
                if decisions_logged() > n0:
                    break
                pg.wait_for_timeout(50)
            pg.wait_for_timeout(300)
            text = lambda cls: pg.locator('.' + cls).inner_text().split('\n')[-1].strip()
            code, seats, msg = text('result-reasonCode'), text('result-seatsLeft'), text('result-message')
            seats = '' if seats == '–' else seats
        exp_seats = '' if c['expectedSeatsLeft'] is None else str(c['expectedSeatsLeft'])
        ok = code == c['expectedCode'] and seats == exp_seats and msg == c['expectedMessage']
        pg.screenshot(path=f"{out}/{c['id']}.png", full_page=True)
        rows.append({'id': c['id'], 'purpose': c['purpose'], 'expected': f"{c['expectedCode']}, seats {exp_seats or '–'}",
                     'observed': f"{code}, seats {seats or '–'}", 'message': msg, 'pass': ok, 'ms': int((time.time() - t0) * 1000)})
    b.close()

json.dump(rows, open(f'{out}/results.json', 'w'), indent=2, ensure_ascii=False)
for r in rows:
    print(f"{r['id']}  {'PASS' if r['pass'] else 'FAIL'}  expected {r['expected']:<28} observed {r['observed']:<28} {r['message']}")
print(f"{track}: {sum(r['pass'] for r in rows)}/{len(rows)} passed")
