import {Changed} from './changed';
import {Emblem} from './emblem';
import {outline,shows,surface,tally,type Look} from './look';
import {emblem,progress,roman,title,type Score} from './score';
const pop={transform:'scale(1.12)'},rise={transform:'translateY(4px)',opacity:.4};
/** Two steps up on a blue tile. */
/** The logo. It says beta in every header. A footer, or a drawing of the app, shows it plain. */
export function Brand({plain}:{plain?:boolean}){return <><svg aria-hidden="true" viewBox="0 0 48 48"><rect width="48" height="48" rx="13"/><path d="M13 24 24 13l11 11"/><path d="M13 36l11-11 11 11" opacity=".55"/></svg><span>Ascendra Studio{!plain&&<> <small>Beta</small></>}</span></>}
export const remaining=(left:number)=>left?`${left} bintang lagi`:'Tinggal naik rank';
/** Colours and corners shared by both overlays. What the streamer chose wins over what follows the background. */
const paint=(look:Look)=>{const {background,bare}=surface(look);return {...(look.ink&&{color:look.ink}),...(look.win&&{'--win':look.win}),...(look.lose&&{'--lose':look.lose}),...(bare&&{'--halo':outline(look)}),'--panel':background,'--corner':['0','.875em','1.75em'][look.corner]}};
/** The streamer's own texts. A Browser Source of its own, 400 x 100, so it can sit anywhere and never changes the rank overlay. */
export function Words({look}:{look:Look}){
  const texts=look.texts.map(text=>text.trim()).filter(Boolean),{bare,light}=surface(look);
  return texts.length?<div className="board" data-template="words" data-font={look.font} data-bare={bare||undefined} data-light={light||undefined} style={{...paint(look),...(look.template==='plain'&&{'--panel':'none'})} as React.CSSProperties} role="img" aria-label={texts.join(' · ')}>
    {texts.map((text,i)=><Changed key={i} value={tally(text)?.count??''} from={pop}><span data-long={[...text].length>14||undefined}>{text}</span></Changed>)}</div>:null;
}
export const short=(tier:string)=>tier.replace('Mythical ','');
/** One number the way the streamer reads it. */
export const placed=(place:number)=>place===1?'Juara 1':`Posisi ${place}`;
/** The overlay. Every template has the same parts; style.css arranges them. Sizes are in em, so it scales as one.
 * `streak` is wins in a row, shown from two. Without matches there is no win rate.
 * `place` is where the last match of Magic Chess ended. */
export function Board({score:s,look,streak=0,place}:{score:Score;look:Look;streak?:number;place?:number|null}){
  const {template}=look,mini=template==='mini',{bare,light}=surface(look),on=shows(look),who=on.name||on.stars;
  const placement=s.rank==='Penempatan Mythic',goal=on.goal?progress(s):null,rank=title(s);
  const name=placement?'Mythic':rank||'Belum diatur',stars=placement?'Penempatan':`${s.stars??'—'}`;
  // Together with its stars the full name of a goal is too long.
  const aim=s.goalStars===null?s.goal:`${short(s.goal)} ${s.goalStars}`;
  const togo=goal&&(goal.reached?'Tercapai':remaining(goal.left));
  // Mini has no room for the rank name: the emblem shows it, so only the division is written next to one.
  const label=mini&&on.badge?(s.division?roman[s.division]:''):mini||template==='strip'?short(name):name;
  const played=s.wins+s.losses,rate=on.rate&&played?`${template==='panel'&&s.game==='mlbb'?'Winrate':'WR'} ${Math.round(s.wins/played*100)}%`:'',run=on.streak&&streak>1?`${streak}x ${template==='panel'&&s.game==='mlbb'?'win streak':'streak'}`:'';
  const firsts=on.first&&s.game==='mcgg'&&s.firsts?`${s.firsts}x juara 1`:'',ended=on.last&&s.game==='mcgg'&&place?`Terakhir #${place}`:'',form=!!(rate||run||firsts||ended);
  if(!on.badge&&!who&&!on.tally&&!goal&&!form) return null;
  const style={...paint(look),'--tint':look.accent,'--left':goal?(goal.done-1)*100+'%':undefined,'--ring':goal?100-goal.done*100:undefined,'--cols':[on.badge&&'auto',who&&'1fr',on.tally&&'auto'].filter(Boolean).join(' ')||'auto'} as React.CSSProperties;
  return <div className="board" data-template={template} data-font={look.font} data-bare={bare||undefined} data-light={light||undefined} data-reached={goal?.reached||undefined} data-trim={!(on.badge&&on.name)||undefined} data-plainface={!on.badge||undefined} data-form={form||undefined} style={style}
    role="img" aria-label={[on.name&&name,on.stars&&`${stars}${placement?'':' bintang'}`,on.tally&&`${s.wins} win · ${s.losses} lose`,firsts,ended,rate,run,goal&&`Target ${aim}: ${togo}`].filter(Boolean).join(' · ')||name}>
    {on.badge&&<span className="badge" data-ring={(mini&&goal!==null)||undefined}>{mini&&goal&&<svg className="ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="29" pathLength="100"/></svg>}
      <Changed value={rank} from={rise}>{emblem(s.rank)>=0&&<Emblem rank={s.rank}/>}</Changed></span>}
    {who&&<span className="who">{on.name&&label&&<Changed value={rank} from={rise}><b className="name" data-long={name.length>13||undefined}>{label}</b></Changed>}
      {on.stars&&<span className="stars" data-words={placement||undefined}>{!placement&&<svg viewBox="0 0 22 22"><path d="m11 .5 3.2 6.7 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3L.5 8.2l7.3-1Z"/></svg>}{stars}</span>}</span>}
    {on.tally&&<span className="tally">{([['win','WIN',s.wins],['lose','LOSE',s.losses]] as const).map(([key,word,n])=><span key={key}>
      <i className={key}>{template==='panel'||template==='score'?word:word[0]}</i><Changed value={n} from={pop}><b data-wide={n>99||undefined}>{n}</b></Changed></span>)}</span>}
    {form&&<span className="form" data-full={(firsts&&ended&&(rate||run)&&true)||undefined}>{firsts&&<Changed value={s.firsts} from={pop}><span className="win">{firsts}</span></Changed>}{ended&&<Changed value={`${played} ${place}`} from={pop}><span className="win">{ended}</span></Changed>}{rate&&<span>{rate}</span>}{run&&<Changed value={streak} from={pop}><span className="win">{run}</span></Changed>}</span>}
    {goal&&<span className="aim">{mini?<Changed value={String(goal.reached)} from={rise}>{goal.reached?`${short(aim)} tercapai`:goal.left?`${goal.left} lagi ke ${short(aim)}`:togo}</Changed>
      :<><span>Target {aim}</span><Changed value={String(goal.reached)} from={rise}><span className="togo">{togo}</span></Changed><span className="track"><span className="fill"/></span></>}</span>}
  </div>;
}
