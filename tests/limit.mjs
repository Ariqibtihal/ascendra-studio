import assert from 'node:assert/strict';
const {allow}=await import('../app/limit.ts');
const {asleep,calm,pace}=await import('../app/overlay/pace.ts');
for(let i=0;i<3;i++) assert.ok(allow('a',3,1000));
assert.equal(allow('a',3,60_999),false,'masih menit yang sama');
assert.ok(allow('b',3,1000),'kunci lain tidak terkena');
assert.ok(allow('a',3,61_000),'menit berikutnya mulai dari nol');
for(let i=0;i<20_000;i++) allow(`palsu${i}`,3,61_000); // Must stay fast and bounded.

const ask={heard:false,hidden:false,refused:false,open:false,still:0,every:1500,rest:5000},minute=60_000;
assert.equal(pace(ask),5000);
assert.equal(pace({...ask,still:29*minute}),5000);
assert.equal(pace({...ask,still:31*minute}),calm);
for(const still of [0,99*minute,999*minute]) assert.equal(pace({...ask,open:true,still}),1500,'dashboard dipakai: ubahan tampil paling lama 2 detik');
for(const slow of [{heard:true},{hidden:true},{refused:true}]) assert.equal(pace({...ask,...slow}),calm);
// An app left running lets the database sleep, but not while the detector is working.
for(const left of [{},{hidden:true},{refused:true},{refused:true,open:true}]) assert.equal(pace({...ask,...left,still:180*minute}),asleep);
assert.equal(pace({...ask,heard:true,still:999*minute}),calm);
for(const still of [0,999*minute]) assert.equal(pace({...ask,every:800,rest:800,still}),800,'mode lokal tetap cepat');
// A live of four hours with TikTok LIVE Studio: 14 matches, and the dashboard used for a minute ten times in between.
let asked=0,changed=0;
for(let now=0;now<240*minute;asked++){
  const match=now%(17*minute),used=now%(24*minute);if(match<2000) changed=now;
  now+=pace({...ask,open:match<45_000||used<105_000,still:now-changed});
}
assert.ok(asked<4*1000,`${asked} permintaan dalam 4 jam`);console.log(`Overlay tanpa kabar OBS: ${Math.round(asked/4)} permintaan per jam`);
