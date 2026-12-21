import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateLighting, simulateDay } from 'circadian-home-core';

const html = readFileSync(new URL('index.html', import.meta.url), 'utf8');
const script = html.split('<script id="model">')[1].split('</script>')[0];
const {light, daily} = Function(script + ';return {light, daily}')();
const clock = m => [Math.floor(m/60), m%60].map(n => String(n).padStart(2, '0')).join(':');
let count = 0;
for (const [wake, sleep] of [[420,1380],[1200,480]])
for (const occupied of [true,false])
for (const mode of ['auto','closed','open'])
for (const lux of [0,100,375,1000]) {
  const room = {wake, sleep, occupied, mode, lux};
  const options = {wakeTime:clock(wake), bedtime:clock(sleep), occupied, curtainMode:mode, peakLux:lux};
  const rows = daily([room]);
  assert.deepEqual(rows, simulateDay(options).samples.map(s => [s.powerWatts, s.fixedWatts]));
  for (let m = 0; m < 1440; m++) {
    const a = light(room, m);
    const b = calculateLighting({...options, time:clock(m)});
    assert.deepEqual([a.phase,a.open,a.brightness,a.power,a.edi],
      [b.phase,b.curtainOpening,b.brightness,b.powerWatts,b.estimatedMediLux]);
    count++;
  }
}
assert.equal(calculateLighting({time:'12:00',daylightLux:125}).powerWatts,4.5);
assert.equal(simulateDay({occupied:m=>m<540||m>=1020}).cost30Days,7.32);
console.log('PASS: offline adapter matches npm across', count, 'minute samples and 48 daily profiles');
