"use client";
import {useEffect} from 'react';
import {broke} from '../broken';
/** Viewers must never read about a fault on the stream. Nothing shows, and the overlay tries again after ten seconds. */
export default function Broken({error,reset}:{error:Error;reset:()=>void}){
  useEffect(()=>{broke(error);const again=setTimeout(reset,10_000);return ()=>clearTimeout(again)},[error,reset]);
  return null;
}
