"use client";
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {signOut} from 'next-auth/react';
import {Bar,views,type View} from './bar';
import {listen} from './broken';
import {Board,placed,remaining} from './board';
import {Confirm} from './confirm';
import {entered} from './enter';
import {Glyphs} from './glyphs';
import {Aim} from './aim';
import type {Box} from './area';
import {Emblem} from './emblem';
import {recall,remember,short,type App} from './apps';
import {longestText,tally,type Look} from './look';
import {Looks} from './looks';
import {aimAt,applyEnding,applyReading,below,counted,divisionsOf,emblem,fits,games,goals,mostStars,noGoal,progress,ranksOf,roman,span,startOf,starsOf,tierOf,tiers,title as rankTitle,valid,validGoal,type Ending,type Game,type Score} from './score';
import {Segment} from './segment';
import {isPlace,winStreak,wonAt,type Match,type Session} from './session';
import {Setup} from './setup';
import {extent,keep,type Frame,type Shot} from './shots';
import {Tell} from './tell';
import {Today} from './today';
import {Tutor} from './tutor';
import './studio.css';
const links={
  off:['','Deteksi mati'],idle:['','Belum terhubung ke OBS'],connecting:['wait','Menghubungkan ke OBS…'],
  choose:['wait','OBS terhubung, pilih sumber'],running:['good','OBS terhubung'],still:['wait','Gambar game diam'],aim:['wait','Tandai layar game'],missing:['bad','Game belum tampil di OBS'],lost:['bad','OBS terputus'],
} as const;
type Status=keyof typeof links;
const shared:Partial<Record<Status,readonly [string,string]>>={idle:['','Jendela belum dibagikan'],running:['good','Layar game terbaca'],lost:['bad','Berbagi jendela berhenti']};
type Place='score'|'link'|'account';
type Reading={kind:'Victory'|'Defeat'|'lobby'|'stars';rank:string;stars:number|null}|({kind:'finish'|'rank'}&Ending);
type Entry={title:string;detail:string;before:Score;after:Score;fresh:boolean};
type Extra={automatic?:boolean;session?:'new'|'back';place?:number};
const advice:Record<Status,[string,string]>={
  off:['Hubungkan OBS sebelum live','Nyalakan deteksi game supaya hasil match terbaca sendiri.'],idle:['Hubungkan OBS sebelum live','Isi kata sandi WebSocket OBS di bagian Deteksi game.'],
  connecting:['Menghubungkan ke OBS','Kalau Chrome bertanya, pilih Izinkan.'],choose:['Pilih sumber game','Pilih sumber yang menampilkan game, bukan overlay.'],
  running:['Siap live','Biarkan tab ini terbuka. Skor berjalan sendiri.'],still:['Gambar game diam','Cek apakah game masih tampil di OBS.'],aim:['Tandai layar game','Tunjukkan bagian jendela yang berisi game.'],
  missing:['Game belum tampil di OBS','Match tidak akan terbaca. Nyalakan cermin HP atau capture card sampai gambar game muncul di sini.'],lost:['OBS terputus','Hasil match tidak terbaca sampai tersambung lagi.'],
};
const sharedAdvice:Partial<typeof advice>={
  off:['Nyalakan deteksi sebelum live','Hasil match terbaca dari jendela yang kamu bagikan ke Chrome.'],idle:['Bagikan jendela game','Pilih jendela yang menampilkan game, bukan tab atau seluruh layar.'],
  still:['Gambar game diam','Jangan perkecil jendela game ke taskbar. Tertutup jendela lain tidak apa-apa.'],lost:['Berbagi jendela berhenti','Hasil match tidak terbaca sampai jendelanya dibagikan lagi.'],
};
const minute=60_000;
const names={wins:'Win',losses:'Lose',firsts:'Juara 1',stars:'Bintang'} as const;
type Count=keyof typeof names;
const fields=['game','rank','division','stars','wins','losses','firsts','goal','goalStars','start','startDivision','startStars'] as const;
const same=(a:Score,b:Score)=>fields.every(k=>a[k]===b[k]);
/** Fields the user touched since `base` win over what the server returned. */
const merge=(base:Score,mine:Score,server:Score):Score=>({...server,...Object.fromEntries(fields.filter(k=>mine[k]!==base[k]).map(k=>[k,mine[k]]))});
/** Siaran is the plain address. */
const address=(view:View)=>view==='live'?'':`#${views[view].toLowerCase()}`;
const changes=(a:Score,b:Score)=>[
  rankTitle(a)!==rankTitle(b)&&`Rank ${rankTitle(b)}`,
  // A new rank starts without stars, so that is not worth its own line.
  ...(['stars','wins','losses','firsts'] as const).map(k=>a[k]!==b[k]&&!(k==='stars'&&a.rank!==b.rank&&b.stars===null)&&`${names[k]} ${a[k]??'—'} → ${b[k]??'—'}`),
  (a.goal!==b.goal||a.goalStars!==b.goalStars)&&(b.goal?`Target ${b.goal}${b.goalStars===null?'':` ${b.goalStars}`}`:'Target dihapus'),
  a.goal===b.goal&&(['start','startDivision','startStars'] as const).some(k=>a[k]!==b[k])&&`Mulai dari ${rankTitle(startOf(b))} bintang ${startOf(b).stars}`,
].filter(x=>x!==false).map(x=>x.replaceAll(' ','\u00a0')).join(', ');
/** `email` is null in local mode, where there is no account to manage. `faults` is null for everyone but the owner of the site. */
export function Studio({overlay,email,initial,style,played,ai,faults}:{ai:boolean;faults:number|null;overlay:string;email:string|null;initial:Score;style:Look;played:Session}){
  const [url,setUrl]=useState(overlay);
  const [saved,setSaved]=useState(initial);
  const [draft,edit]=useState(initial);
  const [look,restyle]=useState(style);
  const [message,setMessage]=useState<{text:string;at:Place}>({text:'',at:'score'});
  const notify=(text:string,at:Place='score')=>setMessage({text,at});
  const [last,record]=useState<Entry>();
  const [session,setSession]=useState(played);
  const [link,setLink]=useState<Status>('idle');
  const [height,resize]=useState<number>();
  const [view,show]=useState<View>('live');
  const [learning,learn]=useState(false);
  const screen=useRef<HTMLCanvasElement>(null);
  const box=useRef<HTMLDialogElement>(null);
  const reportBox=useRef<HTMLDialogElement>(null);
  const [report,about]=useState<{match:Match|null;shots:Shot[]}>({match:null,shots:[]});
  const shots=useRef<Shot[]>([]);
  const detector=useRef('');
  const waiting=useRef<Reading[]>([]);
  const awake=useRef(0),told=useRef(-Infinity),read=useRef<string|null>(null);
  const [asking,setAsking]=useState<'link'|'account'>('link');
  const [busy,lock]=useState(false);
  const [failed,fail]=useState(false);
  const [app,choose]=useState<App>('obs'),[aiming,point]=useState(false),[area,mark]=useState<Box>();
  const [auto,enable]=useState(false);
  useEffect(()=>choose(recall()),[]);
  // The page is in the address, so Back works and a reload stays where it was. The detector keeps running through all of it.
  useLayoutEffect(()=>{
    const read=()=>show((Object.keys(views) as View[]).find(id=>location.hash===address(id))??'live');
    read();addEventListener('popstate',read);return ()=>removeEventListener('popstate',read);
  },[]);
  /** `along` moves on without adding a step to go back to. */
  const go=useCallback((next:View,along=false)=>{
    show(next);scrollTo({top:0,behavior:'instant'});
    if(location.hash!==address(next)) history[along?'replaceState':'pushState'](null,'',location.pathname+address(next));
  },[]);
  const onward=useCallback((next:View)=>go(next,true),[go]);
  const frame=(id:string)=>document.querySelector('iframe')?.contentDocument?.getElementById(id)??null;
  const dirty=!same(draft,saved),settled=!busy&&!dirty;
  useEffect(()=>{if(email!==null) entered(true)},[email]);
  useEffect(()=>{
    function receive(e:MessageEvent){
      if(!auto||e.origin!==location.origin||e.source!==document.querySelector('iframe')?.contentWindow) return;
      const {kind,rank,stars}=e.data??{};
      if(kind==='status'&&Object.hasOwn(links,e.data.state)){detector.current=String(e.data.version??'');nudge(false);if(e.data.state==='aim'){mark(e.data.box);point(true)}return setLink(e.data.state)}
      if(kind==='size'&&Number.isFinite(e.data.height)) return resize(Math.ceil(e.data.height));
      if(kind==='frame'){
        // A result shows before the rank does, so the overlay is already awake when the score is saved.
        const label=e.data.label;if(label&&label!=='Stalled'&&(label!=='Lobby'||label!==read.current)) stir();
        read.current=label;return paint(label);
      }
      if(saved.game==='mcgg'){
        if(kind!=='finish'&&kind!=='rank') return;
        const {won,place,division}=e.data,ending:Reading={kind,won:kind==='finish'?won===true:null,place:kind==='finish'&&isPlace(place)&&wonAt(place)===won?place:null,rank:rank??null,division:division??null,stars:stars??null};
        // The rank screen is read once, so everything waits for the edit in progress.
        return settled?apply(ending):void waiting.current.push(ending);
      }
      if(!['Victory','Defeat','lobby','stars'].includes(kind)||!ranksOf('mlbb').includes(rank)) return;
      if(settled) return apply({kind,rank,stars});
      // A match result waits for the edit in progress. Other readings come again.
      if(kind==='Victory'||kind==='Defeat') waiting.current.push({kind,rank,stars});
    }
    window.addEventListener('message',receive);
    return ()=>window.removeEventListener('message',receive);
  });
  useEffect(()=>{
    if(busy||failed) return;
    if(!dirty){const next=waiting.current.shift();if(next) apply(next);return}
    if(!valid(draft)) return;
    // Several clicks in a row reach viewers as one change.
    const timer=setTimeout(()=>void save(draft,'Diubah manual'),700);
    return ()=>clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[draft,saved,busy,failed]);
  const follow=useCallback(async(active=false)=>{
    try{const res=await fetch('/api/session'+(active?'?aktif':''),{cache:'no-store'});if(res.ok) setSession(await res.json())}catch{/* The next round tries again. */}
  },[]);
  /** Someone is here, or a match result is on screen. The overlay asks quickly for the next 45 seconds, so the change that follows shows at once. */
  const stir=useCallback(()=>{
    const now=performance.now();awake.current=now;
    if(now-told.current>20_000){told.current=now;void follow(true)}
  },[follow]);
  useEffect(()=>{
    const appear=()=>{if(!document.hidden) stir()},signs=['pointermove','pointerdown','keydown'] as const;
    signs.forEach(sign=>addEventListener(sign,stir,{passive:true}));document.addEventListener('visibilitychange',appear);
    return ()=>{signs.forEach(sign=>removeEventListener(sign,stir));document.removeEventListener('visibilitychange',appear)};
  },[stir]);
  // Only the overlay mark can change on its own, so a page that is hidden or left alone does not ask at all.
  useEffect(()=>{
    let timer=0;
    const idle=()=>performance.now()-awake.current;
    const next=()=>{timer=window.setTimeout(()=>{if(!document.hidden&&idle()<30*minute) void follow();next()},session.seen||idle()>5*minute?minute:view==='setup'?3_000:10_000)};
    next();return ()=>clearTimeout(timer);
  },[session.seen,view,follow]);
  /** Lets the detector tell the overlay in OBS to look now, instead of the overlay asking every second. */
  function nudge(changed=true){
    const id=url.split('/overlay/')[1]?.slice(0,6);
    if(id) document.querySelector('iframe')?.contentWindow?.postMessage({kind:'overlay',id,changed},location.origin);
  }
  function apply(reading:Reading){
    if('place' in reading){
      const {won,place}=reading,next=applyEnding(saved,reading);
      if(valid(next)&&!same(saved,next)) void save(next,won===null?'Rank terbaca':`${place?placed(place):won?'Menang':'Kalah'} terbaca`,{automatic:won!==null,place:place??undefined});
      return;
    }
    const {kind,rank,stars}=reading;
    const next=applyReading(saved,kind,rank,stars),result=kind==='Victory'||kind==='Defeat';
    if(valid(next)&&!same(saved,next)) void save(next,result?`${kind} terbaca`:'Rank terbaca',{automatic:result});
  }
  /** Shows the picture the detector just read. Same page, same PC: nothing is uploaded. */
  function paint(label:string|null){
    const picture=frame(app==='obs'?'frame':'game') as Frame|null,el=screen.current,[w,h]=picture?extent(picture):[0,0];
    if(!el||!picture||!w) return;
    shots.current=keep(shots.current,picture,label);
    const width=Math.min(960,w),height=Math.round(width*h/w);
    if(el.width!==width||el.height!==height){el.width=width;el.height=height}
    el.getContext('2d')?.drawImage(picture,0,0,width,height);
  }
  /** The detector stops, because the other app is read in another way. */
  function switchTo(next:App){remember(next);choose(next);enable(false);setLink('idle');point(false);mark(undefined)}
  function pickArea(box:Box){mark(box);document.querySelector('iframe')?.contentWindow?.postMessage({kind:'area',box},location.origin)}
  async function load(){
    try{
      const res=await fetch('/api/score',{cache:'no-store'});
      if(res.status===401) return location.reload();
      if(!res.ok) throw Error();
      const data=await res.json();setSaved(data);edit(data);
    }catch{notify('Tidak bisa membaca sesi. Muat ulang halaman.')}
  }
  async function save(value:Score,title:string,{automatic=false,session:move,place}:Extra={}){
    const before=saved,base=draft;
    lock(true);
    try{
      const res=await fetch('/api/score',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...value,revision:saved.revision,automatic,session:move,place})});
      if(res.status===409){await load();notify('Skor berubah di tempat lain atau hasil ganda. Data terakhir dimuat.');return}
      if(res.status===429&&!automatic){fail(true);notify('Terlalu banyak perubahan. Tunggu satu menit, lalu ubah lagi.');return}
      if(!res.ok) throw Error();
      const data:Score=await res.json();nudge();setSaved(data);edit(mine=>merge(base,mine,data));fail(false);notify('Tersimpan. Overlay sudah berubah.');
      record(title==='Dibatalkan'?undefined:{title,detail:changes(before,data),before,after:data,fresh:move==='new'});if(title==='Dibatalkan') notify('Dibatalkan.');
      void follow();
    }catch{fail(!automatic);notify(automatic?'Hasil match gagal disimpan. Koreksi skornya di sini.':'Gagal menyimpan. Periksa server.')}finally{lock(false)}
  }
  /** One match of Magic Chess. A 4v4 has no place, only a side that won. */
  function finish(won:boolean,place?:number){
    void save({...saved,wins:saved.wins+Number(won),losses:saved.losses+Number(!won),firsts:saved.firsts+Number(place===1)},place?`${placed(place)} dicatat`:`4v4 ${won?'menang':'kalah'} dicatat`,{place});
  }
  /** Each game has a score and a session of its own. The detector reads one game at a time, so it stops. */
  async function play(game:Game){
    if(game===saved.game) return;
    lock(true);
    try{
      const res=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game,revision:saved.revision})});
      if(res.status===409){await load();await follow();notify('Skor berubah di tempat lain. Data terakhir dimuat.');return}
      if(!res.ok) throw Error();
      const data:Score=await res.json();detect(false);point(false);waiting.current=[];shots.current=[];await follow();nudge();setSaved(data);edit(data);record(undefined);notify(`Overlay sekarang menampilkan ${games[game]}.`);
    }catch{notify('Gagal mengganti game. Coba lagi.')}finally{lock(false)}
  }
  async function correct(id:number,won:boolean|null,place?:number){
    lock(true);
    try{
      const res=await fetch('/api/session',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,won,place,revision:saved.revision})});
      if(res.status===409){await load();await follow();notify('Skor berubah di tempat lain. Data terakhir dimuat.');return}
      if(!res.ok) throw Error();
      const data=await res.json();nudge();setSaved(data);edit(data);record(undefined);await follow();notify(won===null?'Match dihapus.':'Match dikoreksi.');
    }catch{notify('Gagal mengoreksi match. Periksa server.')}finally{lock(false)}
  }
  function ask(what:typeof asking){setAsking(what);box.current?.showModal()}
  function complain(match:Match|null){about({match,shots:shots.current});reportBox.current?.showModal()}
  async function replaceLink(){
    lock(true);
    try{
      const res=await fetch('/api/link',{method:'POST'});
      if(!res.ok) throw Error();
      nudge();setUrl(`${location.origin}/overlay/${(await res.json()).token}`);void follow();notify('Link overlay diganti. Tempel link baru di '+short[app]+'.','link');
    }catch{notify('Gagal mengganti link. Coba lagi.','link')}finally{lock(false)}
  }
  async function deleteAccount(){
    lock(true);
    try{
      const res=await fetch('/api/account',{method:'DELETE'});
      if(!res.ok) throw Error();
      entered(false);await signOut({callbackUrl:'/'});
    }catch{notify('Gagal menghapus akun. Coba lagi.','account');lock(false)}
  }
  function change(patch:Partial<Score>){edit(previous=>({...previous,...patch}));fail(false);notify('')}
  /** Counts from the newest value, so no click is lost however fast they come. */
  function bump(key:Count,by:number){
    edit(previous=>{const next={...previous,[key]:(previous[key]||0)+by};if(key==='wins') next.firsts=Math.min(next.firsts,Math.max(0,next.wins));return next[key]!<0||(valid(previous)&&!valid(next))?previous:next});
    fail(false);notify('');
  }
  const state=auto?link:'off',other=app==='tiktok',where=short[app],[tone,label]=(other&&shared[state])||links[state],tip=(other&&sharedAdvice[state])||advice[state];
  const detect=(on:boolean)=>{setLink('idle');resize(undefined);enable(on)};
  const note=(at:Place)=><p role="status">{message.at===at?message.text:''}</p>;
  // Built on every render, so a match counted while the dialog is open is not overwritten.
  const question={
    link:{title:'Ganti link overlay?',text:'Link lama langsung mati dan harus diganti di '+where+'.',action:'Ganti link',run:()=>void replaceLink()},
    account:{title:'Hapus akun, skor dan link overlay?',text:'Ini tidak bisa dibatalkan.',action:'Hapus akun',danger:true,run:()=>void deleteAccount()},
  }[asking];
  const live=auto&&(link==='running'||link==='still'),shown=valid(draft)?draft:saved,{game}=saved,chess=game==='mcgg',ended=session.matches.at(-1)?.place??null;
  const placement=draft.rank==='Penempatan Mythic',parts=divisionsOf(draft.rank,game),aims=goals(draft.rank),goal=progress(draft);
  const begin=startOf(draft),range=span(draft.goal,game),first=span(draft.start,game),known=counted(draft,game)!==null,number=(value:string)=>value===''?null:Number(value);
  /** Why the goal cannot be used, in the words of the fields. */
  const belongs=(rank:string)=>{const [from,to]=span(rank,game)??[0,starsOf(rank,game)];return to===mostStars?`Bintang ${rank} mulai dari ${from}.`:`Bintang ${rank} antara ${from} dan ${to}.`};
  const wrong=validGoal(draft)?'':!fits(draft.goal,draft.goalStars,game)?belongs(draft.goal):!fits(draft.start,draft.startStars,game)?belongs(draft.start):'Target harus di atas titik mulai.';
  const aim=wrong||(!draft.goal?(draft.rank&&!known?'Isi divisi dan bintang dulu, lalu pilih target.':'Pilih rank tujuan untuk menampilkan bar di overlay.')
    :goal?.reached?'Tercapai. Pilih target baru kapan saja.'
    :goal?`${remaining(goal.left)}, bar terisi ${Math.floor(goal.done*100)}%.${range&&goal.left&&(parts||placement)?' Bintang dari penempatan Mythic belum dihitung.':''}`
    :parts&&!draft.division?'Pilih divisi dulu supaya bar tampil.'
    :draft.stars===null?'Isi bintang dulu supaya bar tampil.':'Bar belum bisa dihitung. Periksa rank dan bintang.');
  const current=last&&!dirty&&!busy&&same(saved,last.after)?last:undefined;
  const status=dirty&&!valid(draft)?(!draft.rank?'Pilih rank dulu.':wrong||(draft.firsts>draft.wins?'Juara 1 tidak bisa lebih banyak dari Win.':'Periksa angka. Bintang harus sesuai dengan rank.'))
    :failed?message.text:dirty||busy?'Menyimpan…':current?`${current.title}. ${current.detail}`:message.at==='score'&&message.text||'Perubahan langsung tampil di overlay.';
  const [head,hint]=!saved.rank?['Mulai dari rank kamu','Pilih rank di bawah. Overlay langsung ikut.']:!session.installed?[`Pasang overlay di ${where}`,`Overlay kamu belum pernah tampil di ${where}. Cukup dipasang sekali.`]:link==='running'&&auto&&!session.seen?['Overlay belum terlihat','Game sudah terbaca, tapi overlay tidak tampil di '+where+'.']:tip;
  const ranked=!!saved.rank&&saved.stars!==null&&(!divisionsOf(saved.rank,game)||!!saved.division)||saved.rank==='Penempatan Mythic';
  const ready=Number(ranked)+Number(session.seen)+Number(live&&link==='running');
  /** What the headline asks for, as a button. While connecting, the detector has buttons of its own. */
  const step=!saved.rank?{name:'Pilih rank',run:()=>{const list=document.getElementById('rank') as HTMLSelectElement;list.focus();try{list.showPicker()}catch{/* Focus is enough. */}}}
    :!session.installed||(link==='running'&&auto&&!session.seen)?{name:session.installed?'Cek overlay':'Pasang overlay',run:()=>go('setup')}
    :!auto?{name:'Nyalakan deteksi',run:()=>{detect(true);requestAnimationFrame(()=>document.querySelector('.ready')?.scrollIntoView({block:'nearest'}))}}:undefined;
  const tick=(ok:boolean)=><svg className="mark" data-ok={ok||undefined} viewBox="0 0 20 20" role="img" aria-label={ok?'Siap':'Belum'}><circle cx="10" cy="10" r="9"/><path pathLength="1" d="m6 10.4 2.7 2.7L14 7.6"/></svg>;
  const star=<svg viewBox="0 0 22 22" aria-hidden="true"><path d="m11 .5 3.2 6.7 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3L.5 8.2l7.3-1Z"/></svg>;
  /** One value of the overlay: a number you can type in, with a step on each side. */
  const counts=look.texts.flatMap((text,i)=>{const found=tally(text);return found?[{i,...found}]:[]});
  const counter=(key:Count,off=false)=>{
    const value=draft[key],name=names[key],up={...draft,[key]:(value||0)+1};
    return <div className="cell" data-key={key}><label htmlFor={key}>{name}</label><div className="step">
      <button type="button" aria-label={`Kurangi ${name}`} disabled={off||!((value??0)>0)} onClick={()=>bump(key,-1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg></button>
      <input id={key} type="number" min="0" max={key==='stars'?9999:999} placeholder="—" disabled={off} value={value===null||Number.isNaN(value)?'':value}
        onChange={e=>change({[key]:e.target.value===''&&key==='stars'?null:e.target.valueAsNumber})}/>
      <button type="button" aria-label={`Tambah ${name}`} disabled={off||(!!draft.rank&&!valid(up)&&valid(draft))} onClick={()=>bump(key,1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg></button></div></div>;
  };
  return <main className="app">
    <Bar view={view} onView={go} ready={ready} tone={tone} label={label} email={email} faults={faults} onLeave={()=>{entered(false);void signOut({callbackUrl:'/'})}}/>
    {/* Hidden with CSS, never unmounted: the detector lives here and must keep reading. */}
    <div className="view live" data-off={view!=='live'||undefined} inert={view!=='live'}>
      <header className="lead"><div><h1 data-bad={tone==='bad'||undefined}>{head}</h1><p>{hint}</p></div>
        <div className="actions"><Segment label="Game" list={games} now={game} off={!settled} onPick={next=>void play(next)}/><button type="button" className={step?'quiet':undefined} onClick={()=>learn(true)}>Panduan</button>{step&&<button type="button" className="primary" onClick={step.run}>{step.name}</button>}</div></header>
      <section className="show" aria-label="Overlay">
        <div className="monitor" data-live={live||undefined} data-still={dirty||undefined}>
          <canvas ref={screen} width={960} height={540} aria-hidden="true"/>{!live&&shown.rank&&<Glyphs rank={shown.rank}/>}
          <div className="stage frame" data-place={live?look.place:'center'}><Board score={shown} look={look} streak={winStreak(session)} place={ended}/></div>
        </div>
        <div className="keys">
          {chess&&<div className="finish"><div role="group" aria-label="Posisi akhir match"><span>Posisi akhir</span>{[1,2,3,4,5,6,7,8].map(n=><button key={n} type="button" data-won={wonAt(n)||undefined} aria-label={placed(n)} disabled={!settled||!saved.rank} onClick={()=>finish(wonAt(n),n)}>{n}</button>)}</div>
            <div role="group" aria-label="Hasil 4v4"><span>4v4</span><button type="button" data-won disabled={!settled||!saved.rank} onClick={()=>finish(true)}>Menang</button><button type="button" disabled={!settled||!saved.rank} onClick={()=>finish(false)}>Kalah</button></div></div>}
          <div className="counters" data-four={chess||undefined}>{counter('wins')}{counter('losses')}{chess&&counter('firsts')}{counter('stars',!draft.rank||placement)}</div>
          <div className="standing">
            <div className="cell"><label htmlFor="rank">Rank</label><div className="pick">{draft.rank&&<Emblem rank={draft.rank}/>}
              <select id="rank" value={draft.rank} onChange={e=>{const rank=e.target.value;change({rank,stars:null,division:null,...(draft.goal&&below(rank,draft.start)&&{start:tierOf(rank),startDivision:null,startStars:null})})}}>{!draft.rank&&<option value="">Pilih rank</option>}{ranksOf(game).map(r=><option key={r} value={r} style={{'--i':emblem(r)} as React.CSSProperties}>{r}</option>)}</select>
              {parts>0&&<select aria-label="Divisi" value={draft.division??''} onChange={e=>change({division:Number(e.target.value)||null})}><option value="">—</option>{roman.slice(1,parts+1).reverse().map((r,i)=><option key={r} value={parts-i}>{r}</option>)}</select>}</div></div>
            <div className="cell"><label htmlFor="goal">Target</label><div className="pick">
              <select id="goal" value={draft.goal} disabled={!draft.goal&&!known} onChange={e=>change(aimAt(draft,e.target.value))}><option value="">Tanpa target</option>{(draft.goal&&!aims.includes(draft.goal)?[draft.goal,...aims]:aims).map(r=><option key={r} value={r} style={{'--i':emblem(r)} as React.CSSProperties}>{r}</option>)}</select>
              {range&&<label className="amount">{star}<input type="number" aria-label="Bintang target" min={range[0]} max={range[1]} placeholder={`${range[0]}`} value={draft.goalStars??''} onChange={e=>change({goalStars:number(e.target.value)})}/></label>}</div></div>
            {draft.goal&&<div className="cell"><label htmlFor="start">Mulai</label><div className="pick">
              <select id="start" value={draft.start} onChange={e=>change({start:e.target.value,startDivision:null,startStars:null})}>{tiers.filter(r=>r===draft.start||r===draft.goal&&range?.[1]===mostStars||below(r,draft.goal)).map(r=><option key={r} value={r} style={{'--i':emblem(r)} as React.CSSProperties}>{r}</option>)}</select>
              {!!begin.division&&<select aria-label="Divisi awal" value={begin.division} onChange={e=>change({startDivision:Number(e.target.value)})}>{roman.slice(1,divisionsOf(draft.start,game)+1).map((r,i)=><option key={r} value={i+1}>{r}</option>).reverse()}</select>}
              <label className="amount">{star}<input type="number" aria-label="Bintang awal" min={first?.[0]??0} max={first?.[1]??starsOf(draft.start,game)} placeholder={`${first?.[0]??0}`} value={draft.startStars??''} onChange={e=>change({startStars:number(e.target.value)})}/></label></div></div>}
            <p data-bad={!!wrong||undefined}>{aim}</p></div>
        </div>
        {counts.length>0&&<div className="counts" role="group" aria-label="Teks di overlay">{counts.map(({i,label,count})=><div key={i} className="count"><span>{label.trim()||'Angka'}</span>
          {([[-1,'Kurangi','M3 8h10'],[1,'Tambah','M3 8h10M8 3v10']] as const).map(([by,verb,d])=>{const next=`${label}${count+by}`,button=<button key={by} type="button" aria-label={`${verb} ${label.trim()||'angka'}`} disabled={Math.abs(count+by)>9999||next.length>longestText} onClick={()=>restyle({...look,texts:look.texts.with(i,next)})}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={d}/></svg></button>;return by<0?[button,<output key="n">{count}</output>]:button})}</div>)}</div>}
        <div className="tail"><p role="status" data-bad={failed||(dirty&&!valid(draft))||undefined}>{status}</p>
          {failed?<button type="button" className="quiet" onClick={()=>fail(false)}>Coba lagi</button>
            :current&&<button type="button" className="quiet" onClick={()=>void save(current.before,'Dibatalkan',{session:current.fresh?'back':undefined})}>Batalkan</button>}</div>
      </section>
      <aside>
        <section className="ready" aria-labelledby="ready"><header><h2 id="ready">Kesiapan live</h2><span>{ready} dari 3</span></header>
          {/* With everything ready, only the switch is still of use. */}
          <ul>
            <li data-shut={ready===3||undefined}><div>{tick(ranked)}<div><strong>Rank</strong><p>{ranked?`${rankTitle(saved)}${saved.stars===null?'':`, ${saved.stars} bintang`}`:saved.rank?'Lengkapi divisi dan bintang':'Belum dipilih'}</p></div></div></li>
            <li data-shut={ready===3||undefined}><div>{tick(session.seen)}<div><strong>Overlay di {where}</strong><p>{session.seen?`Tampil di ${where} sekarang`:`Belum terlihat dari ${where}`}</p></div>{!session.seen&&<button type="button" className="quiet" onClick={()=>go('setup')}>Pasang</button>}</div></li>
            <li><div>{tick(live&&link==='running')}<div><label htmlFor="detect"><strong>Deteksi game</strong></label><p id="detector-help">{auto?label:`Win, Lose, ${chess?'posisi, ':''}rank dan bintang terisi sendiri. Masih beta.`}</p></div>
              <input id="detect" type="checkbox" role="switch" aria-describedby="detector-help" checked={auto} onChange={e=>detect(e.target.checked)}/>
              {auto&&<iframe key={app+game} title="Detektor game" src={'/detector?'+[chess&&'game=mcgg',other&&'jendela'].filter(Boolean).join('&')} data-ready={height!==undefined||undefined} style={{height:height??220}} onLoad={e=>{const page=e.currentTarget.contentWindow;if(page) listen(page)}}/>}
              {auto&&other&&['aim','running','still'].includes(link)&&<button type="button" className="quiet wrong" onClick={()=>point(true)}>{link==='aim'?'Tandai layar game':'Ubah area game'}</button>}
              {auto&&['running','still','missing','lost'].includes(link)&&<button type="button" className="quiet wrong" onClick={()=>complain(null)}>Ada yang salah terbaca?</button>}</div></li>
          </ul>{chess&&auto&&<p className="aside">Yang dibaca adalah layar rank setelah match. Kalau kamu melewatinya terlalu cepat, klik posisi akhir di bawah overlay.</p>}</section>
        <Today score={saved} session={session} busy={!settled} onCorrect={(id,won,place)=>void correct(id,won,place)} onReport={complain} onFresh={()=>void save({...saved,wins:0,losses:0,firsts:0},'Sesi baru dimulai',{session:'new'})}/>
      </aside>
    </div>
    <div className="view tune" data-off={view!=='look'||undefined} inert={view!=='look'}><Looks look={look} onChange={restyle} onSaved={nudge} onFail={()=>notify('Tampilan gagal tersimpan. Coba ubah sekali lagi.')} score={shown} run={winStreak(session)} place={ended} ai={ai} url={url} app={app}/></div>
    <div className="view setup" data-off={view!=='setup'||undefined} inert={view!=='setup'}><Setup app={app} onApp={next=>{if(app!==next) switchTo(next)}} url={url} look={look} score={shown} streak={winStreak(session)} place={ended} seen={session.seen} installed={session.installed} email={email} busy={busy} mark={tick(session.seen)} note={note} onAsk={ask} onLearn={()=>learn(true)} onLive={()=>go('live')}/></div>
    {aiming&&<Aim known={area} source={()=>frame('whole') as HTMLCanvasElement|null} onPick={pickArea} onClose={()=>point(false)}/>}
    {learning&&<Tutor app={app} view={view} onView={onward} onClose={()=>learn(false)}/>}
    <Confirm box={box} question={question} busy={busy}/>
    <Tell box={reportBox} match={report.match} shots={report.shots} detector={detector.current} local={email===null}/>
  </main>;
}
