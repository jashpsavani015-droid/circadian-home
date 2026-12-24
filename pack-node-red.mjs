import {mkdtempSync,writeFileSync,readFileSync,copyFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

const dir=mkdtempSync(join(tmpdir(),'circadian-'));
try {
 const repo='https://github.com/jashpsavani015-droid/circadian-home';
 const meta={
  name:'@jashpsavani015-droid/node-red-circadian-home',version:'0.1.0',
  description:'Compare daylight-responsive lighting, fixed costs and flexible schedules in Node-RED.',
  license:'MIT',main:'circadian-home.js',engines:{node:'>=18'},
  keywords:['node-red','circadian-home','smart-home','lighting','daylight','energy'],
  homepage:repo,repository:{type:'git',url:'git+'+repo+'.git'},bugs:{url:repo+'/issues'},
  'node-red':{version:'>=4.0.0',nodes:{'circadian-home':'circadian-home.js'}}
 };
 writeFileSync(join(dir,'package.json'),JSON.stringify(meta,null,2)+'\n');
 mkdirSync(join(dir,'examples'));
 for(const f of ['planner.cjs','LICENSE','circadian-home.html','circadian-home.js','lighting-example.json'])
  copyFileSync(f,join(dir,f==='lighting-example.json'?'examples/'+f:f));
 const doc=readFileSync('README.md','utf8').split('## Node-RED lighting planner')[1].split('\n## ')[0];
 writeFileSync(join(dir,'README.md'),'# Circadian Home for Node-RED\n'+doc);
 execFileSync(process.platform==='win32'?'npm.cmd':'npm',['pack','--ignore-scripts','--pack-destination',process.cwd()],{cwd:dir,stdio:'inherit',shell:process.platform==='win32'});
} finally {rmSync(dir,{recursive:true,force:true});}
