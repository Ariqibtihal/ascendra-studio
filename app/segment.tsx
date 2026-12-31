/** A row of choices of equal width, with a plate that slides to the chosen one. `nav` is for moving between pages. */
export function Segment<T extends string>({label,list,now,onPick,nav,off}:{off?:boolean;label:string;list:Readonly<Record<T,string>>;now:T;onPick:(id:T)=>void;nav?:boolean}){
  const ids=Object.keys(list) as T[],Row=nav?'nav':'div';
  return <Row className="segment" role={nav?undefined:'group'} aria-label={label} style={{'--of':ids.length,'--at':ids.indexOf(now)} as React.CSSProperties}>
    {ids.map(id=><button key={id} type="button" disabled={off} {...(nav?{'aria-current':id===now?'page' as const:undefined}:{'aria-pressed':id===now})} onClick={()=>onPick(id)}>{list[id]}</button>)}</Row>;
}
