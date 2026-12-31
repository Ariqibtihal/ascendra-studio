"use client";
import type {RefObject} from 'react';
export type Question={title:string;text:string;action:string;danger?:boolean;run:()=>void};
/** Unlike window.confirm, this keeps the page running, so the detector goes on reading matches. */
export function Confirm({box,question,busy}:{box:RefObject<HTMLDialogElement|null>;question:Question;busy:boolean}){
  const close=()=>box.current?.close();
  return <dialog ref={box} aria-labelledby="ask" aria-describedby="ask-text" onClick={e=>{if(e.target===e.currentTarget) close()}}>
    <div>
      <h2 id="ask">{question.title}</h2><p id="ask-text">{question.text}</p>
      <div className="actions"><button type="button" onClick={close}>Batal</button>
        <button type="button" className={question.danger?'danger':'primary'} disabled={busy} onClick={()=>{close();question.run()}}>{question.action}</button></div>
    </div>
  </dialog>;
}
