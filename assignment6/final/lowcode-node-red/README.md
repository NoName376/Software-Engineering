# Low-code version – Node-RED 4.1.18 + FlowFuse Dashboard 2.0 (1.37.0)

The same feature as the code-based version (`docs/feature-contract.md`), built only from visual nodes:
form, button, switch, change, inject, table, text and debug, plus JSONata expressions.
There are no function nodes and no ui-template nodes. The state (`flow.events`) is kept in Node-RED memory and shared by all users of the dashboard.

## Run

```bash
cd lowcode-node-red
npm ci
cp settings.example.js settings.js
node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 10))" 'choose-a-password'   # paste the hash into settings.js
npx node-red -u . -s settings.js | tee node-red.log
```

- Dashboard: http://127.0.0.1:1880/dashboard/events
- Editor: http://127.0.0.1:1880/ (login required)

Node-RED listens on 127.0.0.1 only. Palette installs are disabled, and function nodes cannot load external modules.
`flows.json` is generated from `../shared/events.json` by `build_flow.py`; it can also be imported and edited in the editor.

## Platform restrictions and workarounds

- **No Unicode classes in switch-node regex.** `\p{L}` cannot be used. Workaround: explicit Latin, Latin-1, Latin Extended-A and Cyrillic (incl. Kazakh) ranges. Names in other scripts (e.g. Greek) are rejected, while the code-based version accepts them (differential test D1).
- **ui-form dropdown has no "empty" option.** Use **Clear** to unselect the event.
- **No colour-coded result.** Coloured output would need a ui-template (code), so the result is shown as four text fields.
- **No public demo.** Node-RED needs a running Node.js server, so it was run on 127.0.0.1 only.
- **SIMULATED:** the current time is fixed at 2026-12-01 12:00, as in the code-based version.
