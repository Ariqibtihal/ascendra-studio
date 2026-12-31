"use client";
import {useLayoutEffect,useRef} from 'react';
import {apps,short,type App} from '../apps';
import {Rungs} from '../bar';
import {Board,Brand} from '../board';
import {Emblem} from '../emblem';
import {standard} from '../look';
import {noGoal,type Score} from '../score';
import type {Scene} from './steps';
/** A PC with two windows next to each other, drawn with CSS: Ascendra in Chrome, and the app the streamer goes live with.
 * The camera frames what the step is about and the cursor goes to what has to be clicked. The text beside it says the same, so all of this is hidden from screen readers. */
const star='m11 .5 3.2 6.7 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3L.5 8.2l7.3-1Z';
const Star=({lit=true}:{lit?:boolean})=><svg className="star" data-lit={lit||undefined} viewBox="0 0 22 22"><path d={star}/></svg>;
/** The result screen, drawn for this page. Nobody's gameplay. */
const Game=()=><span className="play"><b>VICTORY</b><span><Emblem rank="Legend"/>Legend I</span><i>{[1,2,3,4,5].map(n=><Star key={n} lit={n<4}/>)}</i></span>;
const Tick=({ok}:{ok:boolean})=><svg className="mark" data-ok={ok||undefined} viewBox="0 0 20 20"><circle cx="10" cy="10" r="9"/>{ok&&<path d="m6 10.4 2.7 2.7L14 7.6"/>}</svg>;
const Check=({on}:{on:boolean})=><svg className="check" data-on={on||undefined} viewBox="0 0 16 16"><rect x=".75" y=".75" width="14.5" height="14.5" rx="3.5"/>{on&&<path d="m4.5 8.3 2.4 2.4 4.6-5"/>}</svg>;
const Corner=()=><svg className="corner" viewBox="0 0 76 12"><path d="M1 6h10M33 1h10v10H33zM65 1l10 10M75 1 65 11"/></svg>;
const secret='••••••••••••',link='https://…/overlay/••••••••';

export function Desk({app,scene:s}:{app:App;scene:Scene}){
  const box=useRef<HTMLDivElement>(null),world=useRef<HTMLDivElement>(null),hand=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const view=box.current!,land=world.current!,pointer=hand.current!;
    /** Where a mark is on the desk. Offsets ignore transforms, so this is right in the middle of a move too. */
    const find=(name:string)=>{
      const el=land.querySelector<HTMLElement>(`[data-t~="${name}"]`);
      if(!el) return;
      let x=0,y=0;
      for(let at:HTMLElement|null=el;at&&at!==land;at=at.offsetParent as HTMLElement|null){x+=at.offsetLeft+(at===el?0:at.clientLeft);y+=at.offsetTop+(at===el?0:at.clientTop)}
      return {x,y,w:el.offsetWidth,h:el.offsetHeight};
    };
    const frame=()=>{
      const parts=s.tilt?[{x:75,y:-70,w:1010,h:830}]:s.focus.map(find).filter(r=>!!r);
      if(!parts.length||!view.clientWidth) return;
      const x=Math.min(...parts.map(r=>r.x)),y=Math.min(...parts.map(r=>r.y)),w=Math.max(...parts.map(r=>r.x+r.w))-x,h=Math.max(...parts.map(r=>r.y+r.h))-y;
      const W=view.clientWidth,H=view.clientHeight,room=Math.max(14,W*.045),size=Math.min((W-room*2)/w,(H-room*2)/h,W>480?1.15:.9);
      land.style.transform=`scale(${size}) rotateX(${s.tilt?8:0}deg) rotateY(${s.tilt?-14:0}deg) translate(${-x-w/2}px,${-y-h/2}px)`;
      const to=s.at?find(s.at):undefined;
      // The cursor keeps its size on the screen. What it carries has the size of the thing that was picked up.
      pointer.toggleAttribute('data-shown',!!to);pointer.style.setProperty('--by',`${Math.max(size,.5)}`);
      if(to) pointer.style.transform=`translate(${to.x+(s.at==='drop'?72:Math.min(to.w*.62,to.w-10))}px,${to.y+(s.at==='drop'?64:to.h*.6)}px) scale(${1/Math.max(size,.5)})`;
      // The first picture is simply there. Only what comes after it moves.
      if(!land.hasAttribute('data-set')) requestAnimationFrame(()=>requestAnimationFrame(()=>land.setAttribute('data-set','')));
    };
    const sizes=new ResizeObserver(frame);sizes.observe(view);frame();
    return ()=>sizes.disconnect();
  },[s,app]);
  /** Marks a thing the camera or the cursor can go to, and lights it up while the cursor is there. */
  const t=(name:string)=>({'data-t':name,'data-hit':(s.at!==undefined&&name.split(' ').includes(s.at))||undefined});
  const where=short[app],tiktok=app==='tiktok',ready=s.ready??(s.ranked?1:0),running=s.detect==='running',panel=!!s.detect&&!running;
  const score:Score={game:'mlbb',firsts:0,rank:s.ranked?'Legend':'',division:s.ranked?1:null,stars:s.ranked?s.stars??3:null,wins:s.wins??2,losses:0,...noGoal,goal:s.ranked?'Mythic':'',start:s.ranked?'Legend':'',revision:0};
  const row=(ok:boolean,name:string,text:string,extra?:React.ReactNode)=><div className="line"><Tick ok={ok}/><span><b>{name}</b><i>{text}</i></span>{extra}</div>;

  return <div className="desk" ref={box} aria-hidden="true"><div className="land" ref={world} data-tilt={s.tilt||undefined}>
    <div className="pane web" data-t="site" data-rest={s.on==='live'||undefined}>
      <div className="strip"><span className="tab">Ascendra Studio</span><Corner/></div>
      <div className="head"><span className="brand"><Brand plain/></span><span className="pill"><i data-now={s.view!=='setup'||undefined}>Siaran</i><i>Tampilan</i><i data-now={s.view==='setup'||undefined}>Pengaturan</i></span><Rungs lit={ready}/></div>
      {s.view==='setup'?<div className="sheetless">
        <h4>Pengaturan</h4>
        <div className="install" data-t="install"><div className="top"><b>Overlay di {where}</b>
          <span className="pill duo">{(['obs','tiktok'] as const).map(id=><i key={id} data-now={app===id||undefined} {...(app===id&&t('choice'))}>{apps[id]}</i>)}</span></div>
          <div className="pull"><div className="tile"><span className="on"><Board score={score} look={{...standard,opacity:86}}/></span>{!tiktok&&<span className="lift" {...t('chip')}><Grip/>Overlay Ascendra</span>}</div>
            <div className="first">{(tiktok?['Klik + di Sources, lalu Link.','Tempel link di bawah ini.','Isi lebar 400, tinggi 240.']:['Taruh OBS di samping Chrome.','Seret ke jendela OBS.','Klik Yes di OBS.']).map((text,i)=><p key={text}><b>{i+1}</b>{text}</p>)}</div></div>
          <p className="wait"><Tick ok={false}/>Menunggu overlay muncul di {where}</p>
          <div className="copyline"><span className="field">{link}</span><span className="press" {...t('copylink')}>{s.copied?'Tersalin':'Salin'}</span></div></div>
      </div>:<div className="sheetless">
        {!panel&&<><div className="top"><h4>{running&&ready===3?'Siap live':s.ranked?`Pasang overlay di ${where}`:'Mulai dari rank kamu'}</h4>{ready<3&&<span className="press blue">{s.ranked?'Pasang overlay':'Pilih rank'}</span>}</div>
          <div data-t="score"><div className="screen" data-t="monitor">{running&&<Game/>}<span className="on"><Board score={score} look={{...standard,opacity:running?94:86}}/></span></div>
          <div className="tallies">{([['Win',score.wins],['Lose',score.losses],['Bintang',score.stars??'—']] as const).map(([name,value])=><span key={name}><i>{name}</i><span {...(name==='Bintang'&&t('stars'))}><u>−</u><b>{value}</b><u>+</u></span></span>)}</div>
          <div className="knobline"><i>Rank</i><b className="field" {...t('rank')}>{s.ranked?<><Emblem rank="Legend"/>Legend</>:'Pilih rank'}</b><b className="field">{s.ranked?'I':'—'}</b><i>Target</i><b className="field">{s.ranked?'Mythic':'Tanpa target'}</b></div></div></>}
        <div className="list" data-t="ready"><div className="sum"><b>Kesiapan live</b><i>{ready} dari 3</i></div>
          {row(ready>0,'Rank',s.ranked?`Legend I, ${s.stars??3} bintang`:'Belum dipilih')}
          {row(ready>1,`Overlay di ${where}`,ready>1?`Tampil di ${where} sekarang`:`Belum terlihat dari ${where}`)}
          {row(ready>2,'Deteksi game',ready>2?'Membaca game':'Win, Lose, rank dan bintang terisi sendiri',<span className="flip" data-on={!!s.detect||undefined}/>)}
          {panel&&<div className="probe">
            {s.detect==='window'?<span className="press" {...t('share')}>Bagikan jendela</span>
            :s.detect==='source'?<><i>Sumber gameplay</i><div className="copyline"><span className="field" {...t('source')}>Mobile Legends</span><span className="press blue" {...t('run')}>Mulai deteksi</span></div></>
            :<><i>Kata sandi WebSocket OBS</i><div className="copyline"><span className="field" {...t('secret')}>{s.detect==='filled'&&secret}</span><span className="press blue" {...t('connect')}>Hubungkan OBS</span></div></>}</div>}</div>
      </div>}
      {s.open==='allow'&&<div className="bubble" data-t="bubble"><b>Izinkan akses ke jaringan lokal?</b><div className="ends"><span className="press">Blokir</span><span className="press" {...t('allow')}>Izinkan</span></div></div>}
      {s.open==='pick'&&<div className="sheet" data-t="sheet"><b>Pilih yang mau dibagikan</b><div className="tabs"><i>Tab</i><i data-now>Jendela</i><i>Seluruh layar</i></div>
        <div className="thumbs"><span data-now {...t('mirror')}><span className="small"><Game/></span>Cermin HP</span><span><span className="small"><span className="mini"/></span>TikTok LIVE Studio</span></div><div className="ends"><span className="press">Batal</span><span className="press blue">Bagikan</span></div></div>}
      {s.open==='aim'&&<div className="sheet" data-t="sheet"><b>Tandai layar game</b><div className="whole"><i className="ghosts"/><span className="game"><Game/><em data-on={s.marked||undefined}/><u data-t="corner"/><u data-t="far"/></span></div>
        <div className="ends"><span className="press">Seluruh jendela</span><span className="press blue" {...t('use')}>Pakai area ini</span></div></div>}
    </div>

    <div className="pane rig" data-app={app} data-open={(!!s.open&&s.on==='live'&&s.open!=='tools'&&s.open!=='plus')||undefined} data-t="live" data-rest={s.on==='site'||undefined}>
      <div className="strip"><span>{apps[app]}</span><Corner/></div>
      {!tiktok&&<div className="menus" data-t="menus">{['File','Edit','View','Docks','Profile','Tools','Help'].map(name=><i key={name} {...(name==='Tools'&&t('tools'))}>{name}</i>)}</div>}
      {!tiktok&&<div className="list drop" data-t="list" data-shown={s.open==='tools'||undefined}><i>Output Timer</i><i>Scripts</i><i {...t('item')}>WebSocket Server Settings</i></div>}
      <div className="room"><div className="canvas" {...t('game')}><Game/><span className="zone" data-t="drop" data-hit={s.carry||undefined}/>{s.overlay&&<span className="on"><Board score={score} look={{...standard,opacity:94}}/></span>}</div></div>
      <div className="docks">
        {!tiktok&&<div><b>Scenes</b><i data-now>Main ML</i></div>}
        <div data-t="sources"><b>Sources<span className="plus" {...(tiktok&&t('plus'))}>{tiktok&&'+'}</span></b>{s.overlay&&<i data-now>Ascendra</i>}<i>Mobile Legends</i>{!tiktok&&<span className="plus" {...t('plus')}>+</span>}
          {tiktok&&s.open==='plus'&&<div className="list pop"><span className="mini"/><span className="mini"/><i {...t('pickup')}>Link</i><span className="mini"/></div>}</div>
        {!tiktok&&<div><b>Audio Mixer</b><span className="meter"/><span className="meter"/></div>}
        <div className="go"><span className="press">{tiktok?'Go LIVE':'Start Streaming'}</span>{!tiktok&&<span className="press">Start Recording</span>}</div>
      </div>
      {s.open==='confirm'&&<div className="sheet" data-t="sheet"><b>Add Source via URL</b><p>You have dragged a URL into OBS. Continue?</p><div className="ends"><span className="press" {...t('yes')}>Yes</span><span className="press">No</span></div></div>}
      {s.open==='browser'&&<div className="sheet" data-t="sheet"><b>Properties for Browser</b><div className="form"><i>URL</i><span className="field" {...t('url')}>{link}</span><i>Width</i><span className="field">400</span><i>Height</i><span className="field">240</span></div><div className="ends"><span className="press">OK</span><span className="press">Cancel</span></div></div>}
      {s.open==='link'&&<div className="sheet" data-t="sheet"><b>Link</b><div className="form"><i>URL</i><span className="field">{link}</span><i>Lebar dan tinggi</i><span className="pair" {...t('size')}><span className="field">400</span><span className="field">240</span></span></div><div className="ends"><span className="press">Add</span></div></div>}
      {s.open==='server'&&<div className="sheet" data-t="sheet"><b>WebSocket Server Settings</b><p className="opt" {...t('enable')}><Check on={!!s.marked}/>Enable WebSocket server</p><div className="form"><i>Server Port</i><span className="field">4455</span></div><p className="opt"><Check on/>Enable Authentication</p><span className="press" {...t('info')}>Show Connect Info</span><div className="ends"><span className="press">OK</span><span className="press">Cancel</span><span className="press" {...t('apply')}>Apply</span></div></div>}
      {s.open==='info'&&<div className="sheet" data-t="sheet"><b>WebSocket Connect Info</b><div className="form three"><i>Server Port</i><span className="field">4455</span><span className="press">Copy</span><i>Server Password</i><span className="field">{secret}</span><span className="press" {...t('copy')}>Copy</span></div></div>}
    </div>

    <div className="hand" ref={hand}><span className="lift" data-shown={s.carry||undefined}><Grip/>Overlay Ascendra</span><i key={`${s.at}${s.open}${s.marked}`}/>
      <svg viewBox="0 0 24 28"><path d="M3 2v20.5l5.4-4.8 3.5 8 3.9-1.7-3.5-7.8h7.4Z"/></svg></div>
  </div></div>;
}
function Grip(){return <svg className="grip" viewBox="0 0 16 16">{[4,8,12].flatMap(y=>[6,10].map(x=><circle key={`${x}${y}`} cx={x} cy={y} r="1.25"/>))}</svg>}
