import assert from 'node:assert/strict';
process.env.AUTORANK_TEST='1';
const {device,hide,nameOf,readFault,serverFault}=await import('../app/faults.ts');
const {addFault,cleanUp,localUser,newFaults,readFaults,readScore}=await import('../app/db.ts');
const {mostFaults}=await import('../app/retention.ts');
// Nothing that points at a person or opens something may be kept.
const token='Ab3_'.repeat(8),secret=`GET /overlay/${token}?x=1 orang.baik+1@contoh.co.id google:123456789012345678901 postgresql://u:rahasia@db.contoh/x https://situs/_next/a.js?dpl=abc:12:3`;
const safe=hide(secret);
for(const part of [token,'orang','contoh','123456789012345678901','rahasia','x=1','abc']) assert(!safe.includes(part),`${part} masih ada: ${safe}`);
assert(safe.includes('/_next/a.js:12:3'),safe);
assert.equal(hide("TypeError: Cannot read properties of undefined (reading 'rank')"),"TypeError: Cannot read properties of undefined (reading 'rank')");
const chrome='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36';
assert.equal(device(chrome),'Chrome/159 di Windows');assert.equal(device(chrome+' OBS/32.0.1'),'OBS/32 di Windows');
assert.equal(device('Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1'),'Safari/19 di iPhone');
assert.equal(device(''),'Browser lain di perangkat lain');
for(const wrong of [null,'x',{},{message:'a'},{message:'a',path:'https://lain'},{message:1,path:'/'},{message:' ',path:'/'}]) assert.equal(readFault(wrong,chrome),null);
const long=readFault({message:'x '.repeat(5000),path:`/overlay/${token}`,stack:'y '.repeat(9000)},chrome);
assert(long.message.length<=300&&long.stack.length<=1500);assert.equal(long.path,'/overlay/…');
assert.equal(serverFault('teks',"/api/score").message,'teks');
// The same fault is counted, also when a number in it differs. Another place is another fault.
const fault={place:'browser',path:'/dashboard',message:'Error: baris 12',stack:'Error\n    at simpan (/_next/a.js:1:20)',agent:'Chrome/159 di Windows'};
assert.equal(nameOf(fault),nameOf({...fault,message:'Error: baris 99',agent:'OBS/32 di Windows'}));
assert.notEqual(nameOf(fault),nameOf({...fault,path:'/'}));
process.env.VERCEL_GIT_COMMIT_SHA='';process.env.VERCEL_DEPLOYMENT_ID='dpl_localTest';
await addFault(fault);await addFault({...fault,message:'Error: baris 99'});
process.env.VERCEL_GIT_COMMIT_SHA='abcdef012345';
await addFault({...fault,path:'/'});
let seen=await readFaults();
assert.equal(seen.find(f=>f.path==='/dashboard').version,'dpl_localTest');
assert.equal(seen.find(f=>f.path==='/').version,'abcdef0');
assert.deepEqual(seen.map(f=>[f.path,f.count,f.message]).sort(),[['/',1,'Error: baris 12'],['/dashboard',2,'Error: baris 99']]);
assert.equal(await newFaults(),2);
// A flood of made-up faults stops, and the known ones are still counted.
await readScore(localUser);const db=await globalThis.autorank;
await db.query("INSERT INTO faults(id,place,path,message,stack,agent,version,last_at) SELECT 'banjir'||n,'browser','/','x','','','',now()-interval '40 days' FROM generate_series(3,$1::int) n",[mostFaults]);
await addFault({...fault,path:'/baru'});await addFault(fault);
seen=await readFaults();
assert(!seen.some(f=>f.path==='/baru'));assert.equal(seen.find(f=>f.path==='/dashboard').count,3);
// The daily cleanup makes room again.
await cleanUp();assert.equal((await readFaults()).length,2);await addFault({...fault,path:'/baru'});assert.equal(await newFaults(),3);
