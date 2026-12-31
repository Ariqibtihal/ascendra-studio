"use client";
import {useSyncExternalStore} from 'react';
const key='autorank:in',never=()=>()=>{};
/** Remembered in this browser only. It picks the words on a button; the server still decides who gets in. */
export function entered(yes:boolean){try{if(yes) localStorage.setItem(key,'1');else localStorage.removeItem(key)}catch{/* The button keeps saying Masuk, which works too. */}}
const known=()=>{try{return localStorage.getItem(key)==='1'}catch{return false}};
/** The way in from a public page. Those pages are the same file for everyone, so opening one costs the server nothing.
 * An ordinary link on purpose: with next/link the styles of the public page stay loaded and spoil the dashboard. */
export function Enter({guest='Masuk',member='Dashboard',className,target}:{guest?:string;member?:string;className?:string;target?:string}){
  const inside=useSyncExternalStore(never,known,()=>false);
  return <a className={className} target={target} href={inside?'/dashboard':'/login'}>{inside?member:guest}</a>;
}
