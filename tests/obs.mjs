// Exercise the real OBS handlers without a password, an OBS profile or a running server.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../spikes/001-ranked/index.html',import.meta.url),'utf8');
const nodes={},$=id=>nodes[id]??={value:'',add(){},replaceChildren(){this.value=''},removeAttribute(){}};
const timers=new Set(),schedule=fn=>{timers.add(fn);return fn},cancel=fn=>timers.delete(fn);
function tick(){assert.equal(timers.size,1);const [fn]=timers;cancel(fn);fn()}
let ws;
class Socket {
  constructor(){ws=this}
  send(text){this.last=JSON.parse(text).d}
  close(){this.closed=true}
  message(op,d){return this.onmessage({data:JSON.stringify({op,d})})}
}
const install=new Function('$','WebSocket','setTimeout','clearTimeout','clearInterval',`
  let socket,timer,watchdog,linked,shared,mark,localURL,beatAt=-Infinity;
  const video={pause(){},removeAttribute(){}},sharable=false,window={},parent=window;
  const tell=()=>{},nudge=()=>{},watch=()=>()=>{},Option=class {},screenshot=sourceName=>({sourceName});
  ${html.slice(html.indexOf('function stop('),html.indexOf('async function start('))}
  ${html.slice(html.indexOf("$('source').onchange="),html.indexOf('video.onended='))}
  return ()=>stop('stop',true);
`);
const stop=install($,Socket,schedule,cancel,cancel);
async function inputs(inputUuid='game'){
  await ws.message(2,{});
  await ws.message(7,{...ws.last,requestStatus:{result:true},responseData:{inputs:[{inputName:'Game',inputKind:'window_capture',inputUuid}]}});
}
async function start(){
  $('secret').value='test';$('connect').onclick();await inputs();$('source').value='Game';$('run').onclick();
  assert.equal(ws.last.requestType,'GetSourceScreenshot');
}
await start();const first=ws;ws.onclose({code:1006});tick();assert.notEqual(ws,first);
await inputs();assert.equal(ws.last.requestType,'GetSourceScreenshot');assert.equal(ws.last.requestData.sourceName,'Game');
ws.onclose({code:1006});tick();await inputs('replacement');assert.equal(ws.last.requestType,'GetInputList','do not capture another source by name');
stop();await start();ws.onclose({code:1006});stop();assert.equal(timers.size,0,'stop cancels reconnect');
await start();ws.onclose({code:4009});assert.equal(timers.size,0,'do not retry bad credentials');
