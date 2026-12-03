"""Runs the same eight test cases (T1–T8) through the UI of both implementations
with Playwright and writes a results table plus one screenshot per case.
usage: python3 e2e/run_shared_tests.py code|lowcode <base-url> <out-dir> [extra]
  code:    npm run build && npm run preview   -> base-url http://localhost:4173
  lowcode: see lowcode-node-red/README.md     -> base-url http://127.0.0.1:1880
Env: NODE_RED_PASSWORD_FILE, NODE_RED_LOG (default lowcode-node-red/...), CHROME_PATH (optional)."""
import json, sys, time, os, base64, urllib.request
from playwright.sync_api import sync_playwright

CASES = [
    # id, start, duration, blocked, expected available, expected reason, expected message
    ('T1', '11:00', '60', False, True, 'OK', 'Available: Athena 101 is free 11:00–12:00.'),
    ('T2', '09:30', '60', False, False, 'OVERLAP', 'Unavailable: 09:30–10:30 overlaps the booking 09:00–10:30.'),
    ('T3', '11:00', '60', True, False, 'ROOM_BLOCKED', 'Unavailable: Athena 101 is blocked.'),
    ('T4', '11:00', '0', False, False, 'INVALID_DURATION', 'Duration must be a whole number of minutes greater than 0.'),
    ('T5', '11:00', '121', False, False, 'DURATION_TOO_LONG', 'Duration is 121 minutes, but a booking can be at most 120 minutes. Choose 120 minutes or less.'),
    ('T6', '07:30', '30', False, False, 'START_IN_PAST', 'Start time must be in the future (after 08:00).'),
    ('T7', '10:30', '30', False, True, 'OK', 'Available: Athena 101 is free 10:30–11:00.'),
]

EXTRA = [
    ('X1', '', '60', False, False, 'MISSING_START', 'Please enter a start time (HH:MM).'),
    ('X2', '11:00', '', False, False, 'INVALID_DURATION', 'Duration must be a whole number of minutes greater than 0.'),
    ('X3', '11:00', '1.5', False, False, 'INVALID_DURATION', 'Duration must be a whole number of minutes greater than 0.'),
    ('X4', '11:00', '-10', False, False, 'INVALID_DURATION', 'Duration must be a whole number of minutes greater than 0.'),
    ('X5', '11:00', '120', False, True, 'OK', 'Available: Athena 101 is free 11:00–13:00.'),
    ('X6', '08:00', '30', False, False, 'START_IN_PAST', 'Start time must be in the future (after 08:00).'),
    ('X7', '23:30', '60', False, False, 'ENDS_AFTER_MIDNIGHT', 'The booking must end by 24:00.'),
    ('X8', '09:30', '60', True, False, 'ROOM_BLOCKED', 'Unavailable: Athena 101 is blocked.'),
    ('X9', '13:00', '60', False, True, 'OK', 'Available: Athena 101 is free 13:00–14:00.'),
    ('X10', '11:00', '99999999999999999999', False, False, 'DURATION_TOO_LONG',
     'Duration is too long: a booking can be at most 120 minutes. Choose 120 minutes or less.'),
    ('X11', '11:00', '9007199254740991', False, False, 'DURATION_TOO_LONG',
     'Duration is 9007199254740991 minutes, but a booking can be at most 120 minutes. Choose 120 minutes or less.'),
]
track, base, out = sys.argv[1], sys.argv[2], sys.argv[3]
if len(sys.argv) > 4 and sys.argv[4] == 'extra':
    CASES = EXTRA
os.makedirs(out, exist_ok=True)


def lowcode_bookings():
    """Read the flow context through the authenticated admin API (read-only GET)."""
    pw = open(os.environ.get('NODE_RED_PASSWORD_FILE', 'lowcode-node-red/.admin_password')).read().strip()
    req = urllib.request.Request('http://127.0.0.1:1880/auth/token', method='POST',
                                 data=json.dumps({'client_id': 'node-red-admin', 'grant_type': 'password', 'scope': '*',
                                                  'username': 'admin', 'password': pw}).encode(),
                                 headers={'Content-Type': 'application/json'})
    token = json.load(urllib.request.urlopen(req))['access_token']
    req = urllib.request.Request('http://127.0.0.1:1880/context/flow/tab_room/bookings',
                                 headers={'Authorization': 'Bearer ' + token})
    data = json.load(urllib.request.urlopen(req))
    return data['memory']['msg'] if 'memory' in data else data['msg']


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None)
    pg = b.new_page(viewport={'width': 1280, 'height': 900}, device_scale_factor=1)
    url = base + ('/' if track == 'code' else '/dashboard/room')
    pg.goto(url)
    pg.wait_for_load_state('networkidle')
    pg.wait_for_timeout(1500)

    def bookings_snapshot():
        if track == 'code':
            return pg.locator('[data-testid=bookings]').inner_text()
        return lowcode_bookings()

    before = bookings_snapshot()
    ui_before = pg.locator('table').inner_text() if track == 'lowcode' else before
    rows = []
    for cid, start, dur, blocked, exp_av, exp_code, exp_msg in CASES:
        t0 = time.time()
        if track == 'code':
            pg.fill('[data-testid=start]', start)
            pg.fill('[data-testid=duration]', dur)
            if pg.is_checked('[data-testid=blocked]') != blocked:
                pg.click('[data-testid=blocked]')
            pg.click('[data-testid=check]')
            pg.wait_for_selector('[data-testid=reason]')
            got_av = pg.inner_text('[data-testid=available]') == 'true'
            got_code = pg.inner_text('[data-testid=reason]')
            got_msg = pg.inner_text('[data-testid=message]')
        else:
            pg.fill('input[type=time]', start)
            pg.fill('input[type=number]', dur)
            sw = pg.locator('input[type=checkbox]')
            if sw.is_checked() != blocked:
                sw.click()
            # Each check writes one decision line to the Node-RED log (debug node, console=true).
            # Wait for exactly one new line, so a result from the previous case is never read.
            count = lambda: sum('reasonCode' in l for l in open(os.environ.get('NODE_RED_LOG', 'lowcode-node-red/node-red.log'), encoding='utf-8'))
            n0 = count()
            pg.get_by_role('button', name='Check availability').click()
            for _ in range(60):
                if count() > n0:
                    break
                pg.wait_for_timeout(50)
            pg.wait_for_timeout(250)  # let the dashboard render the new texts
            text = lambda cls: pg.locator('.' + cls).inner_text().split('\n')[-1].strip()
            got_code = text('result-reasonCode')
            got_msg = text('result-message')
            got_av = text('result-decision') == 'Available'
        ms = int((time.time() - t0) * 1000)
        pg.screenshot(path=f'{out}/{cid}.png', full_page=True)
        ok = (got_av == exp_av and got_code == exp_code and got_msg == exp_msg)
        rows.append({'id': cid, 'input': f'{start} + {dur} min, blocked={str(blocked).lower()}',
                     'expected': f'{"Available" if exp_av else "Unavailable"} / {exp_code}',
                     'observed': f'{"Available" if got_av else "Unavailable"} / {got_code}', 'message': got_msg,
                     'pass': ok, 'ms': ms})
    after = bookings_snapshot()
    ui_after = pg.locator('table').inner_text() if track == 'lowcode' else after
    t8 = before == after and ui_before == ui_after
    rows.append({'id': 'T8', 'input': 'bookings before vs after T1–T7',
                 'expected': 'unchanged', 'observed': 'unchanged' if t8 else 'CHANGED',
                 'message': json.dumps(after) if track == 'lowcode' else after.replace('\n', ' '), 'pass': t8, 'ms': 0})
    b.close()

json.dump(rows, open(f'{out}/results.json', 'w'), indent=2, ensure_ascii=False)
for r in rows:
    print(f"{r['id']}  {'PASS' if r['pass'] else 'FAIL'}  {r['input']:<38} expected {r['expected']:<30} observed {r['observed']:<30} {r['message']}")
print(f"{track}: {sum(r['pass'] for r in rows)}/{len(rows)} passed")
