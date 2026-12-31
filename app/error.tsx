"use client";
import Link from 'next/link';
import {useEffect} from 'react';
import {Brand} from './board';
import {broke} from './broken';
/** Shown instead of a page that broke while it was open. */
export default function Broken({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
  useEffect(()=>broke(error),[error]);
  return <main className="landing paper lost">
    <header><Link className="brand" href="/"><Brand/></Link></header>
    <article><h1>Halaman ini berhenti bekerja</h1><p>Yang sudah tersimpan tetap aman, dan gangguan ini sudah tercatat. Coba buka lagi halamannya.</p>
      <div className="actions"><button type="button" className="primary" onClick={reset}>Coba lagi</button><button type="button" onClick={()=>location.reload()}>Muat ulang</button></div></article>
  </main>;
}
