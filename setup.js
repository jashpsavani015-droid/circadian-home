// Generate a disposable working directory without changing the tracked sources.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, 'demo');
const id = require('node:crypto').randomBytes(6).toString('hex');
const online = process.argv.includes('--mqtt');
if (fs.existsSync(dir)) throw Error('Move the existing demo folder before generating another.');
fs.cpSync(path.join(__dirname, 'templates'), dir, {recursive:true});
for (const name of ['flows.json','Wokwi/sketch.ino','Wokwi/Copy_Files.html']) {
  const file = path.join(dir,name);
  let text = fs.readFileSync(file,'utf8').replaceAll('DEMOID',id);
  if (!online && name === 'flows.json') {
    const nodes = JSON.parse(text);
    for (const n of nodes) {
      if (n.type === 'mqtt-broker') n.broker = '127.0.0.1';
      if (['mqtt in','mqtt out'].includes(n.type)) n.d = true;
    }
    text = JSON.stringify(nodes,null,2);
  }
  fs.writeFileSync(file,text);
}
console.log(online ? 'Public MQTT demo enabled. Use simulated data only.' : 'Local dashboard only.');
console.log('Open demo/Start_Room.cmd on Windows or follow README.md.');
