// Runs the built app in online mode against a temporary Postgres. Usage: npm run build && npm run test:online
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {createRequire} from 'node:module';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
const {encode}=createRequire(import.meta.url)('next-auth/jwt');

const base='http://127.0.0.1:3297',secret=randomBytes(32).toString('hex');
const db=new PGlite('memory://'),server=new PGLiteSocketServer({db,port:5497,host:'127.0.0.1'});
await server.start();
const env={...process.env,DATABASE_URL:'postgresql://postgres:postgres@127.0.0.1:5497/postgres?sslmode=disable',DATABASE_POOL:'1',
  NEXTAUTH_URL:base,NEXTAUTH_SECRET:secret,GOOGLE_CLIENT_ID:'test-client',GOOGLE_CLIENT_SECRET:'test-secret',CRON_SECRET:'jadwal',OWNER_ID:'b',VERCEL_GIT_COMMIT_SHA:'',VERCEL_DEPLOYMENT_ID:'dpl_ujiLokal12345678901234567890',BLOB_STORE_ID:'',BLOB_READ_WRITE_TOKEN:'',ANTHROPIC_API_KEY:'palsu',ANTHROPIC_BASE_URL:'http://127.0.0.1:3296'};
// Stands in for Anthropic, so the tests cost nothing and always get the same answer.
const asked=[],idea={name:'Bara malam',template:'strip',panel:'#1c0a0a',opacity:90,corner:1,accent:'#f97316',ink:'#fde68a',win:'#fbbf24',lose:'#200000',font:'nunito',show:['badge','tally']};
const ai=createServer(async(req,res)=>{
  let text='';for await(const part of req) text+=part;
  const wish=JSON.parse(text).messages[0].content;asked.push(text);
  res.writeHead(wish.includes('rusak')?400:200,{'content-type':'application/json'});
  res.end(JSON.stringify(wish.includes('rusak')?{type:'error',error:{type:'invalid_request_error',message:'rahasia'}}:{id:'m',type:'message',role:'assistant',model:'x',stop_reason:wish.includes('tolak')?'refusal':'end_turn',content:wish.includes('tolak')?[]:[{type:'text',text:JSON.stringify({ideas:[idea,{...idea,panel:'url(x)'}]})}],usage:{input_tokens:1,output_tokens:1}}));
}).listen(3296,'127.0.0.1');
const migrate=spawn(process.execPath,['scripts/migrate.mjs'],{env,stdio:'inherit'});
assert.equal(await new Promise(done=>migrate.on('exit',done)),0);
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3297'],{env,stdio:['ignore','ignore','inherit']});
try{
  for(let i=0;;i++){try{await fetch(base);break}catch{assert.ok(i<60,'server tidak menyala');await new Promise(r=>setTimeout(r,500))}}
  const cookie=async(id,key=secret)=>`next-auth.session-token=${await encode({token:{sub:id,email:`${id}@example.test`},secret:key})}`;
  const call=(path,{as,method='GET',body,origin=base}={})=>fetch(base+path,{method,redirect:'manual',
    headers:{...(as&&{cookie:as}),...(method!=='GET'&&{origin}),...(body&&{'content-type':'application/json'})},body:body&&JSON.stringify(body)});
  for(const id of ['a','b']){
    await db.query('INSERT INTO users(id) VALUES($1)',[id]);await db.query('INSERT INTO scores(user_id) VALUES($1)',[id]);
    await db.query('INSERT INTO overlay_links(user_id,token) VALUES($1,$2)',[id,id.repeat(32)]);
  }
  const a=await cookie('a'),b=await cookie('b');

  const look={template:'strip',accent:'#22d3ee',panel:'#10203f',opacity:70,corner:0,place:'br',badge:true,name:false,stars:true,tally:true,goal:true,rate:true,streak:false,first:true,last:false,ink:'',win:'#fbbf24',lose:'',font:'oswald',texts:['VVIP 17','Mabar bareng']};

  // Signed out, forged, or unknown sessions get nothing.
  assert.match(await (await call('/')).text(),/Mulai sekarang/);
  assert.match(await (await call('/login')).text(),/Lanjutkan dengan Google/);
  assert.doesNotMatch(await (await call('/login')).text(),/Belum berhasil masuk/);assert.match(await (await call('/login?error=OAuthCallback')).text(),/Belum berhasil masuk/);
  const goes=async(path,as,to)=>{const res=await call(path,{as});assert.equal(res.status,307,path);assert.equal(new URL(res.headers.get('location'),base).pathname,to)};
  await goes('/dashboard',undefined,'/login');
  await goes('/dashboard',await cookie('tidak-ada'),'/login');
  assert.equal((await call('/login',{as:await cookie('tidak-ada')})).status,200,'akun terhapus tidak berputar-putar');
  await goes('/login',a,'/dashboard');
  for(const path of ['/','/login','/dashboard','/panduan','/privasi']){
    const {headers}=await call(path,{as:path==='/login'?undefined:a});
    assert.equal(headers.get('x-frame-options'),'SAMEORIGIN',path);assert.match(headers.get('content-security-policy')??'',/default-src 'self'.*frame-ancestors 'self'/,path);
  }
  assert.equal((await call(`/overlay/${'a'.repeat(32)}`)).headers.get('content-security-policy'),null,'aplikasi live boleh menambah isinya sendiri');

  // What search engines and chat apps look for.
  assert.match(await (await call('/robots.txt')).text(),/Disallow: \/dashboard[^]*sitemap\.xml/);
  assert.equal((await (await call('/sitemap.xml')).text()).match(/<loc>/g).length,3);
  for(const path of ['/favicon.ico','/pratinjau-langit.jpg']) assert.equal((await call(path)).status,200,path);
  for(const path of ['/','/panduan','/privasi']){
    const text=await (await call(path)).text();
    assert.match(text,/<link rel="canonical"/,path);assert.match(text,/property="og:image" content="[^"]*\/pratinjau-langit\.jpg"/,path);
  }
  const missing=await call('/tidak-ada');assert.equal(missing.status,404);assert.match(await missing.text(),/Halaman ini tidak ada/);
  for(const as of [undefined,'next-auth.session-token=palsu',await cookie('a','kunci-lain'),await cookie('tidak-ada')]){
    assert.equal((await call('/api/score',{as})).status,401);
    assert.equal((await call('/api/score',{as,method:'PUT',body:{rank:'Epic',stars:1,division:null,wins:1,losses:0,goal:'',start:'',revision:0}})).status,401);
    assert.equal((await call('/api/look',{as,method:'PUT',body:look})).status,401);
    assert.equal((await call('/api/link',{as,method:'POST'})).status,401);
  }
  assert.equal((await call('/api/session')).status,401);
  assert.equal((await call('/overlay')).status,404);

  // Each session only reads and writes its own score, even when the body names someone else.
  // Sent as a dashboard opened before goals had stars: it must keep working.
  const score={rank:'Mythic',stars:7,division:null,wins:2,losses:1,goal:'Mythical Honor',start:'Mythic',revision:0};
  assert.equal((await call('/api/score',{as:a,method:'PUT',body:{...score,user_id:'b',id:'b'}})).status,200);
  assert.deepEqual(await (await call('/api/score',{as:b})).json(),{game:'mlbb',firsts:0,rank:'',stars:null,division:null,wins:0,losses:0,goal:'',start:'',goalStars:null,startDivision:null,startStars:null,revision:0});
  assert.equal((await (await call('/api/score',{as:a})).json()).wins,2);
  assert.equal((await call('/api/score',{as:a,method:'PUT',body:score})).status,409,'revisi lama');
  assert.equal((await call('/api/score',{as:a,method:'PUT',body:{...score,wins:-1,revision:1}})).status,400);
  assert.equal((await call('/api/score',{as:a,method:'PUT',body:{...score,goal:'<b>',revision:1}})).status,400);
  for(const goalStars of [50,'30',1.5]) assert.equal((await call('/api/score',{as:a,method:'PUT',body:{...score,goalStars,revision:1}})).status,400);
  for(const [path,method] of [['/api/score','PUT'],['/api/look','PUT'],['/api/session','PATCH'],['/api/link','POST'],['/api/game','POST'],['/api/account','DELETE']])
    assert.equal((await call(path,{as:a,method,origin:'https://situs-lain.test',body:method==='PUT'?{...score,revision:1}:undefined})).status,403);

  assert.deepEqual(await (await call('/api/look',{as:a,method:'PUT',body:{...look,user_id:'b',extra:1}})).json(),look);
  assert.equal((await call('/api/look',{as:a,method:'PUT',body:{...look,accent:'red;}body{display:none'}})).status,400);
  assert.equal((await call('/api/look',{as:a,method:'PUT',body:{...look,texts:['x'.repeat(21)]}})).status,400);

  // A body that does not say how long it is gets counted.
  const long=await fetch(base+'/api/look',{method:'PUT',duplex:'half',headers:{cookie:a,origin:base,'content-type':'application/json'},body:new Blob([JSON.stringify(look)+' '.repeat(3000)]).stream()});
  assert.equal(long.status,400);

  // AI looks: only for a signed-in streamer, only known settings come back, and failures do not use up the day.
  const wish=(as,text,origin)=>call('/api/style',{as,method:'POST',body:{wish:text},origin});
  assert.equal((await wish(undefined,'api')).status,401);assert.equal((await wish(a,'api','https://situs-lain.test')).status,403);
  for(const bad of ['',' ','x'.repeat(201),7]) assert.equal((await wish(a,bad)).status,400);
  assert.equal(asked.length,0);
  assert.deepEqual(await (await wish(a,'tema api')).json(),{left:9,ideas:[{name:'Bara malam',look:{...look,panel:'#1c0a0a',opacity:90,corner:1,accent:'#f97316',ink:'#fde68a',win:'#fbbf24',lose:'',badge:true,stars:false,tally:true,goal:false,rate:false,font:'nunito'}}]});
  assert.ok(asked[0].includes('tema api')&&!asked[0].includes('example.test')&&!asked[0].includes('VVIP')&&!asked[0].includes('a'.repeat(32)));
  assert.equal((await wish(a,'tolak')).status,422);
  const broken=await wish(a,'rusak');assert.equal(broken.status,503);assert.ok(!(await broken.text()).includes('rahasia'));
  for(let left=8;left>=0;left--) assert.equal((await (await wish(a,'tema api')).json()).left,left);
  const spent=asked.length;assert.equal((await wish(a,'tema api')).status,429);assert.equal(asked.length,spent);
  assert.equal((await (await wish(b,'tema es')).json()).left,9);

  // Two games on one link: each keeps its own score, and a result for the game that was put away is refused.
  {await db.query("INSERT INTO users(id) VALUES('d')");await db.query("INSERT INTO scores(user_id) VALUES('d')");await db.query("INSERT INTO overlay_links(user_id,token) VALUES('d',$1)",['d'.repeat(32)]);
  const d=await cookie('d'),play=(game,revision,as=d)=>call('/api/game',{as,method:'POST',body:{game,revision}}),put=body=>call('/api/score',{as:d,method:'PUT',body});
  assert.equal((await play('mcgg',0,null)).status,401);assert.equal((await play('catur',0)).status,400);
  const own=await (await put({...score,revision:0})).json(),chess=await (await play('mcgg',own.revision)).json();
  assert.deepEqual([chess.game,chess.rank,chess.wins],['mcgg','',0]);assert.equal((await play('mlbb',own.revision)).status,409);
  assert.equal((await put({...own,wins:3,automatic:true,revision:chess.revision})).status,409,'hasil Mobile Legends tidak masuk ke Magic Chess');
  assert.equal((await put({...chess,rank:'Epic',division:9,stars:9,losses:1,place:9})).status,400);
  const first=await (await put({...chess,rank:'Epic',division:9,stars:9,wins:1,firsts:1,place:1})).json();
  const seen=await (await call(`/api/overlay/${'d'.repeat(32)}`)).json();assert.deepEqual([seen.game,seen.rank,seen.division,seen.firsts,seen.last],['mcgg','Epic',9,1,1]);assert.ok(!('shelf' in seen));
  const {matches:[ended]}=await (await call('/api/session',{as:d})).json();assert.equal(ended.place,1);
  assert.equal((await call('/api/session',{as:d,method:'PATCH',body:{id:ended.id,won:true,place:7,revision:first.revision}})).status,400,'posisi 7 bukan Win');
  const moved=await (await call('/api/session',{as:d,method:'PATCH',body:{id:ended.id,won:false,place:7,revision:first.revision}})).json();
  assert.deepEqual([moved.wins,moved.losses,moved.firsts],[0,1,0]);
  const back=await (await play('mlbb',moved.revision)).json();
  assert.deepEqual([back.game,back.rank,back.stars,back.wins,back.losses],['mlbb','Mythic',7,2,1]);}

  // Overlay links are public, read-only, and carry no account data.
  const page=await (await call('/dashboard',{as:a})).text();
  assert.ok(page.includes(`/overlay/${'a'.repeat(32)}`)&&!page.includes('b'.repeat(32)));
  assert.deepEqual(await (await call(`/api/overlay/${'a'.repeat(32)}`)).json(),{game:'mlbb',firsts:0,rank:'Mythic',stars:7,division:null,wins:2,losses:1,goal:'Mythical Honor',start:'Mythic',goalStars:null,startDivision:null,startStars:null,look,open:true});
  assert.equal((await call(`/api/overlay/${'a'.repeat(32)}`,{method:'PUT',body:score})).status,405);
  assert.equal((await call(`/overlay/${'a'.repeat(32)}`)).status,200);
  // The texts are a page of their own, and do not mark the rank overlay as installed.
  assert.equal((await call(`/overlay/${'a'.repeat(32)}/teks`)).status,200);
  assert.deepEqual(await (await fetch(`${base}/api/overlay/${'a'.repeat(32)}?teks`,{headers:{'user-agent':'Chrome/127.0.0.0 OBS/33.0.3'}})).json(),{look,open:true});
  assert.equal((await call(`/api/overlay/${'z'.repeat(32)}?teks`)).status,404);
  const {token}=await (await call('/api/link',{as:a,method:'POST'})).json();
  assert.equal((await call(`/api/overlay/${'a'.repeat(32)}`)).status,404,'link lama mati');
  assert.equal((await call(`/api/overlay/${token}`)).status,200);

  // Matches are kept per account, and only OBS itself marks the overlay as installed.
  const session=async as=>(await call('/api/session',{as})).json();
  // An open dashboard does not hurry the overlay. Using it does.
  const hurried=async()=>(await (await call(`/api/overlay/${token}`)).json()).open;
  await db.query("UPDATE overlay_links SET open_at=NULL WHERE user_id='a'");
  await session(a);assert.equal(await hurried(),undefined);
  assert.equal((await call('/api/session?aktif',{as:a})).status,200);assert.equal(await hurried(),true);
  assert.equal((await session(a)).seen,false);
  await fetch(`${base}/api/overlay/${token}`,{headers:{'user-agent':'Mozilla/5.0 Chrome/127.0.0.0 Safari/537.36','sec-ch-ua':'"Google Chrome";v="127"'}});
  assert.equal((await session(a)).seen,false);
  await fetch(`${base}/api/overlay/${token}`,{headers:{'user-agent':'Mozilla/5.0 Chrome/127.0.0.0 Safari/537.36 OBS/33.0.3'}});
  assert.equal((await session(a)).seen,true);
  assert.deepEqual([(await session(a)).installed,(await session(b)).installed],[true,false]);
  assert.equal((await call('/api/score',{as:a,method:'PUT',body:{...score,wins:3,revision:1}})).status,200);
  const {matches:[match]}=await session(a);
  assert.equal(match.won,true);
  assert.equal((await call('/api/session',{as:b,method:'PATCH',body:{id:match.id,won:null,revision:0}})).status,409,'match milik akun lain');
  assert.equal((await call('/api/session',{as:a,method:'PATCH',body:{id:match.id,won:'x',revision:2}})).status,400);
  const fixed=await (await call('/api/session',{as:a,method:'PATCH',body:{id:match.id,won:false,revision:2}})).json();
  assert.deepEqual([fixed.wins,fixed.losses],[2,2]);

  // Reports need a signed-in streamer on our own page, and pictures must be real JPEG.
  const jpeg='/9j/4AAQSkZJRg==',report={kind:'result',note:'uji',detector:'0a1b2c3d',match:match.id,pictures:[jpeg]};
  assert.equal((await call('/api/report',{method:'POST',body:report})).status,401);
  assert.equal((await call('/api/report',{as:a,method:'POST',origin:'https://situs-lain.test',body:report})).status,403);
  assert.equal((await call('/api/report',{as:a,method:'POST',body:{...report,pictures:['PHNjcmlwdD4=']}})).status,400);
  assert.equal((await call('/api/report',{as:a,method:'POST',body:{...report,note:'x'.repeat(900_000)}})).status,400);
  assert.equal((await call('/api/report',{as:a,method:'POST',body:{...report,user_id:'b'}})).status,204);
  assert.equal((await call('/api/report',{as:b,method:'POST',body:report})).status,204);
  assert.equal((await call('/api/report',{as:a})).status,405);
  const {rows:kept}=await db.query('SELECT user_id,match,pictures FROM reports ORDER BY id');
  assert.deepEqual(kept.map(r=>[r.user_id,r.match?.id??null,r.pictures.length]),[['a',match.id,1],['b',null,1]]);

  // Google sign-in asks only for the account ID and email, and returns to our own address.
  const csrf=await call('/api/auth/csrf'),{csrfToken}=await csrf.json();
  const start=await fetch(`${base}/api/auth/signin/google`,{method:'POST',redirect:'manual',headers:{cookie:csrf.headers.getSetCookie().map(c=>c.split(';')[0]).join('; '),'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({csrfToken,json:'true',callbackUrl:'https://situs-lain.test'})});
  const text=await start.text();
  const target=new URL(start.headers.get('location')??JSON.parse(text).url);
  assert.equal(target.origin,'https://accounts.google.com');
  assert.equal(target.searchParams.get('scope'),'openid email');
  assert.equal(target.searchParams.get('redirect_uri'),`${base}/api/auth/callback/google`);

  for(const path of ['/','/privasi','/panduan']) assert.match(await (await call(path)).text(),/href="\/panduan"|<h1>Cara pasang/,path);

  // Visitors can write from the front page. The privacy page promises to act on mail, so it never shows the stand-in address.
  assert.match(await (await call('/')).text(),/href="mailto:[^"]+@[^"]+"/);
  assert.doesNotMatch(await (await call('/privasi')).text(),/example\.com/);

  // The privacy page is public. Only the daily schedule may clean up, and it leaves accounts in use alone.
  assert.match(await (await call('/privasi')).text(),/90.{0,20} hari/);
  const clean=authorization=>fetch(`${base}/api/cleanup`,{headers:authorization?{authorization}:{}});
  for(const wrong of [undefined,'Bearer','Bearer undefined','Bearer salah','jadwal']) assert.equal((await clean(wrong)).status,401);
  await db.query("UPDATE reports SET created_at=now()-interval '91 days' WHERE user_id='b'");
  assert.deepEqual(await (await clean('Bearer jadwal')).json(),{reports:1,accounts:0});

  // Whatever breaks is written down for the owner, without the secret link it happened on.
  const faults=async()=>(await db.query('SELECT place,path,message,stack,agent,version,count FROM faults ORDER BY path')).rows,settle=()=>new Promise(r=>setTimeout(r,400));
  await db.query('DELETE FROM faults');
  const broke=(body,origin,type='application/json')=>fetch(`${base}/api/error`,{method:'POST',headers:{...(origin&&{origin}),'content-type':type,'user-agent':'Chrome/159.0 Windows','x-forwarded-for':'10.0.0.1'},body:typeof body==='string'?body:JSON.stringify(body)});
  const fault={path:`/overlay/${'b'.repeat(32)}`,message:'TypeError: x bukan fungsi',stack:'TypeError\n    at y (/_next/a.js?dpl=1:2:3)'};
  for(const [body,origin,type,code] of [[fault,undefined,undefined,403],[fault,'https://situs-lain.test',undefined,403],['{',base,undefined,400],[{path:'/'},base,undefined,400],[fault,base,'text/plain',400],[{...fault,stack:'x'.repeat(9000)},base,undefined,400],[fault,base,undefined,204],[fault,base,undefined,204]])
    assert.equal((await broke(body,origin,type)).status,code);
  await settle();
  assert.deepEqual(await faults(),[{place:'browser',path:'/overlay/…',message:fault.message,stack:'TypeError\n    at y (/_next/a.js:2:3)',agent:'Chrome/159 di Windows',version:'dpl_ujiLokal12345678901234567890',count:2}]);
  assert.deepEqual((await Promise.all(Array.from({length:10},()=>broke(fault,base)))).map(r=>r.status).filter(s=>s===429).length,6,'sepuluh semenit dari satu alamat');
  await settle();await db.query('DELETE FROM faults');await db.query('ALTER TABLE scores RENAME TO scores_x');
  assert.equal((await call('/api/score',{as:a})).status,503);assert.equal((await call(`/api/overlay/${'b'.repeat(32)}`)).status,503);assert.equal((await call('/dashboard',{as:a})).status,500);
  await settle();await db.query('ALTER TABLE scores_x RENAME TO scores');
  const written=await faults();
  assert.deepEqual(written.map(f=>f.path),['/api/overlay/… (GET)','/api/score (GET)','/dashboard']);assert(written.every(f=>f.place==='server'&&/scores/.test(f.message)&&f.version==='dpl_ujiLokal12345678901234567890'));
  // Only the owner sees them. For everyone else the page does not exist.
  for(const as of [undefined,a]) assert.equal((await call('/pemantau',{as})).status,404);
  const watch=await call('/pemantau',{as:b}),seen=await watch.text();
  assert.equal(watch.status,200);assert.match(seen,/Perlu dicek/);assert.match(seen,/\/api\/score/);assert.match(seen,/versi dpl_ujiLokal12345678901234567890/);assert(!seen.includes('b'.repeat(32)));
  await db.query('ALTER TABLE faults RENAME TO faults_x');
  for(const as of [undefined,a]) assert.equal((await call('/pemantau',{as})).status,404);
  const down=await call('/pemantau',{as:b});assert.equal(down.status,200);assert.match(await down.text(),/Database tidak bisa dihubungi sekarang/);
  await db.query('ALTER TABLE faults_x RENAME TO faults');
  assert.match(await (await call('/dashboard',{as:b})).text(),/href="\/pemantau"/);assert.doesNotMatch(await (await call('/dashboard',{as:a})).text(),/pemantau/i);
  // Only the schedule may make a backup, and one that fails is written down too.
  const save=authorization=>fetch(`${base}/api/backup`,{headers:authorization?{authorization}:{}});
  for(const wrong of [undefined,'Bearer salah']) assert.equal((await save(wrong)).status,401);
  assert.equal((await save('Bearer jadwal')).status,503);await settle();
  assert((await faults()).some(f=>f.path==='/api/backup (GET)'&&/belum terhubung/.test(f.message)));

  // Deleting an account removes its data; the old session stops working.
  assert.equal((await call('/api/account',{as:a,method:'DELETE'})).status,204);
  assert.equal((await call('/api/score',{as:a})).status,401);
  assert.equal((await call(`/api/overlay/${token}`)).status,404);
  assert.equal((await db.query("SELECT 1 FROM reports WHERE user_id='a'")).rows.length,0,'laporan ikut terhapus');
  assert.equal((await call('/api/score',{as:b})).status,200);
  assert.equal((await call('/detector')).status,200);

  // One noisy account or overlay link is slowed down without touching the others.
  await db.query("INSERT INTO users(id) VALUES('c')");await db.query("INSERT INTO scores(user_id) VALUES('c')");await db.query("INSERT INTO overlay_links(user_id,token) VALUES('c',$1)",['c'.repeat(32)]);
  const flood=async(path,as)=>{const codes=[];for(let i=0;i<13;i++) codes.push(...await Promise.all(Array.from({length:20},async()=>{const res=await call(path,{as});await res.arrayBuffer();return res.status})));return codes};
  for(const codes of [await flood('/api/score',await cookie('c')),await flood(`/api/overlay/${'c'.repeat(32)}`)])
    assert.deepEqual([codes.filter(c=>c===200).length,codes.filter(c=>c===429).length],[240,20]);
  assert.equal((await call('/api/score',{as:b})).status,200,'akun lain tidak terkena');
  assert.equal((await call(`/api/overlay/${'b'.repeat(32)}`)).status,200,'overlay lain tidak terkena');
  console.log('OK: mode online, akun terpisah, link overlay, login Google, hapus akun, batas permintaan, catatan gangguan');
}finally{app.kill();ai.close();await server.stop();await db.close()}
