// Plays match endings of Magic Chess to the detector, at the pace OBS sends pictures. Usage: node tests/chess/replay.mjs <root> [part of a name] [--show]
// <root>/clips/<youtube id>-<second>.mp4 are cut by hand and stay out of the repository. tests/chess/clips.json says where the game is and what happened.
import assert from 'node:assert/strict';
import {execFile,spawn} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {html} from '../../spikes/001-ranked/build.mjs';
const [root,only='']=process.argv.slice(2).filter(a=>a!=='--show'),show=process.argv.includes('--show'),fps=2.5;
assert.ok(root&&existsSync(join(root,'clips')),'Tulis folder yang berisi clips/.');
const {crops,matches}=JSON.parse(readFileSync(new URL('clips.json',import.meta.url),'utf8')),wait=ms=>new Promise(done=>setTimeout(done,ms));
const names=readdirSync(join(root,'clips')).filter(f=>f.endsWith('.mp4')).map(f=>f.slice(0,-4)).filter(n=>n.includes(only)&&crops[n.replace(/-\d+$/,'')]);
const frames=name=>join(root,'frames',name);
await Promise.all([0,1,2].map(async lane=>{for(const name of names.filter((_,i)=>i%3===lane)) if(!existsSync(frames(name))){
  mkdirSync(frames(name),{recursive:true});
  await promisify(execFile)('ffmpeg',['-v','error','-i',join(root,'clips',name+'.mp4'),'-vf',`fps=${fps},crop=${crops[name.replace(/-\d+$/,'')]}`,'-q:v','2',join(frames(name),'%04d.jpg')]);
}}));
const server=createServer((req,res)=>{const path=decodeURIComponent(req.url.split('?')[0]);if(path==='/favicon.ico') return res.writeHead(404).end();res.setHeader('content-type',path==='/'?'text/html':'image/jpeg');res.end(path==='/'?html:readFileSync(join(root,'frames',path)))}).listen(0,'127.0.0.1');
await new Promise(done=>server.on('listening',done));
const chrome=process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe';
/** Runs in the page. */
async function play(name,count,fps,show){
  let before;const read=[],log=[],watching=observeChess(false,({match,reading,seconds})=>{
    if(match?.kind==='finish') read.push({at:seconds,...match});else if(match) Object.assign(read.at(-1),match);
    const line=reading&&[reading.at.label,reading.at.score>.6,reading.rank,reading.division,reading.stars,reading.line?.worth,reading.line?.place,reading.line?.blank].join(' ');
    if(show&&line&&line!==before) log.push(`${seconds.toFixed(1)} ${line}`);before=line;
  });
  let slow=0;
  for(let i=1;i<=count;i++){
    const image=new Image();image.src=`/${name}/${String(i).padStart(4,'0')}.jpg`;await image.decode();
    const from=performance.now();watching(image,(i-1)/fps,(i-1)/fps);slow=Math.max(slow,performance.now()-from);
  }
  for(let i=1;i<=6;i++){const c=document.createElement('canvas');c.width=1280;c.height=576;const x=c.getContext('2d');x.fillStyle=i%2?'#a04020':'#a04420';x.fillRect(0,0,1280,576);watching(c,(count+i)/fps,(count+i)/fps)}
  return {read,log,slow};
}
let bad=0,right={result:0,place:0,rank:0,stars:0},none=0;
await Promise.all([0,1,2].slice(0,names.length).map(async lane=>{
  // Each lane has its own Chrome: a tab that is not shown may never finish loading its pictures.
  const folder=mkdtempSync(join(tmpdir(),'chess-'));
  const browser=spawn(chrome,['--headless=new','--no-first-run',`--user-data-dir=${folder}`,'--remote-debugging-port=0',`http://127.0.0.1:${server.address().port}/?game=mcgg`],{stdio:'ignore'});
  let tab;for(let i=0;!tab;i++){assert.ok(i<300,'Chrome tidak menyala.');await wait(100);try{tab=(await (await fetch(`http://127.0.0.1:${readFileSync(join(folder,'DevToolsActivePort'),'utf8').split('\n')[0]}/json`)).json()).find(t=>t.type==='page')}catch{/* Still starting. */}}
  const socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(done=>socket.onopen=done);
  let name='';const run=expression=>new Promise((done,fail)=>{socket.onmessage=e=>{const {result,error}=JSON.parse(e.data);error?fail(Error(name+': '+error.message)):result?.exceptionDetails?fail(Error(result.exceptionDetails.exception?.description)):done(result?.result?.value)};
    socket.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}))});
  for(let i=0;!await run('typeof emblems==="object"&&emblems.length===10&&!document.getElementById("connect").disabled');i++){assert.ok(i<400,'Halaman detektor tidak siap.');await wait(100)}
  for(name of names.filter((_,i)=>i%3===lane)){
    const {read,log,slow}=await run(`(${play})(${JSON.stringify(name)},${readdirSync(frames(name)).length},${fps},${show})`),want=matches[name];
    const say=m=>m?`${m.won?'menang':'kalah'} posisi ${m.place??'—'} ${m.rank??'?'}${m.division?' '+m.division:''} ${m.stars??'?'}`:'tidak ada';
    let note='';
    if(want!==undefined){
      const got=read[0],ok=want===null?!read.length:read.length===1&&got.won===want.won&&got.place===want.place;
      if(!ok) bad++;
      if(want&&got){right.result+=got.won===want.won;right.place+=got.place===want.place;right.rank+=got.rank===want.rank&&got.division===(want.division??null);right.stars+=got.stars===want.stars;
        // Empty is allowed. Wrong is not.
        if(got.stars===null) none++;else if(got.stars!==want.stars||got.rank!==want.rank||got.division!==(want.division??null)) bad++;}
      note=(ok&&(!want||got?.stars===null||got?.stars===want.stars)?'  ok':'  SALAH, seharusnya '+say(want));
    }
    console.log(`${name}: ${read.map(m=>`${say(m)} (${m.worth>0?'+':''}${m.worth}) @${m.at.toFixed(1)}`).join(' | ')||'tidak ada'}${note} · terlama ${slow.toFixed(0)} ms${log.length?'\n   '+log.join('\n   '):''}`);
  }
  // Closed by itself, so that nothing still holds the folder.
  const gone=new Promise(done=>browser.on('exit',done));socket.send(JSON.stringify({id:2,method:'Browser.close'}));await Promise.race([gone,wait(3000)]);browser.kill();
  try{rmSync(folder,{recursive:true,force:true,maxRetries:10,retryDelay:200})}catch(e){console.log('Folder sementara tertinggal:',e.path)}
}));
console.log(`${names.length} klip. Benar: hasil ${right.result}, posisi ${right.place}, rank ${right.rank}, bintang ${right.stars}. Bintang kosong ${none}. Salah ${bad}.`);
server.close();
process.exitCode=bad?1:0;
