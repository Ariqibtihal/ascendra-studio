import assert from 'node:assert/strict';
process.env.AUTORANK_TEST='1';
import {standard} from '../app/look.ts';
import {wishes} from '../app/limit.ts';
const {ideas,styling}=await import('../app/stylist.ts');
const {createUser,returnWish,takeWish}=await import('../app/db.ts');
delete process.env.ANTHROPIC_API_KEY;assert.equal(styling(),false);

const now={...standard,place:'br',texts:['VVIP 17']},idea={name:'Bara malam',template:'strip',panel:'#1c0a0a',opacity:90,corner:2,accent:'#f97316',ink:'#fde68a',win:'#fbbf24',lose:'#f87171',font:'oswald',show:['badge','tally']};
const want={...now,template:'strip',panel:'#1c0a0a',opacity:90,corner:2,accent:'#f97316',ink:'#fde68a',win:'#fbbf24',lose:'#f87171',font:'oswald',name:false,stars:false,goal:false};
assert.deepEqual(ideas({ideas:[idea]},now),[{name:'Bara malam',look:want}],'posisi dan teks streamer tidak ikut berubah');
assert.equal(ideas({ideas:[{...idea,lose:'#200000'}]},now)[0].look.lose,'','warna yang tidak terbaca jadi otomatis');
assert.equal(ideas({ideas:[idea,idea,idea,idea]},now).length,3);
assert.equal(ideas({ideas:[{...idea,name:'x'.repeat(90),place:'tl',texts:['x'],css:'body{}'}]},now)[0].name.length,40);
for(const bad of [null,'x',{},{ideas:'x'},{ideas:[null,1,{}]},{ideas:[{...idea,template:'card'}]},{ideas:[{...idea,panel:'url(x)'}]},{ideas:[{...idea,opacity:900}]},{ideas:[{...idea,font:'comic'}]},{ideas:[{...idea,show:[]}]},{ideas:[{...idea,name:' '}]}]) assert.deepEqual(ideas(bad,now),[],JSON.stringify(bad));

assert.deepEqual(ideas({ideas:[{...idea,first:true,last:true}]},{...now,first:false})[0].look,{...want,first:false},'posisi Magic Chess tetap pilihan streamer');

// The daily allowance is per account, with a ceiling for everyone together.
await createUser('google:0');
for(let left=wishes.account-1;left>=0;left--) assert.equal(await takeWish('google:0'),left);
assert.equal(await takeWish('google:0'),null);
await returnWish('google:0');assert.equal(await takeWish('google:0'),0,'permintaan gagal tidak mengurangi jatah');
for(let used=wishes.account,i=1;used<wishes.everyone;i++){await createUser(`google:${i}`);for(let n=0;n<wishes.account&&used<wishes.everyone;n++,used++) assert.notEqual(await takeWish(`google:${i}`),null)}
await createUser('google:last');assert.equal(await takeWish('google:last'),null);
