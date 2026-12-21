// Replay the checked-in Node-RED functions locally, with a controlled clock.
const assert = require('node:assert/strict');
const nodes = require('./templates/flows.json');
const flow = new Map();
let now = 1700000000000;
class Clock extends Date { static now() {return now;} }
const f = {};
for (const n of nodes.filter(n => n.type === 'function')) {
  const run = new Function('msg','flow','Date',n.func);
  f[n.id] = msg => run(msg,flow,Clock);
}
const calc = msg => f.cai_calculate(f.cai_profile(f.cai_phase(msg)));
function control(payload) {
  const [,response] = calc(f.cai_controller({topic:'control',payload,res:{}}));
  assert.equal(response.statusCode,200);
  return response.payload;
}
function sample(daylightLux,temperature,distance=200) {
  const msg = f.cai_sensor_sample({payload:JSON.stringify({daylightLux,temperature,distance})});
  return control(msg?.payload || {});
}
for (const [hour,opening,pct,warm,cool] of [[7,100,43,0,110],[12,83,.25,0,1],[18,0,62.5,0,159],[20,0,8,20,0],[23,0,0,0,0]]) {
  const s=control({minute:hour*60});
  assert.deepEqual([s.curtainOpening,s.brightness,s.warm,s.cool],[opening,pct,warm,cool]);
}
control({minute:720,mqttEnabled:true,curtainMode:'sensor'});
for(const [lux,opening,pct] of [[1,100,62.3],[125,100,37.5],[500,62,.5]]) {
  const s=sample(lux,24);
  assert.deepEqual([s.curtainOpening,s.brightness,s.totalEDI],[opening,pct,250]);
}
for(const [temp,mode] of [[22,'heating'],[23.8,'heating'],[24,'idle'],[28,'cooling'],[24.2,'cooling']])
  assert.equal(sample(125,temp).hvac,mode);
now+=6000;
assert.equal(control({}).hvac,'waiting');
control({minute:1380});
assert.equal(sample(0,24,50).navigation,true);
now+=30000;
assert.equal(control({}).navigation,false);
assert.equal(control({occupied:false,minute:720}).brightness,0);
for(const [sky,use,wh,fixed] of [['clear','home',36.9,192],['overcast','home',82.3,192],['clear','away',30.5,96],['overcast','away',37.7,96]]) {
  let msg={req:{query:{sky,use}}}, result;
  for(let i=0;i<96;i++){
    const outputs=calc(f.cai_lab_step(msg)[0]);
    result=outputs[1]?.payload;
    msg=outputs[3];
  }
  assert.deepEqual([result.rows.length,result.energyWh,result.fixedWh],[96,wh,fixed]);
  console.log(sky,use,wh,'Wh vs',fixed,'Wh');
}
console.log('PASS: schedule, light, thermostat, stale data, navigation, vacancy and energy.');
