"use client";
import Link from 'next/link';
import {useRef} from 'react';
/** The menu of the landing page and the guide. In a row on a PC, behind a button on a phone. `away` is for a page that is not the landing page. */
export function Menu({away}:{away?:boolean}){
  const box=useRef<HTMLElement>(null),close=()=>{if(box.current?.matches(':popover-open')) box.current.hidePopover()},home=away?'/':'';
  return <><button type="button" className="menu" popoverTarget="menu">Menu</button>
    <nav ref={box} id="menu" popover="auto" aria-label="Menu utama"><a href={`${home}#cara-kerja`} onClick={close}>Cara kerja</a><Link href="/panduan" aria-current={away&&'page'} onClick={close}>Panduan</Link><a href={`${home}#pertanyaan`} onClick={close}>Pertanyaan</a></nav></>;
}
