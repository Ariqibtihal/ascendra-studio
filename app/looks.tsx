"use client";
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Ask} from './ask';
import {CopyLink} from './copy';
import {Drag} from './drag';
import {short,type App} from './apps';
import {Board,Words} from './board';
import {automatic,chess,corners,faint,fonts,inks,longestText,mostTexts,parts,places,shows,standard,surface,templates,themes,wears,type Look,type Part} from './look';
import {Emblem,Star} from './emblem';
import {divisionsOf,noGoal,span,tiers,tierOf,valid,type Score} from './score';
import {Segment} from './segment';
const about={panel:'Lengkap, untuk pojok layar',strip:'Pendek, untuk tepi atas atau bawah',mini:'Paling kecil, target jadi cincin',plain:'Tanpa latar, menyatu dengan game',score:'Win dan Lose, angka besar'};
const accents={'#60a5fa':'Biru','#22d3ee':'Toska','#4ade80':'Hijau','#fbbf24':'Kuning','#fb7185':'Merah muda','#a78bfa':'Ungu'};
const panels={'#0b0d12':'Hitam','#10203f':'Biru tua','#2a2a2f':'Abu gelap','#ffffff':'Putih'};
const paints={accent:accents,panel:panels,ink:{'#ffffff':'Putih','#fde68a':'Krem','#fbbf24':'Emas','#14161b':'Hitam'},win:{'#60a5fa':'Biru','#22d3ee':'Toska','#fbbf24':'Emas','#ffffff':'Putih'},lose:{'#fb923c':'Oranye','#f472b6':'Merah muda','#a78bfa':'Ungu','#a6a6ab':'Abu'}} satisfies Record<string,Record<string,string>>;
/** What can be coloured, in the order it stands on the overlay. */
const roles={ink:'Teks',win:'Win',lose:'Lose',accent:'Bar',panel:'Latar'} as const;
type Role=keyof typeof roles;
/** What the overlay is tried on. */
const scenes={map:'Game',dark:'Gelap',light:'Terang'} as const;
const groups={colour:'Warna',words:'Teks',content:'Isi',shape:'Bentuk'} as const;
const same=(a:Look,b:Look)=>JSON.stringify(a)===JSON.stringify(b);
const cross=<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg>;
/** A template at the size that fills its picture, however short it is. */
function Fit({children}:{children:React.ReactNode}){
  const box=useRef<HTMLSpanElement>(null);
  useLayoutEffect(()=>{
    const el=box.current!;
    const measure=()=>{
      const board=el.firstElementChild as HTMLElement|null;if(!board||!el.clientWidth) return;
      board.style.setProperty('--unit','10px');
      // Small templates grow less, so they still look like the small ones.
      board.style.setProperty('--unit',`${Math.min(el.clientWidth*.84/board.offsetWidth,el.clientHeight*.72/board.offsetHeight,el.clientWidth/170)*10}px`);
    };
    measure();const sizes=new ResizeObserver(measure);sizes.observe(el);void document.fonts.ready.then(measure);return ()=>sizes.disconnect();
  });
  return <span ref={box} className="stage frame" data-place="center" data-still>{children}</span>;
}
/** Shown while the streamer has not chosen a rank yet. */
const sample:Score={game:'mlbb',firsts:0,rank:'Legend',division:3,stars:4,wins:5,losses:2,...noGoal,goal:'Mythic',start:'Legend',revision:0};
export function Looks({look,onChange,onSaved,onFail,score,run,place,ai,url,app}:{app:App;place:number|null;url:string;ai:boolean;look:Look;onChange:(look:Look)=>void;onSaved:()=>void;onFail:()=>void;score:Score;run:number}){
  const [saved,setSaved]=useState(look),[busy,lock]=useState(false),[failed,fail]=useState(false),[group,open]=useState<keyof typeof groups>('colour'),[role,colour]=useState<Role>('ink'),[scene,stand]=useState<keyof typeof scenes>('map');
  const real=score.rank?score:score.game==='mcgg'?{...sample,game:score.game,division:7,firsts:2}:sample,wins=score.rank?run:3,ended=score.rank?place:2,[trial,play]=useState<Score&{run:number;place:number|null}>(),ends=useRef<number>(undefined);
  /** Shows how the overlay moves. Nothing is saved and viewers do not see it. */
  function rehearse(kind:'win'|'lose'|'rank'){
    const base=trial??{...real,run:wins,place:ended},next=tiers[tiers.indexOf(tierOf(base.rank))+1],mc=base.game==='mcgg',stars=(base.stars??0)+(mc?kind==='win'?4:-2:kind==='win'?1:-1);
    const moved=kind==='rank'?{...base,rank:next??base.rank,division:divisionsOf(next??base.rank,base.game)||null,stars:span(next??'',base.game)?.[0]||1}
      :{...base,wins:base.wins+Number(kind==='win'),losses:base.losses+Number(kind==='lose'),run:kind==='win'?base.run+1:0,...(mc&&{place:kind==='win'?1:6,firsts:base.firsts+Number(kind==='win')}),...(valid({...base,stars})&&{stars})};
    play(moved);clearTimeout(ends.current);ends.current=window.setTimeout(()=>play(undefined),4000);
  }
  useEffect(()=>()=>clearTimeout(ends.current),[]);
  const plain=look.template==='plain',only=look.template==='score',on=shows(look),count=Object.keys(parts).filter(id=>look[id as Part]&&!chess.includes(id as Part)).length,dirty=!same(look,saved);
  // Any new change, also one made on another page, tries again.
  useEffect(()=>fail(false),[look]);
  useEffect(()=>{
    if(busy||failed||!dirty) return;
    // Dragging a colour or the slider sends one request, not dozens. Typing waits longer, so viewers do not see half a word.
    const timer=setTimeout(async()=>{
      lock(true);
      try{
        const res=await fetch('/api/look',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(look)});
        if(res.status===401) return location.reload();
        if(!res.ok) throw Error();
        setSaved(look);onSaved();
      }catch{fail(true);onFail()}finally{lock(false)}
    },document.activeElement?.matches('.texts input')?1200:400);
    return ()=>clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[look,dirty,busy,failed]);
  const change=(patch:Partial<Look>)=>{fail(false);onChange({...look,...patch})};
  const auto=automatic(look),hard=faint(look);
  const automated=(key:Role):key is keyof typeof auto=>Object.hasOwn(auto,key),shade=(key:Role)=>look[key]||(automated(key)?auto[key]:'');
  const unused:Partial<Record<Role,string>>={...(!on.tally&&!on.streak&&{win:'Win sedang disembunyikan. Nyalakan di Isi.'}),...(!on.tally&&{lose:'Lose sedang disembunyikan. Nyalakan di Isi.'}),
    ...(!on.goal&&{accent:only?'Template Skor tidak memakai bar.':'Target sedang disembunyikan. Nyalakan di Isi.'}),...(plain&&{panel:'Template Polos tidak memakai latar.'})};
  const list:Record<string,string>=paints[role],own=!!look[role]&&!Object.hasOwn(list,look[role]);
  return <><header className="lead"><div><h1>Tampilan</h1><p>Pilihan langsung tampil di {short[app]}. Ganti template tidak perlu pasang ulang.</p></div>
      <div className="actions"><p role="status" data-bad={failed||undefined}>{failed?'Gagal menyimpan. Periksa server.':dirty||busy?'Menyimpan…':'Tersimpan'}</p>
        {failed?<button type="button" onClick={()=>fail(false)}>Coba lagi</button>
          :<button type="button" disabled={same(look,{...standard,template:look.template,texts:look.texts})} onClick={()=>change({...standard,template:look.template,texts:look.texts})}>Kembalikan bawaan</button>}</div></header>
    <section className="looks" aria-label="Template">
      <div className="monitor" data-scene={scene} data-still={!trial||undefined}><div className="stage frame" data-place="center"><Board score={trial??real} look={look} streak={trial?.run??wins} place={trial?trial.place:ended}/></div>
        <div className="trial"><div role="group" aria-label="Coba animasi"><span>{trial?'Hanya contoh':'Coba'}</span><button type="button" onClick={()=>rehearse('win')}>Menang</button><button type="button" onClick={()=>rehearse('lose')}>Kalah</button><button type="button" disabled={!(on.badge||on.name||on.stars)||tierOf((trial??real).rank)===tiers.at(-1)} onClick={()=>rehearse('rank')}>Naik rank</button></div>
          <Segment label="Latar uji" list={scenes} now={scene} onPick={stand}/></div></div>
      <div className="shelf" role="radiogroup" aria-label="Template">{(Object.keys(templates) as Look['template'][]).map(id=><label key={id} className="look">
        <input className="sr" type="radio" name="template" checked={look.template===id} onChange={()=>change({template:id})}/>
        <Fit><Board score={real} look={{...look,template:id}} streak={wins} place={ended}/></Fit>
        <strong>{templates[id]}</strong><small>{about[id]}</small></label>)}</div></section>
    <section className="knobs" aria-label="Sesuaikan">
      {ai&&<Ask look={look} score={real} run={wins} place={ended} onPick={next=>{fail(false);onChange({...next,texts:look.texts})}}/>}
      <Segment label="Kelompok pengaturan" list={groups} now={group} onPick={open}/>
      <div className="group">
      {group==='colour'&&<><fieldset><legend>Tema<span>{Object.keys(themes).find(name=>wears(look,themes[name]))??'Warna sendiri'}</span></legend><div className="themes">{Object.entries(themes).map(([name,theme])=>{const {ink,win,lose}=automatic({...standard,...theme});return <label key={name}><input className="sr" type="radio" name="theme" checked={wears(look,theme)} onChange={()=>change(theme)}/>
          <span aria-hidden="true" data-font={look.font} data-light={surface({...standard,...theme}).light||undefined} style={{background:theme.panel,color:theme.ink||ink,'--tint':theme.accent} as React.CSSProperties}><Emblem rank={real.rank}/><b><Star/>{real.stars??'—'}</b>
            <small><i style={{color:theme.win||win}}>Win</i><i style={{color:theme.lose||lose}}>Lose</i></small><em/></span>{name}</label>})}</div></fieldset>
        <fieldset><legend>Ubah satu bagian</legend><div className="roles">{(Object.keys(roles) as Role[]).map(id=><label key={id} data-off={!!unused[id]||undefined}><input className="sr" type="radio" name="role" checked={role===id} onChange={()=>colour(id)}/><i aria-hidden="true" style={{background:shade(id)}}/>{roles[id]}</label>)}</div></fieldset>
        {unused[role]?<p>{unused[role]}</p>:<fieldset className="palette"><legend>{roles[role]}<span>{!look[role]?'Otomatis':list[look[role]]??look[role].toUpperCase()}</span></legend><div className="swatches" key={role}>
          {automated(role)&&<label title={role==='ink'?'Otomatis, mengikuti latar':'Otomatis, sama dengan teks'} className="auto" style={{'--c':auto[role]} as React.CSSProperties}><input className="sr" type="radio" name="colour" checked={!look[role]} onChange={()=>change({[role]:''})}/><span className="sr">Otomatis</span></label>}
          {Object.entries(list).map(([hex,name])=><label key={hex} title={name} style={{'--c':hex} as React.CSSProperties}><input className="sr" type="radio" name="colour" checked={look[role]===hex} onChange={()=>change({[role]:hex})}/><span className="sr">{name}</span></label>)}
          <label className="own" title="Pilih sendiri" data-on={own||undefined} style={{'--c':shade(role)} as React.CSSProperties}><input type="color" aria-label={`${roles[role]}, pilih sendiri`} value={shade(role)} onChange={e=>change({[role]:e.target.value})}/></label></div>
          {role==='panel'&&<label className="slide">Kepekatan<output>{look.opacity}%</output><input type="range" min="0" max="100" step="2" value={look.opacity} style={{'--done':`${look.opacity}%`} as React.CSSProperties} onChange={e=>change({opacity:e.target.valueAsNumber})}/></label>}</fieldset>}
        {hard.length>0&&<p role="status">Warna {hard.map(key=>inks[key]).join(' dan ')} sulit dibaca di latar ini.</p>}</>}
      {group==='words'&&<><fieldset><legend>Teks kamu</legend><div className="texts">
          {look.texts.map((text,i)=><div key={i}><input aria-label={`Teks ${i+1}`} value={text} maxLength={longestText} placeholder="VVIP 17" onChange={e=>change({texts:look.texts.with(i,e.target.value)})}/><button type="button" aria-label={`Hapus teks ${i+1}`} onClick={()=>change({texts:look.texts.toSpliced(i,1)})}>{cross}</button></div>)}
          {look.texts.length<mostTexts&&<button type="button" onClick={()=>change({texts:[...look.texts,'']})}>Tambah teks</button>}</div></fieldset>
        {look.texts.some(text=>text.trim())&&<div><span className="stage frame words" data-place="center" data-still><Words look={look}/></span>
          {app==='obs'?<div className="carry"><p>Teks ini terpisah dari overlay rank. Seret ke OBS, lalu taruh di mana saja.</p><Drag url={`${url}/teks`} name="Ascendra-Teks" height={100} label="Teks"/></div>
            :<div className="paste"><p>Teks ini terpisah dari overlay rank. Tambah sumber <b>Link</b> baru di LIVE Studio, lebar 400 dan tinggi 100.</p><CopyLink id="words-url" label="URL teks" url={`${url}/teks`}/></div>}</div>}
        <p>Teks yang diakhiri angka, seperti VVIP 17, bisa ditambah dan dikurangi dari Siaran.</p>
        <fieldset><legend>Font</legend><div className="faces">{(Object.keys(fonts) as Look['font'][]).map(id=><label key={id} data-font={id}><input className="sr" type="radio" name="font" checked={look.font===id} onChange={()=>change({font:id})}/><b>WIN 25</b>{fonts[id]}</label>)}</div></fieldset></>}
      {group==='content'&&<><fieldset><legend className="sr">Isi overlay</legend><div className="parts">{(Object.keys(parts) as Part[]).filter(id=>chess.includes(id)?real.game==='mcgg':!only||id==='rate'||id==='streak').map(id=><label key={id} className="toggle">{parts[id]}
          <input type="checkbox" role="switch" checked={on[id]} disabled={look[id]&&count===1&&!chess.includes(id)} onChange={e=>change({[id]:e.target.checked})}/></label>)}</div></fieldset>
        {!only&&look.goal&&!score.goal&&<p>Target baru muncul setelah kamu memilihnya di Siaran.</p>}
        {look.streak&&wins<2&&<p>Win streak muncul mulai 2 kemenangan beruntun.</p>}</>}
      {group==='shape'&&<><fieldset disabled={plain}><legend>Sudut</legend><div className="corners">{corners.map((name,i)=><label key={name}><input className="sr" type="radio" name="corner" checked={look.corner===i} onChange={()=>change({corner:i})}/><i aria-hidden="true" style={{borderTopLeftRadius:[0,12,28][i]}}/>{name}</label>)}</div></fieldset>
        {plain&&<p>Template Polos tidak memakai latar, jadi tidak ada sudutnya.</p>}
        <fieldset><legend>Menempel di<span>{places[look.place]}</span></legend><div className="places">{(Object.keys(places) as Look['place'][]).map(id=><label key={id} data-at={id} title={places[id]}><input className="sr" type="radio" name="place" checked={look.place===id} onChange={()=>change({place:id})}/><span className="sr">{places[id]}</span></label>)}</div></fieldset>
        <p>Pojok yang dipilih tidak bergeser saat overlay jadi lebih lebar atau lebih pendek.</p></>}
      </div>
    </section></>;
}
