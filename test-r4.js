const assert=require('node:assert/strict');
const {estimate,solar,forecast,cities,daily,light,wattsAt}=require('./planner.cjs');
const {execFileSync}=require('node:child_process');
const base={city:'Delhi',date:'2026-06-21',wake:'09:00',sleep:'01:00',rate:8};
const example=estimate(base);
assert.equal(example.best.shiftMinutes,-60);
assert.equal(example.best.sleep,'00:00');
assert.equal(example.fixedDailyWh,192);
assert.equal(example.schedulesTested,9);
assert.equal(example.shiftSavings30DaysINR,1.34);
assert.deepEqual(JSON.parse(execFileSync(process.execPath,[__dirname+'/planner.cjs'],{input:JSON.stringify(base)})),example);
for(const invalid of [{city:'__proto__'},{date:'2026-02-29'},{rate:-1},{rate:1.234},{peakLux:1001},{wake:'24:00'},{sleep:'12:00'},{flex:35},{mode:'invalid'}])
 assert.throws(()=>estimate({...base,...invalid}));
assert.equal(estimate({...base,rate:0}).current.cost30DaysINR,0);
assert.equal(estimate({...base,occupied:false}).best.shiftMinutes,0);
assert.equal(estimate({...base,mode:'closed'}).best.shiftMinutes,0);
assert.equal(estimate({...base,flex:120}).schedulesTested,17);
assert.equal(estimate({...base,flex:30}).schedulesTested,5);
const room={wake:420,sleep:1380,occupied:true,lux:375};
for(const city of Object.keys(cities)){
 const summer=solar(city,base.date),winter=solar(city,'2026-12-21');
 assert.ok(summer[1]-summer[0]>winter[1]-winter[0]);
 for(const times of [summer,winter,solar(city,'2028-02-29')]){
  assert.ok(times[0]>180&&times[0]<500&&times[1]>930&&times[1]<1250);
  for(const t of times)assert.equal(wattsAt(room,t,times).lux,0);
  const one=forecast([room],times),both=forecast([room,room],times);
  assert.equal(one.length,96);
  one.forEach(([a,b],i)=>assert.deepEqual(both[i],[2*a,2*b]));
 }
}
const reference=solar('Reference');
assert.deepEqual(forecast([room],reference),daily([room]));
for(let t=0;t<1440;t++)assert.deepEqual(wattsAt(room,t,reference),light(room,t));
console.log('PASS: R4 agent, 12 cities, seasonal changes, leap day, overnight shifts, ties and R3 reference.');
