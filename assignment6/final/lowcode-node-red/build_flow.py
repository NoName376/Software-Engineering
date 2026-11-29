"""Generates flows.json for the Assignment #06 low-code solution (Node-RED 4 + Dashboard 2.0).
Only standard visual nodes (form, button, switch, change, inject, table, text, debug) and JSONata
expressions are used; no function nodes, no ui-template. Data: ../shared/events.json."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = json.load(open(os.path.join(HERE, '..', 'shared', 'events.json')))
TAB = 'tab_events'
nodes = []


def node(id, type, x, y, wires=None, **kw):
    n = {'id': id, 'type': type, 'z': TAB, 'x': x, 'y': y, **kw}
    if wires is not None:
        n['wires'] = wires
    nodes.append(n)
    return n


# Node-RED switch regex has no Unicode "u" flag, so \p{L} cannot be used.
# WORKAROUND: explicit Latin, Latin-1, Latin Extended-A, Cyrillic and Kazakh letter ranges.
LETTERS = 'A-Za-zÀ-ÖØ-öø-ÿĀ-ſЀ-ӿ'
NAME_RE = f'^[{LETTERS}][{LETTERS} \'-]{{1,39}}$'
SEATS = '($e := $$.ev; $exists($e) ? $e.capacity - $count($e.registered) : null)'

config = [
    {'id': TAB, 'type': 'tab', 'label': 'Event registration (Assignment #06)', 'disabled': False,
     'info': 'Low-code implementation of docs/feature-contract.md. State: flow.events (in memory). Simulated now: flow.now.'},
    {'id': 'ui_base', 'type': 'ui-base', 'name': 'Student Event Organizer', 'path': '/dashboard', 'appIcon': '',
     'includeClientData': True, 'acceptsClientConfig': ['ui-notification', 'ui-control'], 'showPathInSidebar': False,
     'headerContent': 'page', 'navigationStyle': 'none', 'titleBarStyle': 'default',
     'showReconnectNotification': True, 'notificationDisplayTime': 1, 'showDisconnectNotification': True, 'allowInstall': False},
    {'id': 'ui_theme', 'type': 'ui-theme', 'name': 'Events theme',
     'colors': {'surface': '#4f46e5', 'primary': '#4f46e5', 'bgPage': '#f1f5f9', 'groupBg': '#ffffff', 'groupOutline': '#e2e8f0'},
     'sizes': {'density': 'default', 'pagePadding': '16px', 'groupGap': '16px', 'groupBorderRadius': '12px', 'widgetGap': '12px'}},
    {'id': 'ui_page', 'type': 'ui-page', 'name': 'Student Event Organizer – Register', 'ui': 'ui_base', 'path': '/events',
     'icon': 'calendar', 'layout': 'grid', 'theme': 'ui_theme',
     'breakpoints': [{'name': 'Default', 'px': '0', 'cols': '3'}, {'name': 'Tablet', 'px': '576', 'cols': '6'},
                     {'name': 'Small Desktop', 'px': '768', 'cols': '9'}, {'name': 'Desktop', 'px': '1024', 'cols': '12'}],
     'order': 1, 'className': '', 'visible': 'true', 'disabled': 'false'},
]
for gid, name, order, width in [('g_form', 'Register', 1, '5'), ('g_events', 'Events', 2, '7'), ('g_result', 'Result', 3, '5')]:
    config.append({'id': gid, 'type': 'ui-group', 'name': name, 'page': 'ui_page', 'width': width, 'height': '1', 'order': order,
                   'showTitle': True, 'className': '', 'visible': 'true', 'disabled': 'false', 'groupType': 'default'})

# ------------------------------------------------------------------ start-up and reset
node('inject_start', 'inject', 140, 60, [['load_data']], name='On deploy', props=[{'p': 'payload'}],
     repeat='', crontab='', once=True, onceDelay='0.1', topic='', payload='', payloadType='date')
node('btn_reset', 'ui-button', 140, 110, [['load_data']], group='g_form', name='Reset demo data', label='Reset demo data',
     order=2, width='0', height='0', emulateClick=False, tooltip='', color='', bgcolor='', className='reset-btn', icon='refresh',
     iconPosition='left', payload='reset', payloadType='str', topic='reset', topicType='str', buttonColor='', textColor='',
     iconColor='', enableClick=True, enablePointerdown=False, pointerdownPayload='', pointerdownPayloadType='str',
     enablePointerup=False, pointerupPayload='', pointerupPayloadType='str')
node('load_data', 'change', 400, 80, [['refresh_table', 'reset_texts']], name='Load fictional data (start / reset)', rules=[
    {'t': 'set', 'p': 'events', 'pt': 'flow', 'to': json.dumps(DATA['events'], ensure_ascii=False), 'tot': 'json'},
    {'t': 'set', 'p': 'now', 'pt': 'flow', 'to': DATA['now'], 'tot': 'str'},
])
node('reset_texts', 'change', 680, 120, [['t_status', 't_message', 't_reason', 't_seats']], name='Result: "Demo data was reset."', rules=[
    {'t': 'set', 'p': 'payload', 'pt': 'msg',
     'to': '{"status": "–", "reasonCode": "–", "message": "Demo data was reset.", "seatsLeft": "–"}', 'tot': 'jsonata'},
])

# ------------------------------------------------------------------ form and validation (AC1)
node('ui_form', 'ui-form', 140, 200, [['collect']], group='g_form', name='Registration form', label='', order=1, width=0, height=0,
     options=[{'label': 'Student ID', 'key': 'studentId', 'type': 'text', 'required': False, 'rows': None},
              {'label': 'Name', 'key': 'name', 'type': 'text', 'required': False, 'rows': None},
              {'label': 'Event', 'key': 'eventId', 'type': 'dropdown', 'required': False, 'rows': None}],
     formValue={'studentId': '', 'name': '', 'eventId': ''}, payload='', submit='Register', cancel='Clear',
     resetOnSubmit=False, topic='topic', topicType='msg', splitLayout='', className='', passthru=False,
     dropdownOptions=[{'dropdown': 'eventId', 'value': e['id'], 'label': f"{e['id']} – {e['title']}"} for e in DATA['events']])
node('collect', 'change', 380, 200, [['sw_id']], name='Collect and trim inputs', rules=[
    {'t': 'set', 'p': 'studentId', 'pt': 'msg', 'to': '$type(payload.studentId) = "string" ? $trim(payload.studentId) : ""', 'tot': 'jsonata'},
    {'t': 'set', 'p': 'name', 'pt': 'msg', 'to': '$type(payload.name) = "string" ? $trim(payload.name) : ""', 'tot': 'jsonata'},
    {'t': 'set', 'p': 'eventId', 'pt': 'msg', 'to': '$type(payload.eventId) = "string" ? $trim(payload.eventId) : ""', 'tot': 'jsonata'},
    {'t': 'set', 'p': 'events', 'pt': 'msg', 'to': 'events', 'tot': 'flow', 'dc': True},
    {'t': 'set', 'p': 'now', 'pt': 'msg', 'to': 'now', 'tot': 'flow'},
    {'t': 'set', 'p': 'ev', 'pt': 'msg', 'to': 'events[id = $$.eventId]', 'tot': 'jsonata'},
])


def sw(id, x, y, name, prop, rule, ok, fail, ptype='msg'):
    node(id, 'switch', x, y, [[ok], [fail]], name=name, property=prop, propertyType=ptype,
         rules=[rule, {'t': 'else'}], checkall='false', repair=False, outputs=2)


sw('sw_id', 620, 200, 'AC1: ID = S + 4 digits?', 'studentId', {'t': 'regex', 'v': '^S[0-9]{4}$', 'vt': 'str', 'case': False},
   'sw_name', 'r_INVALID_STUDENT_ID')
sw('sw_name', 860, 200, 'AC1: name 2–40 letters?', 'name', {'t': 'regex', 'v': NAME_RE, 'vt': 'str', 'case': False},
   'sw_event', 'r_INVALID_NAME')
# core rules (AC2–AC5)
sw('sw_event', 140, 300, 'AC5: event exists?', 'ev', {'t': 'nnull'}, 'sw_cancel', 'r_UNKNOWN_EVENT')
sw('sw_cancel', 380, 300, 'AC4: cancelled?', 'ev.status', {'t': 'eq', 'v': 'cancelled', 'vt': 'str'}, 'r_EVENT_CANCELLED', 'sw_deadline')
sw('sw_deadline', 620, 300, 'AC4: deadline passed?', 'now >= ev.deadline', {'t': 'true'}, 'r_REGISTRATION_CLOSED', 'sw_dup', ptype='jsonata')
sw('sw_dup', 860, 300, 'AC2: already registered?', '$count(ev.registered[studentId = $$.studentId]) > 0', {'t': 'true'},
   'r_DUPLICATE', 'sw_full', ptype='jsonata')
sw('sw_full', 140, 400, 'AC3: no seats left?', 'ev.capacity - $count(ev.registered) <= 0', {'t': 'true'},
   'r_EVENT_FULL', 'do_register', ptype='jsonata')
node('do_register', 'change', 400, 400, [['r_REGISTERED']], name='Add registration (flow.events)', rules=[
    {'t': 'set', 'p': 'events', 'pt': 'flow',
     'to': '$map(events, function($e){ $e.id = $$.eventId ? $merge([$e, {"registered": $append($e.registered, [{"studentId": $$.studentId, "name": $$.name}])}]) : $e })',
     'tot': 'jsonata'},
    {'t': 'set', 'p': 'ev', 'pt': 'msg', 'to': '$flowContext("events")[id = $$.eventId]', 'tot': 'jsonata'},
])

# ------------------------------------------------------------------ outcomes (identical messages)
MSG = {
    'REGISTERED': '"Registered: " & name & " (" & studentId & ") for " & ev.title & ". Seats left: " & $string(ev.capacity - $count(ev.registered)) & "."',
    'INVALID_STUDENT_ID': '"Student ID must be S followed by 4 digits, e.g. S1234."',
    'INVALID_NAME': '"Name must be 2–40 letters (spaces, - and \' allowed)."',
    'UNKNOWN_EVENT': '"Please choose an event from the list."',
    'EVENT_CANCELLED': '"Registration failed: " & ev.title & " is cancelled."',
    'REGISTRATION_CLOSED': '"Registration failed: the deadline for " & ev.title & " has passed."',
    'DUPLICATE': 'studentId & " is already registered for " & ev.title & "."',
    'EVENT_FULL': '"Registration failed: " & ev.title & " is full."',
}
for i, (code, msg) in enumerate(MSG.items()):
    status = 'REGISTERED' if code == 'REGISTERED' else 'REJECTED'
    expr = '{"status": "' + status + '", "reasonCode": "' + code + '", "message": ' + msg + ', "seatsLeft": ' + SEATS + '}'
    node(f'r_{code}', 'change', 180 + (i % 2) * 380, 500 + (i // 2) * 60, [['show']], name=f'Result: {code}',
         rules=[{'t': 'set', 'p': 'payload', 'pt': 'msg', 'to': expr, 'tot': 'jsonata'}])

node('show', 'change', 900, 520, [['t_status', 't_message', 't_reason', 't_seats', 'log', 'refresh_table']], name='Format seats for display',
     rules=[{'t': 'set', 'p': 'payload.seatsLeft', 'pt': 'msg', 'to': 'payload.seatsLeft = null ? "–" : $string(payload.seatsLeft)', 'tot': 'jsonata'}])
for i, (tid, label, value) in enumerate([('t_status', 'Status', 'payload.status'), ('t_message', 'Message', 'payload.message'),
                                         ('t_reason', 'Reason code', 'payload.reasonCode'), ('t_seats', 'Seats left', 'payload.seatsLeft')]):
    node(tid, 'ui-text', 1180, 460 + i * 50, None, group='g_result', order=i + 1, width='0', height='0', name=label, label=label,
         format='{{msg.payload}}', layout='row-left', style=False, font='', fontSize=16, color='#334155',
         wrapText=True, className=f'result-{value.split(".")[-1]}', value=value, valueType='msg')
node('log', 'debug', 1180, 680, [], name='Log decision (console)', active=True, tosidebar=True, console=True, tostatus=True,
     complete='payload', targetType='msg', statusVal='payload.reasonCode', statusType='msg')

# ------------------------------------------------------------------ events table (AC6 output)
node('refresh_table', 'change', 900, 80, [['ui_table']], name='Events table rows', rules=[
    {'t': 'set', 'p': 'payload', 'pt': 'msg',
     'to': '($now := $flowContext("now"); $flowContext("events").{"ID": id, "Title": title, "Deadline": $replace(deadline, "T", " "), '
           '"Status": status = "cancelled" ? "cancelled" : ($now >= deadline ? "closed" : "open"), '
           '"Seats left": $string(capacity - $count(registered)) & " / " & $string(capacity)})',
     'tot': 'jsonata'}])
node('ui_table', 'ui-table', 1180, 80, [[]], group='g_events', name='Events table', label='', order=1, width='0', height='0',
     maxrows=0, passthru=False, autocols=True, showSearch=False, deselect=True, selectionType='none', columns=[],
     mobileBreakpoint='sm', mobileBreakpointType='defaults', action='replace', className='events-table')

json.dump(config + nodes, open(os.path.join(HERE, 'flows.json'), 'w'), indent=4, ensure_ascii=False)
print(len(config + nodes), 'nodes written')
