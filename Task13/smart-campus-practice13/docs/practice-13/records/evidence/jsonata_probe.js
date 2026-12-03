// Evaluates the low-code DURATION_TOO_LONG expression from flows.json with Node-RED's own JSONata.
// usage: node jsonata_probe.js <flows.json> <duration>...
const jsonata = require('/home/claude/p12/lowcode/node_modules/@node-red/util/lib/jsonata');
const flows = require(require('path').resolve(process.argv[2]));
const node = flows.find((n) => n.id === 'r_DURATION_TOO_LONG');
const expr = jsonata(node.rules[0].to);
(async () => {
  for (const d of process.argv.slice(3)) {
    const out = await expr.evaluate({ dur: Number(d) });
    console.log(JSON.stringify(d), '->', out.message);
  }
})();
