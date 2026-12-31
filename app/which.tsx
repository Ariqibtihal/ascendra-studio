import type {CSSProperties} from 'react';
import {apps,type App} from './apps';
const list=Object.keys(apps) as App[];
/** Asks which app someone goes live with. A plate slides to the answer. */
export function Which({app,onPick}:{app:App;onPick:(app:App)=>void}){
  return <fieldset className="which" style={{'--now':list.indexOf(app)} as CSSProperties}><legend>Kamu live pakai apa?</legend><i aria-hidden="true"/>
    {list.map(id=><label key={id}><input className="sr" type="radio" name="app" checked={app===id} onChange={()=>onPick(id)}/>{apps[id]}</label>)}</fieldset>;
}
