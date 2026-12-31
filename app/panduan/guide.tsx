"use client";
import {useEffect,useMemo,useState,type CSSProperties} from 'react';
import {recall,type App} from '../apps';
import {Enter} from '../enter';
import {Which} from '../which';
import {Desk} from './desk';
import {paths} from './steps';
const known=(name:string)=>(Object.keys(paths) as App[]).find(id=>name===id||paths[id].problems.some(p=>p.id===name));
/** The whole guide for one app, one click at a time. Nothing moves on by itself: whoever reads this is busy in the other window. */
export function Guide(){
  const [app,choose]=useState<App>('obs'),[{at,frame},go]=useState({at:0,frame:0}),path=paths[app];
  /** Every step with its clicks. `at` counts the clicks through all steps. */
  const steps=useMemo(()=>{let count=0;return path.steps.map((step,i)=>({...step,n:i+1,beats:step.beats.map(beat=>({...beat,at:count++}))}))},[path]);
  const beats=steps.flatMap(step=>step.beats),last=beats.length-1,beat=beats[Math.min(at,last)],play=beat.play,scene=play[Math.min(frame,play.length-1)];
  const now=steps.findLast(step=>step.beats[0].at<=beat.at)!;
  const show=(next:number)=>{
    if(next<0||next>last) return;
    go({at:next,frame:0});
    // Reloading, or coming back from the dashboard, opens the same step.
    history.replaceState(history.state,'',`#${app}-${steps.findLast(step=>step.beats[0].at<=next)!.n}`);
  };
  const pick=(next:App)=>{choose(next);go({at:0,frame:0});history.replaceState(history.state,'',`#${next}`)};
  // Whoever comes from the dashboard, or from a link about one app, starts with that app.
  useEffect(()=>{
    const hash=decodeURIComponent(location.hash.slice(1)),[,name,n]=hash.match(/^(\w+)-(\d+)$/)??[],id=known(hash)??known(name??'')??recall();
    choose(id);
    if(n&&known(name)) go({at:paths[id].steps.slice(0,Math.max(0,Math.min(+n,paths[id].steps.length)-1)).reduce((sum,step)=>sum+step.beats.length,0),frame:0});
    if(known(hash)&&hash!==id) requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView({block:'center',behavior:'instant'})));
  },[]);
  useEffect(()=>{
    if(frame>=play.length-1) return;
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The first moment lasts longer, because the camera is still on its way.
    const timer=setTimeout(()=>go(old=>({...old,frame:calm?play.length-1:old.frame+1})),calm?0:(play[frame].wait??900)+(frame?0:400));
    return ()=>clearTimeout(timer);
  },[play,frame]);

  return <>
    <div className="opening"><div><h1>Cara pasang di {path.name}</h1><p>{path.lead}</p></div><Which app={app} onPick={pick}/></div>
    <div className="player">
      <nav className="rise" aria-label="Langkah pasang" style={{'--of':steps.length} as CSSProperties}>{steps.map(({n,short,title,beats:[first],beats})=>{
        const done=n<now.n?1:n>now.n?0:(beat.at-first.at+1)/beats.length;
        return <button key={n} type="button" aria-label={`Langkah ${n}: ${title}`} aria-current={n===now.n?'step':undefined} data-on={done>0||undefined} style={{'--n':n,'--done':done} as CSSProperties} onClick={()=>show(first.at)}><i/><span><b>{n}</b><em>{short}</em></span></button>})}</nav>
      <div className="view"><Desk app={app} scene={scene}/>
        <button type="button" className="again" data-shown={(play.length>1&&frame>=play.length-1)||undefined} aria-label="Putar ulang gambar" onClick={()=>go({at:beat.at,frame:0})}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.2 10a5.8 5.8 0 1 0 1.9-4.3L4 7.6M4 3.6v4h4"/></svg></button></div>
      <div className="read">{steps.map(({n,title,beats})=><div key={n} className="step" data-now={n===now.n||undefined}>
        <h2>{title}{beats.length>1&&<small>{Math.min(Math.max(beat.at-beats[0].at,0),beats.length-1)+1} dari {beats.length}</small>}</h2>
        <ol data-one={beats.length===1||undefined}>{beats.map((b,i)=><li key={b.at} data-at={b.at===beat.at?'now':b.at<beat.at?'past':'next'} style={{'--i':i+1} as CSSProperties}><i aria-hidden="true"/>
          {b.title&&<h3><button type="button" aria-current={b.at===beat.at?'step':undefined} onClick={()=>show(b.at)}>{b.title}</button></h3>}
          {b.list?<ul>{b.list.map(text=><li key={text}>{text}</li>)}</ul>:<p>{b.text}</p>}
          {b.enter&&<Enter className="button light" member="Buka dashboard" target="_blank"/>}</li>)}</ol></div>)}</div>
      <div className="turn"><button type="button" aria-disabled={beat.at===0||undefined} onClick={()=>show(beat.at-1)}>Kembali</button><button type="button" className="primary" aria-disabled={beat.at===last||undefined} onClick={()=>show(beat.at+1)}>Lanjut</button></div>
      <p className="sr" role="status">Langkah {now.n} dari {steps.length}: {now.title}{beat.title&&`, ${beat.title}`}</p>
    </div>
    <section className="after"><h2>Setiap mau live</h2><ol>{path.before.map(([name,text])=><li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ol></section>
    <section className="after"><h2>Kalau ada masalah</h2><dl>{path.problems.map(({name,fix,said,id})=><div key={name} id={id}><dt data-said={said||undefined}>{name}</dt><dd>{fix}</dd></div>)}</dl></section>
  </>;
}
