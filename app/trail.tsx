import type {Match} from './session';
type Step=Pick<Match,'id'|'won'>&{label:string};
/** The session as stairs: one step up for every win, one down for every loss. The whole column of a match reacts, not just its dot. */
export function Trail({steps,picked,onPick,onPeek}:{steps:Step[];picked:number|null;onPick:(id:number)=>void;onPeek:(id:number|null)=>void}){
  const list=steps.slice(-30),columns=Math.max(list.length+1,10);
  let level=0;
  const levels=list.map(m=>level+=m.won?1:-1),top=Math.max(2,...levels),low=Math.min(-1,...levels);
  const x=(column:number)=>column/columns*100,y=(value:number)=>(top-value)/(top-low)*100;
  const path=`M0 ${y(0)}H${x(1)}`+levels.map((value,i)=>`V${y(value)}H${x(i+2)}`).join('');
  return <div className="trail" role="group" aria-label="Hasil match, dari yang pertama" onPointerLeave={()=>onPeek(null)}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path className="under" d={`${path}V${y(0)}Z`}/><path className="ground" d={`M0 ${y(0)}H100`}/><path d={path}/></svg>
    {list.map((m,i)=><button key={m.id} type="button" className="dot" data-won={m.won||undefined} aria-pressed={picked===m.id} aria-label={m.label} style={{left:`${x(i+1)}%`,width:`${100/columns}%`,'--y':y(levels[i])/100} as React.CSSProperties} onPointerEnter={e=>{if(e.pointerType==='mouse') onPeek(m.id)}} onClick={()=>onPick(m.id)}/>)}
  </div>;
}
