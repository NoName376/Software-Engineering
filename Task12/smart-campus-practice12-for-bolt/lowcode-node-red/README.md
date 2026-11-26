# Low-code solution – Node-RED + FlowFuse Dashboard 2.0 (Practice #12)

The same Smart Campus contract as the code-based single-room view, built from visual Node-RED nodes.
The flow has **no function nodes and no custom templates**. All logic is in node settings (switch rules and change rules) and short JSONata expressions.

| Item | Value |
| --- | --- |
| Platform | Node-RED 4.1.18 (open source, self-hosted, free) |
| UI | @flowfuse/node-red-dashboard 1.37.0 (Dashboard 2.0) |
| Flow | `flows.json` – 1 tab, 35 nodes (8 switch, 13 change, 1 form, 1 table, 3 text, 1 inject, 1 debug, 7 config) |
| Dashboard | http://127.0.0.1:1880/dashboard/room |
| Editor | http://127.0.0.1:1880/ (login required) |

## Run locally

```bash
cd lowcode-node-red
npm ci                      # or: npm install (exact versions in package.json)
cp settings.example.js settings.js
# create an admin password hash and paste it into settings.js (adminAuth.users[0].password):
node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 10))" 'choose-a-password'
npx node-red -u . -s settings.js | tee node-red.log
```

The settings bind Node-RED to `127.0.0.1` only, require a login for the editor and admin API, and disable palette installs and external modules in function nodes.
Never commit `settings.js`, `.admin_password` or `node-red.log` (see `.gitignore`).

## How the flow works

1. **On deploy** an inject node loads the fictional bookings (09:00–10:30, 14:00–15:00) and the fixed current time 08:00 into flow context, and fills the bookings table.
2. **Booking request form** (`ui-form`): start time, duration, "Room is blocked" switch, "Check availability".
3. **Validation chain** (switch nodes): start is HH:MM → duration is whole minutes → duration > 0 → duration ≤ 120 → start after now → ends by 24:00.
4. **Availability**: blocked switch → JSONata filter `$$.bookings[start < $$.endMin and $$.startMin < end][0]` → overlap found?
5. **Result** change nodes set `{ available, reasonCode, message }` (same texts as the code-based solution). Three `ui-text` widgets show them, and a debug node logs each decision.

Bookings are only read; no node writes `flow.bookings` after start-up (AC5, test T8).

`build_flow.py` regenerates `flows.json` (used to keep node positions and texts reproducible).

## Known limitations (recorded in the report)

- The last result stays visible when an input is edited. `ui-form` has no "changed" event, so clearing it needs a custom `ui-template`.
- Plain text result: colour-coded panels need a `ui-template` (Vue/HTML code).
- No public live demo: Node-RED needs a running Node.js server. It cannot be published as a static page like the Bolt project.
- The current time is simulated (fixed 08:00), exactly as in the code-based solution.
