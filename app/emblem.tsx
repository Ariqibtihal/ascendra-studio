import {emblem} from './score';
export const Star=()=><svg viewBox="0 0 22 22" aria-hidden="true"><path d="m11 .5 3.2 6.7 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3L.5 8.2l7.3-1Z"/></svg>;
export function Emblem({rank}:{rank:string}){
  return <span aria-hidden="true" className="emblem" style={{'--i':emblem(rank)} as React.CSSProperties}/>;
}
