// Compare the checked-in R2 Node-RED functions with R3 without starting a broker.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const model = html.split('<script id="model">')[1].split('</script>')[0];
const light = Function(model + ';return light')();
const nodes = require('./templates/flows.json');
const flow = new Map();
const run = {};
for (const n of nodes.filter(n => n.type === 'function')) {
  const execute = Function('msg', 'flow', n.func);
  run[n.id] = msg => execute(msg, flow);
}

function r2(payload) {
  const msg = run.cai_controller({topic: 'control', payload, res: {}});
  const [, response] = run.cai_calculate(run.cai_profile(run.cai_phase(msg)));
  assert.equal(response.statusCode, 200);
  return response.payload;
}

// The timed R2 sky peaks at 300 lx mEDI, equivalent to 375 lx outdoors in R3.
let count = 0;
for (const [wake, sleep] of [[420, 1380], [1200, 480]]) {
  for (const occupied of [true, false]) {
    flow.clear();
    const room = {wake, sleep, occupied, lux: 375, mode: 'auto'};
    for (let minute = 0; minute < 1440; minute++) {
      const a = r2({minute, wake, bed: sleep, occupied, curtainMode: 'timed'});
      const b = light(room, minute);
      const context = JSON.stringify({wake, sleep, occupied, minute});
      assert.deepEqual([b.phase, b.open, b.brightness, b.power],
        [a.phase, a.curtainOpening, a.brightness, a.estimatedPower], context);
      count++;
    }
  }
}
console.log('PASS: R2 and R3 agree on phase, curtain, lamp and watts for', count, 'minute samples');
