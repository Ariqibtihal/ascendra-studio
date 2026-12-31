"use client";
import {useState} from 'react';
/** An overlay as something to drop on OBS. OBS reads the name and size from the link, and takes them out of the address again. `children` is a picture of what is carried. */
export function Drag({url,name='Ascendra',height=240,label='Overlay Ascendra',children}:{url:string;name?:string;height?:number;label?:string;children?:React.ReactNode}){
  const [clicked,click]=useState(false);
  return <div className="dragging"><a className="drag" data-shown={!!children||undefined} href={`${url}?layer-name=${name}&layer-width=400&layer-height=${height}`} draggable onClick={e=>{e.preventDefault();click(true)}}
      onDragStart={e=>{click(false);e.dataTransfer.effectAllowed='copyLink';e.dataTransfer.setDragImage(e.currentTarget,24,24)}}>
      {children}<span className="grab"><svg viewBox="0 0 16 16" aria-hidden="true">{[4,8,12].flatMap(y=>[6,10].map(x=><circle key={`${x}${y}`} cx={x} cy={y} r="1.25"/>))}</svg>{label}</span></a>
    <p role="status">{clicked?'Tahan, lalu seret ke OBS.':''}</p></div>;
}
