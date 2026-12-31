import {randomBytes} from 'node:crypto';
import {nameOf,type Fault,type Seen} from './faults.ts';
import {wishes} from './limit.ts';
import {restore,type Look} from './look.ts';
import {local} from './mode.ts';
import type {Report} from './report.ts';
import {faultDays,idleMonths,mostFaults,mostSessions,reportDays,reportSpace} from './retention.ts';
import {schema} from './schema.ts';
import {noGoal,valid,type Game,type Score} from './score.ts';
import {wonAt,type Match,type Session} from './session.ts';

type Query={query<T>(sql:string,values?:unknown[]):Promise<{rows:T[]}>};
type Db=Query&{transaction<T>(work:(db:Query)=>Promise<T>):Promise<T>};
export const localUser='local';

async function openLocal():Promise<Db>{
  const {PGlite}=await import('@electric-sql/pglite');
  const db=new PGlite(process.env.AUTORANK_TEST==='1'?'memory://':'.autorank');
  await db.exec(schema);
  return db as unknown as Db;
}
async function openHosted():Promise<Db>{
  const {Pool}=(await import('pg')).default;
  // The driver reads "require" as "verify-full" today and will stop checking the certificate in its next version. Ask for the check by name.
  const pool=new Pool({connectionString:process.env.DATABASE_URL?.replace(/\bsslmode=(prefer|require|verify-ca)\b/,'sslmode=verify-full'),max:Number(process.env.DATABASE_POOL)||3,idleTimeoutMillis:10_000,connectionTimeoutMillis:8_000});
  pool.on('error',()=>{/* An idle connection dropped; the pool opens a new one. */});
  return {query:(sql,values)=>pool.query(sql,values) as never,async transaction(work){
    const client=await pool.connect();
    try{
      await client.query('BEGIN');const result=await work(client as unknown as Query);await client.query('COMMIT');return result;
    }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error}finally{client.release()}
  }};
}
async function open(){
  if(!local) return openHosted();
  const db=await openLocal();
  await addUser(db,localUser);
  // Carry over the score saved before accounts existed.
  const {rows:[old]}=await db.query<{name:string|null}>(`SELECT to_regclass('session_score')::text AS name`);
  if(old.name) await db.query(`UPDATE scores s SET rank=o.rank,stars=o.stars,wins=o.wins,losses=o.losses,
    revision=o.revision+1,last_event=o.last_event FROM session_score o WHERE s.user_id=$1 AND s.revision=0`,[localUser]);
  return db;
}
const shared=globalThis as typeof globalThis & {autorank?:Promise<Db>};
async function connect(){
  shared.autorank??=open();
  try{return await shared.autorank}catch(error){shared.autorank=undefined;throw error}
}

const newToken=()=>randomBytes(24).toString('base64url');
export const validToken=(token:string)=>/^[\w-]{32}$/.test(token);

async function addUser(db:Db,id:string){
  await db.query('INSERT INTO users(id) VALUES($1) ON CONFLICT DO NOTHING',[id]);
  await db.query('INSERT INTO scores(user_id) VALUES($1) ON CONFLICT DO NOTHING',[id]);
  await db.query('INSERT INTO overlay_links(user_id,token) VALUES($1,$2) ON CONFLICT DO NOTHING',[id,newToken()]);
}
export async function createUser(id:string){await addUser(await connect(),id)}
export async function deleteUser(id:string){await (await connect()).query('DELETE FROM users WHERE id=$1',[id])}

/** Marks the account as in use, at most once a day. */
export async function touch(id:string){await (await connect()).query("UPDATE users SET active_at=now() WHERE id=$1 AND active_at<now()-interval '1 day'",[id])}
/** Marks the dashboard as in use right now, so the overlay asks quickly while the score is about to change. */
export async function attend(id:string){await (await connect()).query("UPDATE overlay_links SET open_at=now() WHERE user_id=$1 AND coalesce(open_at<now()-interval '9 seconds',true)",[id])}
/** Removes old reports and faults, and accounts whose dashboard and overlay have both been unused for a long time. */
export async function cleanUp():Promise<{reports:number;accounts:number}>{
  return (await connect()).transaction(async db=>{
    const reports=await db.query('DELETE FROM reports WHERE created_at<now()-make_interval(days=>$1::int) RETURNING id',[reportDays]);
    await db.query('DELETE FROM faults WHERE last_at<now()-make_interval(days=>$1::int)',[faultDays]);
    const accounts=await db.query(`DELETE FROM users u USING scores s,overlay_links l WHERE s.user_id=u.id AND l.user_id=u.id AND u.id<>$2
      AND greatest(u.active_at,s.last_event,l.seen_at)<now()-make_interval(months=>$1::int) RETURNING u.id`,[idleMonths,localUser]);
    return {reports:reports.rows.length,accounts:accounts.rows.length};
  });
}

const shown='game, firsts, rank, stars, division, wins, losses, goal, start, goal_stars AS "goalStars", start_division AS "startDivision", start_stars AS "startStars"',fields=`${shown}, revision`;
export async function readScore(userId:string):Promise<Score|undefined>{
  return (await (await connect()).query<Score>(`SELECT ${fields} FROM scores WHERE user_id=$1`,[userId])).rows[0];
}
/** Each game has sessions of its own. This is the last one of the game on screen now. */
const newest="SELECT id FROM sessions WHERE user_id=$1 AND game=(SELECT game FROM scores WHERE user_id=$1) ORDER BY id DESC LIMIT 1";
async function begin(db:Query,userId:string,s:Score){
  const made=await db.query<{id:number}>('INSERT INTO sessions(user_id,rank,division,stars,game) VALUES($1,$2,$3,$4,$5) RETURNING id',[userId,s.rank,s.division,s.stars,s.game]);
  await db.query('DELETE FROM sessions WHERE user_id=$1 AND game=$3 AND id<=(SELECT id FROM sessions WHERE user_id=$1 AND game=$3 ORDER BY id DESC OFFSET $2 LIMIT 1)',[userId,mostSessions,s.game]);
  return made;
}
/** Keeps the list of matches in step with Win and Lose. Only a change of exactly one is a match; a larger jump has no known order. */
async function track(db:Query,userId:string,old:Score,s:Score,automatic:boolean,move?:'new'|'back',place:number|null=null){
  if(move==='new') return void await begin(db,userId,s);
  if(move==='back') await db.query(`DELETE FROM sessions WHERE id=(${newest}) AND NOT EXISTS(SELECT 1 FROM matches WHERE session_id=sessions.id)
    AND EXISTS(SELECT 1 FROM sessions o WHERE o.user_id=$1 AND o.game=sessions.game AND o.id<sessions.id)`,[userId]);
  const id=((await db.query<{id:number}>(newest,[userId])).rows[0]??(await begin(db,userId,old)).rows[0]).id;
  const won=s.wins-old.wins,lost=s.losses-old.losses;
  // When a first place goes away with the win, it is that match, and otherwise one that ended elsewhere.
  const last="(SELECT id FROM matches WHERE session_id=$1 AND won=$2 ORDER BY (place IS NOT DISTINCT FROM 1)=$3 DESC,id DESC LIMIT 1)",first=s.firsts<old.firsts;
  if(!move){
    if(won+lost===1&&won*lost===0) await db.query('INSERT INTO matches(session_id,won,automatic,rank,place) VALUES($1,$2,$3,$4,$5)',[id,won===1,automatic,s.rank,place!==null&&wonAt(place)===(won===1)?place:null]);
    else if(won+lost===0&&Math.abs(won)===1) await db.query(`UPDATE matches SET won=NOT won,place=NULL WHERE id=${last}`,[id,won<0,first]);
    else if(won+lost===-1&&won*lost===0) await db.query(`DELETE FROM matches WHERE id=${last}`,[id,won<0,first]);
    else if(won||lost) await db.query('UPDATE sessions SET gap=(SELECT coalesce(max(id),0) FROM matches WHERE session_id=$1) WHERE id=$1',[id]);
  }
  for(const [kind,most] of [[true,s.wins],[false,s.losses]]) await db.query('DELETE FROM matches WHERE id IN(SELECT id FROM matches WHERE session_id=$1 AND won=$2 ORDER BY id OFFSET $3)',[id,kind,most]);
  // Stars are read a little after the result, so the last match carries the current rank.
  const here=[id,s.rank,s.division,s.stars];
  const {rows}=await db.query('UPDATE matches SET rank=$2,division=$3,stars=$4 WHERE id=(SELECT max(id) FROM matches WHERE session_id=$1) RETURNING id',here);
  if(!rows.length) await db.query('UPDATE sessions SET rank=$2,division=$3,stars=$4 WHERE id=$1',here);
}
/** Returns nothing when the revision or the game is stale, or when an automatic result repeats within two minutes. `place` belongs to the match that this change adds. */
export async function writeScore(userId:string,s:Score,automatic=false,move?:'new'|'back',place:number|null=null):Promise<Score|undefined>{
  return (await connect()).transaction(async db=>{
    const {rows:[old]}=await db.query<Score>(`SELECT ${fields} FROM scores WHERE user_id=$1 FOR UPDATE`,[userId]);
    const {rows:[saved]}=await db.query<Score>(`UPDATE scores SET rank=$1,stars=$2,wins=$3,losses=$4,division=$8,goal=$9,start=$10,goal_stars=$11,start_division=$12,start_stars=$13,firsts=$14,
      revision=revision+1,last_event=CASE WHEN $6 THEN now() ELSE last_event END
      WHERE user_id=$7 AND revision=$5 AND game=$15 AND (NOT $6 OR last_event IS NULL OR last_event < now()-interval '120 seconds')
      RETURNING ${fields}`,[s.rank,s.stars,s.wins,s.losses,s.revision,automatic,userId,s.division,s.goal,s.start,s.goalStars,s.startDivision,s.startStars,s.firsts,s.game]);
    if(saved) await track(db,userId,old,saved,automatic,move,place);
    return saved;
  });
}
/** Puts the score of one game away and brings out the other. Each keeps its own rank, count and session. Returns nothing when the revision is stale. */
export async function switchGame(userId:string,game:Game,revision:number):Promise<Score|undefined>{
  return (await connect()).transaction(async db=>{
    const {rows:[row]}=await db.query<Score&{shelf:Record<string,Score|undefined>}>(`SELECT ${fields},shelf FROM scores WHERE user_id=$1 AND revision=$2 FOR UPDATE`,[userId,revision]);
    if(!row) return;
    const {shelf,...old}=row;
    if(old.game===game) return old;
    const kept=shelf[game],blank:Score={game,rank:'',stars:null,division:null,wins:0,losses:0,firsts:0,revision,...noGoal};
    // What was saved under older rules may not fit today's. The rank is asked again then, and the count stays.
    const next:Score=!kept?blank:valid(kept)||!kept.rank?{...blank,...kept,game}:{...blank,wins:kept.wins,losses:kept.losses,firsts:kept.firsts};
    return (await db.query<Score>(`UPDATE scores SET game=$2,rank=$3,stars=$4,division=$5,wins=$6,losses=$7,firsts=$8,goal=$9,start=$10,goal_stars=$11,start_division=$12,start_stars=$13,
      shelf=(shelf-$2::text)||jsonb_build_object($14::text,$15::text::jsonb),revision=revision+1,last_event=NULL WHERE user_id=$1 RETURNING ${fields}`,
      [userId,game,next.rank,next.stars,next.division,next.wins,next.losses,next.firsts,next.goal,next.start,next.goalStars,next.startDivision,next.startStars,old.game,JSON.stringify(old)])).rows[0];
  });
}
/** Changes one match of the current session to a win or a loss, or in Magic Chess to another place, or removes it. */
export async function correctMatch(userId:string,id:number,won:boolean|null,revision:number,place:number|null=null):Promise<Score|undefined>{
  return (await connect()).transaction(async db=>{
    const {rows:[score]}=await db.query<Score>(`SELECT ${fields} FROM scores WHERE user_id=$1 AND revision=$2 FOR UPDATE`,[userId,revision]);
    const {rows:[match]}=await db.query<{won:boolean;place:number|null}>(`SELECT won,place FROM matches WHERE id=$2 AND session_id=(${newest})`,[userId,id]);
    if(!score||!match||(match.won===won&&match.place===place)||(place!==null&&(score.game!=='mcgg'||wonAt(place)!==won))) return;
    await (won===null?db.query('DELETE FROM matches WHERE id=$1',[id]):db.query('UPDATE matches SET won=$2,place=$3,automatic=false WHERE id=$1',[id,won,place]));
    const step=(kind:boolean)=>Number(won===kind)-Number(match.won===kind);
    // The counts can also be typed in, so they may not have followed every match.
    return (await db.query<Score>(`UPDATE scores SET wins=wins+$2,losses=losses+$3,firsts=least(wins+$2,greatest(0,firsts+$4)),revision=revision+1 WHERE user_id=$1 RETURNING ${fields}`,
      [userId,step(true),step(false),Number(won!==null&&place===1)-Number(match.place===1)])).rows[0];
  });
}
export async function readSession(userId:string):Promise<Session>{
  const db=await connect(),millis=(column:string)=>`(extract(epoch FROM ${column})*1000)::float8 AS at`;
  const {rows:[first]}=await db.query<NonNullable<Session['start']>&{gap:number}>(`SELECT gap,rank,division,stars,${millis('started_at')} FROM sessions WHERE id=(${newest})`,[userId]);
  const {rows}=await db.query<Match>(`SELECT id,won,place,automatic,rank,division,stars,${millis('played_at')} FROM matches WHERE session_id=(${newest}) ORDER BY id DESC LIMIT 200`,[userId]);
  const {rows:[link]}=await db.query<{seen:boolean;installed:boolean}>("SELECT coalesce(seen_at>now()-interval '45 seconds',false) AS seen,seen_at IS NOT NULL AS installed FROM overlay_links WHERE user_id=$1",[userId]);
  const {gap,...start}=first??{gap:0};
  return {start:first?start as Session['start']:null,matches:rows.reverse(),gap,seen:!!link?.seen,installed:!!link?.installed};
}
/** Keeps a report next to what was saved at that moment. Returns false after 20 reports in a day, or when all pictures together take too much space. */
export async function addReport(userId:string,{kind,note,detector,match,pictures}:Report,space=reportSpace):Promise<boolean>{
  const {rows}=await (await connect()).query(`INSERT INTO reports(user_id,kind,note,detector,score,match,pictures)
    SELECT $1,$2,$3,$4,(SELECT to_jsonb(s)-'user_id'-'shelf' FROM scores s WHERE user_id=$1),
      (SELECT to_jsonb(m)-'session_id' FROM matches m JOIN sessions o ON o.id=m.session_id WHERE m.id=$5::int AND o.user_id=$1),$6::text::jsonb
    WHERE (SELECT count(*) FROM reports WHERE user_id=$1 AND created_at>now()-interval '1 day')<20
      AND (SELECT coalesce(sum(pg_column_size(pictures)),0) FROM reports)<$7::bigint RETURNING id`,[userId,kind,note,detector,match,JSON.stringify(pictures),space]);
  return rows.length>0;
}
/** Counts a fault that was seen before, or keeps a new one while there is room. */
export async function addFault(fault:Fault){
  const {place,path,message,stack,agent}=fault;
  await (await connect()).query(`INSERT INTO faults(id,place,path,message,stack,agent,version) SELECT $1,$2,$3,$4,$5,$6,$7
    WHERE EXISTS(SELECT 1 FROM faults WHERE id=$1) OR (SELECT count(*) FROM faults)<$8
    ON CONFLICT(id) DO UPDATE SET count=faults.count+1,last_at=now(),message=excluded.message,stack=excluded.stack,agent=excluded.agent,version=excluded.version`,
    [nameOf(fault),place,path,message,stack,agent,process.env.VERCEL_GIT_COMMIT_SHA?.slice(0,7)||process.env.VERCEL_DEPLOYMENT_ID||'',mostFaults]);
}
export async function readFaults():Promise<Seen[]>{
  return (await (await connect()).query<Seen>('SELECT id,place,path,message,stack,agent,version,count,first_at AS first,last_at AS last FROM faults ORDER BY last_at DESC LIMIT 50')).rows;
}
/** Different faults seen since yesterday. */
export async function newFaults():Promise<number>{
  return (await (await connect()).query<{n:number}>("SELECT count(*)::int AS n FROM faults WHERE last_at>now()-interval '1 day'")).rows[0].n;
}
/** Everything needed to start again elsewhere, as JSON. The pictures in reports stay out: they are large and only help the detector. */
export const kept=['users','scores','overlay_links','sessions','matches','reports'] as const;
export async function snapshot():Promise<string>{
  // One statement sees one moment, so a match can never be saved without its session.
  return (await (await connect()).query<{data:string}>(`SELECT jsonb_build_object('made',now(),${kept.map(t=>`'${t}',(SELECT coalesce(jsonb_agg(to_jsonb(t)-'pictures'),'[]') FROM ${t} t)`).join()})::text AS data`)).rows[0].data;
}
export async function overlayToken(userId:string):Promise<string|undefined>{
  return (await (await connect()).query<{token:string}>('SELECT token FROM overlay_links WHERE user_id=$1',[userId])).rows[0]?.token;
}
export async function replaceToken(userId:string):Promise<string|undefined>{
  return (await (await connect()).query<{token:string}>(
    'UPDATE overlay_links SET token=$2,created_at=now(),seen_at=NULL WHERE user_id=$1 RETURNING token',[userId,newToken()])).rows[0]?.token;
}
export async function overlayLook(userId:string):Promise<Look>{
  const {rows:[row]}=await (await connect()).query<{look:Look|null}>('SELECT look FROM overlay_links WHERE user_id=$1',[userId]);
  return restore(row?.look);
}
export async function writeLook(userId:string,look:Look):Promise<boolean>{
  return !!(await (await connect()).query('UPDATE overlay_links SET look=$2::text::jsonb WHERE user_id=$1 RETURNING user_id',[userId,JSON.stringify(look)])).rows.length;
}
/** Takes one AI request from today's share, for this account and for everyone together. Returns how many are left, or null when used up. */
export async function takeWish(userId:string):Promise<number|null>{
  const {rows:[row]}=await (await connect()).query<{left:number}>(`UPDATE users SET ai_used=CASE WHEN ai_day=current_date THEN ai_used+1 ELSE 1 END, ai_day=current_date
    WHERE id=$1 AND (ai_day IS DISTINCT FROM current_date OR ai_used<$2) AND (SELECT coalesce(sum(ai_used),0) FROM users WHERE ai_day=current_date)<$3 RETURNING $2::int-ai_used AS left`,[userId,wishes.account,wishes.everyone]);
  return row?.left??null;
}
/** A request that brought nothing does not count. */
export async function returnWish(userId:string){await (await connect()).query('UPDATE users SET ai_used=ai_used-1 WHERE id=$1 AND ai_day=current_date AND ai_used>0',[userId])}
/** `obs` marks a request from OBS or another live app, which is how the dashboard knows the overlay is installed. */
export async function scoreByToken(token:string,obs=false):Promise<Omit<Score,'revision'>&{look:Look;open?:true;streak?:number;last?:number}|undefined>{
  if(!validToken(token)) return;
  const db=await connect();
  const {rows:[row]}=await db.query<Score&{look:Look|null;stale:boolean;open:boolean;streak:number|null;last:number|null}>(`SELECT ${shown}, look, coalesce(seen_at<now()-interval '15 seconds',true) AS stale,
    coalesce(open_at>now()-interval '45 seconds',false) AS open,
    CASE WHEN look->>'streak'='true' THEN (SELECT count(*)::int FROM matches m JOIN sessions o ON o.id=m.session_id WHERE o.id=(SELECT max(id) FROM sessions WHERE user_id=scores.user_id AND game=scores.game)
      AND m.id>greatest(o.gap,(SELECT max(id) FROM matches WHERE session_id=o.id AND NOT won))) END AS streak,
    CASE WHEN game='mcgg' THEN (SELECT place FROM matches WHERE session_id=(SELECT max(id) FROM sessions WHERE user_id=scores.user_id AND game='mcgg') ORDER BY id DESC LIMIT 1) END AS last FROM scores
    JOIN overlay_links USING(user_id) WHERE token=$1`,[token]);
  if(!row) return;
  const {stale,open,look,streak,last,...score}=row;
  if(obs&&stale) await db.query('UPDATE overlay_links SET seen_at=now() WHERE token=$1',[token]);
  return {...score,look:restore(look),...(open&&{open}),...(streak!==null&&{streak}),...(last!==null&&{last})};
}
