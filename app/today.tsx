"use client";
import {useEffect,useState} from 'react';
import {placed} from './board';
import {title,type Score} from './score';
import {average,gained,ordered,streak,wonAt,type Match,type Session} from './session';
import {Trail} from './trail';
const places=[1,2,3,4,5,6,7,8],ended=(m:Match)=>m.place?placed(m.place):m.won?'Menang':'Kalah';
const clock=(at:number)=>new Date(at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
/** How the session is going, and where a single match can be corrected. */
export function Today({score,session,busy,onCorrect,onReport,onFresh}:{score:Score;session:Session;busy:boolean;onCorrect:(id:number,won:boolean|null,place?:number)=>void;onReport:(match:Match)=>void;onFresh:()=>void}){
  const [picked,pick]=useState<number|null>(null),[near,peek]=useState<number|null>(null);
  // Times depend on the viewer's clock, which the server does not know.
  const [now,tick]=useState(0);
  useEffect(()=>{tick(Date.now());const timer=setInterval(()=>tick(Date.now()),60_000);return ()=>clearInterval(timer)},[]);
  const {matches,start}=session,played=score.wins+score.losses,run=streak(ordered(session)),last=matches.at(-1);
  const stars=start&&matches.length?gained(start,score,score.game):null,mean=average(matches),chess=score.game==='mcgg',match=matches.find(m=>m.id===(picked??near));
  const unknown=played-matches.length,old=!!last&&now-last.at>6*3_600_000;
  const moved=start?.rank&&stars===null&&title({...score,...start})!==title(score);
  return <section className="today" aria-labelledby="today"><header><h2 id="today">Sesi ini</h2>{now>0&&matches[0]&&<span>sejak {clock(matches[0].at)}</span>}
      <button type="button" className="quiet" disabled={busy||!played} onClick={()=>{pick(null);onFresh()}}>Sesi baru</button></header>
    {played?<>
      <div className="sum"><p className="rate"><strong>{Math.round(score.wins/played*100)}<small>%</small></strong><span>winrate dari {played} match</span></p>
      <dl>
        {run.count>0&&<div><dt>Beruntun</dt><dd>{run.count} {run.won?'menang':'kalah'}</dd></div>}
        {mean!==null&&<div><dt>Rata-rata posisi</dt><dd>{mean.toLocaleString('id-ID',{maximumFractionDigits:1})}</dd></div>}
        {stars!==null&&<div><dt>Bintang</dt><dd>{stars>0?'+':stars<0?'−':''}{Math.abs(stars)}</dd></div>}
        {moved&&<div><dt>Rank awal</dt><dd>{title({...score,...start!})}</dd></div>}
      </dl></div>
      {matches.length>0&&<Trail steps={matches.map((m,i)=>({id:m.id,won:m.won,label:`Match ${i+1}, ${ended(m).toLowerCase()}`}))} picked={picked} onPick={id=>pick(picked===id?null:id)} onPeek={peek}/>}
      <div className="detail" aria-live={picked===null?'off':'polite'}>{match?<><p><strong>{ended(match)}</strong> {now>0&&clock(match.at)}{match.rank&&`, ${title({...score,...match})}`}{match.stars!==null&&` · ${match.stars} bintang`}</p>
          {match.id===picked?<div className="actions">{chess&&<div className="spots" role="group" aria-label="Ubah posisi">{places.map(n=><button key={n} type="button" disabled={busy||n===match.place} aria-label={`Ubah jadi ${placed(n).toLowerCase()}`} aria-pressed={n===match.place} onClick={()=>onCorrect(match.id,wonAt(n),n)}>{n}</button>)}</div>}
            {match.place===null&&<button type="button" disabled={busy} onClick={()=>onCorrect(match.id,!match.won)}>Ubah jadi {match.won?'kalah':'menang'}</button>}<button type="button" className="quiet" disabled={busy} onClick={()=>{pick(null);onCorrect(match.id,null)}}>Hapus</button>{match.automatic&&<button type="button" className="quiet" onClick={()=>onReport(match)}>Lapor</button>}</div>:<p>Klik untuk mengoreksi.</p>}</>
        :<p>{old?'Match terakhir sudah lebih dari 6 jam lalu. Klik Sesi baru sebelum live lagi.':unknown>0?`${unknown} match tanpa urutan, karena angkanya diubah sekaligus.`:'Klik satu anak tangga untuk mengoreksi match itu.'}</p>}</div>
    </>:<div className="blank"><Trail steps={[]} picked={null} onPick={()=>{}} onPeek={()=>{}}/><p>Naik satu anak tangga tiap menang, turun satu tiap kalah. Match pertama kamu muncul di sini.</p></div>}
  </section>;
}
