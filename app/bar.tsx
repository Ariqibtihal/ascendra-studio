import {Brand} from './board';
import {Segment} from './segment';
export type View='live'|'look'|'setup';
export const views:Readonly<Record<View,string>>={live:'Siaran',look:'Tampilan',setup:'Pengaturan'};
/** The stairs of the logo as a gauge: a step lights up for each of the three things a stream needs. */
export function Rungs({lit}:{lit:number}){return <svg className="rungs" viewBox="0 0 22 18" aria-hidden="true">{['M1.5 16h5','M8.5 9h5','M15.5 2h5'].map((d,i)=><path key={d} d={d} data-lit={i<lit||undefined}/>)}</svg>}
/** The top of every page. `faults` is only there for the owner of the site. On the right is whether the stream is ready, because that matters on all of them. */
export function Bar({view,onView,ready,tone,label,email,faults,onLeave}:{view:View;onView:(view:View)=>void;ready:number;tone:string;label:string;email:string|null;faults:number|null;onLeave:()=>void}){
  const text=tone==='bad'||tone==='wait'?label:ready===3?'Siap live':`${ready} dari 3 siap`;
  return <header className="bar"><span className="brand"><Brand/></span>
    <Segment nav label="Dashboard" list={views} now={view} onPick={onView}/>
    <div className="side"><button type="button" className="state" data-tone={tone||undefined} onClick={()=>onView('live')}><Rungs lit={ready}/><span>{text}</span></button><span className="sr" role="status">{text}</span>
      {email!==null&&<><button type="button" className="face" data-new={!!faults||undefined} popoverTarget="me" aria-label={faults?`Akun, ${faults} gangguan baru`:'Akun'}>{email[0].toUpperCase()}</button>
        <div id="me" popover="auto"><p>{email}</p>{faults!==null&&<a href="/pemantau">Pemantau{faults>0&&<span>{faults} baru</span>}</a>}<button type="button" className="quiet" onClick={onLeave}>Keluar</button></div></>}</div></header>;
}
