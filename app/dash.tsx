import type {CSSProperties,Ref} from 'react';
import {Rungs} from './bar';
import {Board,Brand} from './board';
import {Changed} from './changed';
import {Emblem,Star} from './emblem';
import {Glyphs} from './glyphs';
import {standard} from './look';
import type {Score} from './score';
const pop={transform:'scale(1.12)'};
/** The dashboard of a stream that is live, as a picture: the real overlay and emblem in a smaller drawing of the page around them. Nothing in it can be pressed.
 * `run` is the session so far, W for a win and L for a loss, of which `old` were played before the picture began. `heard` is the last result that was read, if any. */
export function Dash({score:s,run,old,heard,status,screen}:{score:Score;run:string;old:number;heard?:{match:number;won:boolean};status:string;screen:Ref<HTMLDivElement>}){
  const streak=run.length-run.lastIndexOf(run.endsWith('W')?'L':'W')-1,gain=s.wins-s.losses;
  const row=(name:string,text:string,more?:React.ReactNode)=><span className="d-row"><svg className="mark" data-ok viewBox="0 0 20 20"><circle cx="10" cy="10" r="9"/><path d="m6 10.4 2.7 2.7L14 7.6"/></svg><span><b>{name}</b>{text}</span>{more}</span>;
  return <div className="dash" role="img" aria-label="Contoh dashboard saat live: rank, bintang, Win, dan Lose berubah sendiri tiap match selesai">
    <div className="d-bar"><span className="brand"><Brand plain/></span><span className="d-tabs"><b>Siaran</b><span>Tampilan</span><span>Pengaturan</span></span><span className="d-side"><Rungs lit={3}/>Siap live<i>A</i></span></div>
    <div className="d-lead"><b>Siap live</b>Biarkan tab ini terbuka. Skor berjalan sendiri.</div>
    <div className="d-view">
      <div>
        <div className="d-screen" ref={screen}><Glyphs rank={s.rank}/><span className="stage frame" data-place="center"><Board score={s} look={standard}/></span>{heard&&<i key={heard.match} data-won={heard.won||undefined}/>}</div>
        <div className="d-counts">{([['Win',s.wins],['Lose',s.losses],['Bintang',s.stars!]] as const).map(([name,n])=><span key={name}>{name}<span>
          <svg viewBox="0 0 16 16"><path d="M3 8h10"/></svg><Changed value={n} from={pop}><b>{n}</b></Changed><svg viewBox="0 0 16 16"><path d="M3 8h10M8 3v10"/></svg></span></span>)}</div>
        <div className="d-rank"><span>Rank<b><Emblem rank={s.rank}/>{s.rank}</b></span><span>Target<b>{s.goal}</b><b data-stars><Star/>25</b></span></div>
        <div className="d-tail">{status}</div>
      </div>
      <div className="d-aside">
        <div><span className="d-head"><b>Kesiapan live</b>3 dari 3</span>
          {row('Rank',`${s.rank}, ${s.stars} bintang`)}{row('Overlay di OBS','Tampil di OBS sekarang')}{row('Deteksi game','OBS terhubung',<i className="d-flip"/>)}</div>
        <div><span className="d-head"><b>Sesi ini</b>sejak 19.05</span>
          <span className="d-sum"><span><b>{Math.round(s.wins/run.length*100)}<small>%</small></b>winrate dari {run.length} match</span><span>Beruntun<b>{streak} {run.endsWith('W')?'menang':'kalah'}</b></span><span>Bintang<b>{gain>0?'+':''}{gain}</b></span></span>
          <Stairs run={run} old={old}/></div>
      </div>
    </div>
  </div>;
}
/** The session as the stairs of the logo: a step up for a win, one down for a loss. Only a step that comes in later is drawn, the rest is there. */
function Stairs({run,old}:{run:string;old:number}){
  let level=0;
  return <span className="d-stairs">{[...run].map((result,i)=><i key={i} data-won={result==='W'||undefined} data-new={i>=old||undefined} style={{'--y':level+=result==='W'?1:-1} as CSSProperties}/>)}</span>;
}
