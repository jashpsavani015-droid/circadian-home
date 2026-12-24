const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const flow=require('./lighting-example.json');
let Node;
require('./circadian-home.js')({nodes:{
 registerType(type,ctor){ assert.equal(type,'circadian-home');Node=ctor; },
 createNode(n){ const bus=new EventEmitter();n.on=bus.on.bind(bus);n.emit=bus.emit.bind(bus);n.status=s=>n.last=s; }
}});
const config=flow.find(x=>x.type==='circadian-home');
const input=JSON.parse(flow.find(x=>x.type==='inject').payload);
const node=new Node(config);
function run(payload,invalid=false){
 const msg={payload,topic:'desk',_msgid:'123'};
 const sent=[],done=[];
 node.emit('input',msg,v=>sent.push(v),e=>done.push(e));
 assert.equal(done.length,1);
 assert.equal(sent.length,invalid?0:1);
 if(invalid){assert.ok(done[0] instanceof Error);assert.equal(node.last.fill,'red');return;}
 assert.equal(done[0],undefined);assert.equal(sent[0].topic,'desk');assert.equal(sent[0]._msgid,'123');
 return sent[0].payload;
}
assert.equal(run(input).shiftSavings30DaysINR,1.34);
assert.equal(run({...input,rate:0}).current.cost30DaysINR,0);
assert.equal(run({...input,occupied:false}).current.dailyWh,0);
assert.equal(run({...input,city:'Mumbai',flex:30}).schedulesTested,5);
for(const bad of [null,{},false,[],42,'hello',{...input,city:'bad'},{...input,rate:-1},{...input,date:'2026-02-30'},{...input,sleep:'10:00'}])run(bad,true);
assert.equal(run(input).best.wake,'08:00');
node.emit('close');assert.deepEqual(node.last,{});
console.log('PASS: Node-RED example, overrides, metadata, errors and recovery');
