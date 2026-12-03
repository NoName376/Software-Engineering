"""Generates flows.json for the Practice #12 low-code solution (Node-RED + Dashboard 2.0).
Every node is a standard visual node (form, switch, change, inject, text, table, debug);
the only logic outside the node settings are JSONata expressions. No function nodes."""
import json

TAB = 'tab_room'
nodes = []
X = {}


def node(id, type, x, y, wires=None, **kw):
    n = {'id': id, 'type': type, 'z': TAB, 'x': x, 'y': y, **kw}
    if wires is not None:
        n['wires'] = wires
    nodes.append(n)
    return n


FMT = '$f := function($m){ $pad($string($floor($m/60)), -2, "0") & ":" & $pad($string($m % 60), -2, "0") }'
VALIDATION = ['MISSING_START', 'INVALID_DURATION', 'DURATION_TOO_LONG', 'START_IN_PAST', 'ENDS_AFTER_MIDNIGHT']

# ---------------------------------------------------------------- config nodes
config = [
    {'id': TAB, 'type': 'tab', 'label': 'Room availability (Practice #12)', 'disabled': False,
     'info': 'Low-code implementation of the shared contract: one fictional room (Athena 101), fixed current time 08:00, '
             'start time + duration (1–120 min) + blocked flag -> available, reasonCode, message. Bookings are read-only.'},
    {'id': 'ui_base', 'type': 'ui-base', 'name': 'Smart Campus', 'path': '/dashboard', 'appIcon': '',
     'includeClientData': True, 'acceptsClientConfig': ['ui-notification', 'ui-control'], 'showPathInSidebar': False,
     'headerContent': 'page', 'navigationStyle': 'none', 'titleBarStyle': 'default',
     'showReconnectNotification': True, 'notificationDisplayTime': 1, 'showDisconnectNotification': True, 'allowInstall': False},
    {'id': 'ui_theme', 'type': 'ui-theme', 'name': 'Campus theme',
     'colors': {'surface': '#2563eb', 'primary': '#2563eb', 'bgPage': '#f1f5f9', 'groupBg': '#ffffff', 'groupOutline': '#e2e8f0'},
     'sizes': {'density': 'default', 'pagePadding': '16px', 'groupGap': '16px', 'groupBorderRadius': '12px', 'widgetGap': '12px'}},
    {'id': 'ui_page', 'type': 'ui-page', 'name': 'Room Availability – Athena 101', 'ui': 'ui_base', 'path': '/room', 'icon': 'calendar-clock',
     'layout': 'grid', 'theme': 'ui_theme',
     'breakpoints': [{'name': 'Default', 'px': '0', 'cols': '3'}, {'name': 'Tablet', 'px': '576', 'cols': '6'},
                     {'name': 'Small Desktop', 'px': '768', 'cols': '9'}, {'name': 'Desktop', 'px': '1024', 'cols': '12'}],
     'order': 1, 'className': '', 'visible': 'true', 'disabled': 'false'},
]
for gid, name, order, width in [('g_req', 'Booking request', 1, '6'), ('g_book', 'Existing bookings (read-only)', 2, '6'),
                                ('g_res', 'Result', 3, '12')]:
    config.append({'id': gid, 'type': 'ui-group', 'name': name, 'page': 'ui_page', 'width': width, 'height': '1', 'order': order,
                   'showTitle': True, 'className': '', 'visible': 'true', 'disabled': 'false', 'groupType': 'default'})

# ---------------------------------------------------------------- start-up data
node('inject_start', 'inject', 150, 60, [['set_data']], name='On deploy: load fictional data', props=[{'p': 'payload'}],
     repeat='', crontab='', once=True, onceDelay='0.1', topic='', payload='', payloadType='date')
node('set_data', 'change', 420, 60, [['ui_table']], name='Set bookings, now = 08:00, table rows', rules=[
    {'t': 'set', 'p': 'bookings', 'pt': 'flow', 'to': json.dumps([
        {'id': 'b1', 'start': 540, 'end': 630, 'label': 'Lecture'},
        {'id': 'b2', 'start': 840, 'end': 900, 'label': 'Seminar'}]), 'tot': 'json'},
    {'t': 'set', 'p': 'now', 'pt': 'flow', 'to': '480', 'tot': 'num'},
    {'t': 'set', 'p': 'payload', 'pt': 'msg',
     'to': '(' + FMT + '; $flowContext("bookings").{"Booking": $f(start) & "–" & $f(end), "Type": label})', 'tot': 'jsonata'},
])
node('ui_table', 'ui-table', 680, 60, [[]], group='g_book', name='Bookings table', label='', order=1, width='0', height='0',
     maxrows=0, passthru=False, autocols=True, showSearch=False, deselect=True, selectionType='none', columns=[],
     mobileBreakpoint='sm', mobileBreakpointType='defaults', action='replace', className='')

# ---------------------------------------------------------------- form (inputs)
node('ui_form', 'ui-form', 130, 180, [['collect']], group='g_req', name='Booking request form', label='', order=1, width=0, height=0,
     options=[{'label': 'Start time', 'key': 'start', 'type': 'time', 'required': False, 'rows': None},
              {'label': 'Duration (minutes)', 'key': 'duration', 'type': 'number', 'required': False, 'rows': None},
              {'label': 'Room is blocked', 'key': 'blocked', 'type': 'switch', 'required': False, 'rows': None}],
     formValue={'start': '', 'duration': '', 'blocked': False}, payload='', submit='Check availability', cancel='Reset',
     resetOnSubmit=False, topic='topic', topicType='msg', splitLayout='', className='', passthru=False, dropdownOptions=[])
node('collect', 'change', 360, 180, [['sw_start']], name='Collect inputs (as text)', rules=[
    {'t': 'set', 'p': 'start', 'pt': 'msg', 'to': '$type(payload.start) = "string" ? $trim(payload.start) : ""', 'tot': 'jsonata'},
    {'t': 'set', 'p': 'duration', 'pt': 'msg',
     'to': '$type(payload.duration) = "number" ? $string(payload.duration) : ($type(payload.duration) = "string" ? $trim(payload.duration) : "")',
     'tot': 'jsonata'},
    {'t': 'set', 'p': 'blocked', 'pt': 'msg', 'to': 'payload.blocked = true', 'tot': 'jsonata'},
    {'t': 'set', 'p': 'bookings', 'pt': 'msg', 'to': 'bookings', 'tot': 'flow', 'dc': True},
])

# ---------------------------------------------------------------- validation chain (switch nodes)
def sw(id, x, y, name, prop, rule, ok, fail):
    node(id, 'switch', x, y, [[ok], [fail]], name=name, property=prop, propertyType='msg',
         rules=[rule, {'t': 'else'}], checkall='false', repair=False, outputs=2)


sw('sw_start', 580, 180, 'AC6: start is HH:MM?', 'start', {'t': 'regex', 'v': '^([01][0-9]|2[0-3]):[0-5][0-9]$', 'vt': 'str', 'case': False},
   'sw_dur_int', 'r_MISSING_START')
sw('sw_dur_int', 800, 180, 'AC2/AC6: whole minutes?', 'duration', {'t': 'regex', 'v': '^[0-9]+$', 'vt': 'str', 'case': False},
   'to_min', 'r_INVALID_DURATION')
node('to_min', 'change', 1040, 180, [['sw_dur_pos']], name='Convert to minutes', rules=[
    {'t': 'set', 'p': 'startMin', 'pt': 'msg', 'to': '$number($substringBefore(start, ":")) * 60 + $number($substringAfter(start, ":"))', 'tot': 'jsonata'},
    {'t': 'set', 'p': 'dur', 'pt': 'msg', 'to': '$number(duration)', 'tot': 'jsonata'},
    {'t': 'set', 'p': 'endMin', 'pt': 'msg', 'to': 'startMin + dur', 'tot': 'jsonata'},
])
sw('sw_dur_pos', 160, 300, 'AC2: duration > 0?', 'dur', {'t': 'gt', 'v': '0', 'vt': 'num'}, 'sw_dur_max', 'r_INVALID_DURATION')
sw('sw_dur_max', 380, 300, 'AC2: duration <= 120?', 'dur', {'t': 'lte', 'v': '120', 'vt': 'num'}, 'sw_future', 'r_DURATION_TOO_LONG')
sw('sw_future', 600, 300, 'AC1: start after now?', 'startMin', {'t': 'gt', 'v': 'now', 'vt': 'flow'}, 'sw_midnight', 'r_START_IN_PAST')
sw('sw_midnight', 820, 300, 'Ends by 24:00?', 'endMin', {'t': 'lte', 'v': '1440', 'vt': 'num'}, 'sw_blocked', 'r_ENDS_AFTER_MIDNIGHT')
node('sw_blocked', 'switch', 1040, 300, [['r_ROOM_BLOCKED'], ['find_clash']], name='AC4: room blocked?', property='blocked',
     propertyType='msg', rules=[{'t': 'true'}, {'t': 'else'}], checkall='false', repair=False, outputs=2)
node('find_clash', 'change', 180, 420, [['sw_clash']], name='AC3: find overlapping booking', rules=[
    {'t': 'set', 'p': 'clash', 'pt': 'msg', 'to': '$$.bookings[start < $$.endMin and $$.startMin < end][0]', 'tot': 'jsonata'},
])
node('sw_clash', 'switch', 420, 420, [['r_OK'], ['r_OVERLAP']], name='Overlap found?', property='clash', propertyType='msg',
     rules=[{'t': 'null'}, {'t': 'else'}], checkall='false', repair=False, outputs=2)

# ---------------------------------------------------------------- outcomes (AC5: decision only)
MESSAGES = {
    'OK': (True, '"Available: Athena 101 is free " & $f(startMin) & "–" & $f(endMin) & "."'),
    'OVERLAP': (False, '"Unavailable: " & $f(startMin) & "–" & $f(endMin) & " overlaps the booking " & $f(clash.start) & "–" & $f(clash.end) & "."'),
    'ROOM_BLOCKED': (False, '"Unavailable: Athena 101 is blocked."'),
    'MISSING_START': (False, '"Please enter a start time (HH:MM)."'),
    'INVALID_DURATION': (False, '"Duration must be a whole number of minutes greater than 0."'),
    'DURATION_TOO_LONG': (False, '(dur <= 9007199254740991 ? "Duration is " & $string(dur) & " minutes, but" : "Duration is too long:") & " a booking can be at most 120 minutes. Choose 120 minutes or less."'),
    'START_IN_PAST': (False, '"Start time must be in the future (after 08:00)."'),
    'ENDS_AFTER_MIDNIGHT': (False, '"The booking must end by 24:00."'),
}
y = 520
for i, (code, (avail, msg)) in enumerate(MESSAGES.items()):
    expr = '(' + FMT + '; {"available": ' + ('true' if avail else 'false') + ', "reasonCode": "' + code + '", "message": ' + msg + '})'
    node(f'r_{code}', 'change', 220 + (i % 2) * 300, y + (i // 2) * 50, [['show']], name=f'Result: {code}',
         rules=[{'t': 'set', 'p': 'payload', 'pt': 'msg', 'to': expr, 'tot': 'jsonata'}])

node('show', 'change', 840, 560, [['t_decision', 't_message', 't_reason', 'log']], name='Decision label', rules=[
    {'t': 'set', 'p': 'decision', 'pt': 'msg',
     'to': 'payload.available ? "Available" : (payload.reasonCode in ' + json.dumps(VALIDATION) + ' ? "Invalid input" : "Unavailable")',
     'tot': 'jsonata'},
])
for i, (tid, label, value) in enumerate([('t_decision', 'Decision', 'decision'), ('t_message', 'Message', 'payload.message'),
                                         ('t_reason', 'Reason code', 'payload.reasonCode')]):
    node(tid, 'ui-text', 1100, 500 + i * 50, None, group='g_res', order=i + 1, width='0', height='0', name=label, label=label,
         format='{{msg.payload}}', layout='row-left', style=False, font='', fontSize=16, color='#334155',
         wrapText=True, className=f'result-{value.split(".")[-1]}', value=value, valueType='msg')
node('log', 'debug', 1100, 660, [], name='Log decision (console)', active=True, tosidebar=True, console=True, tostatus=True,
     complete='payload', targetType='msg', statusVal='payload.reasonCode', statusType='msg')

POS = {
    'inject_start': (150, 60), 'set_data': (470, 60), 'ui_table': (760, 60),
    'ui_form': (150, 160), 'collect': (400, 160), 'sw_start': (640, 160), 'sw_dur_int': (900, 160), 'to_min': (1160, 160),
    'sw_dur_pos': (150, 260), 'sw_dur_max': (400, 260), 'sw_future': (640, 260), 'sw_midnight': (880, 260), 'sw_blocked': (1120, 260),
    'find_clash': (190, 360), 'sw_clash': (450, 360),
    'show': (980, 500), 'log': (1240, 640), 't_decision': (1240, 440), 't_message': (1240, 500), 't_reason': (1240, 560),
}
codes = ['OK', 'OVERLAP', 'ROOM_BLOCKED', 'MISSING_START', 'INVALID_DURATION', 'DURATION_TOO_LONG', 'START_IN_PAST', 'ENDS_AFTER_MIDNIGHT']
for i, c in enumerate(codes):
    POS['r_' + c] = (230 + (i % 2) * 380, 460 + (i // 2) * 60)
for n in nodes:
    if n['id'] in POS:
        n['x'], n['y'] = POS[n['id']]
flow = config + nodes
json.dump(flow, open('flows.json', 'w'), indent=4, ensure_ascii=False)
print(len(flow), 'nodes written')
