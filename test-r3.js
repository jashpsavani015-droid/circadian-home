// Run with Node.js, no external dependencies.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname+(fs.existsSync(__dirname+'/index.html')?'/index.html':'/dist/index.html'),'utf8');
const source = html.split('<script id="model">')[1].split('</script>')[0];
const {light,climate,daily} = Function(source+';return {light,climate,daily}')();
const base = {wake:420,sleep:1380,lux:375,occupied:true};
for(const [hour,phase,open,brightness] of [[7,'Daytime',100,43],[12,'Daytime',83,.25],[18,'Daytime',0,62.5],[20,'Evening',0,8],[23,'Sleep',0,0]]){
 const v=light(base,hour*60);
 assert.deepEqual([v.phase,v.open,v.brightness],[phase,open,brightness]);
}
assert.equal(light(base,0,true).power,.24);
assert.equal(light({...base,occupied:false},0,true).power,0);
assert.equal(light({...base,wake:1200,sleep:480},30).phase,'Daytime');
const r={...base,target:24};
for(const [temp,mode] of [[22,'Heating'],[23.8,'Heating'],[24,'Idle'],[28,'Cooling'],[24.2,'Cooling'],[24,'Idle']]){
 r.temp=temp;r.hvac=climate(r);assert.equal(r.hvac,mode);
}
const total=rows=>rows.reduce((a,b)=>a+b[0]/4,0);
for(const [lux,wh,away] of [[375,36.9,30.5],[100,82.3,37.7]]){
 const rows=daily([{...base,mode:'open',lux}]);
 assert.equal(rows.length,96);
 assert.equal(+total(rows).toFixed(1),wh);
 assert.equal(+total(rows.filter((_,i)=>i<36||i>=68)).toFixed(1),away);
}
assert.equal(+total(daily([base])).toFixed(1),37.1);
assert.equal(total(daily([base,base,base])).toFixed(6),(3*total(daily([base]))).toFixed(6));
assert.equal(total(daily([{...base,occupied:false}])),0);
console.log('PASS: schedule, night light, thermostat, vacancy, R2 references and multi-room totals');
