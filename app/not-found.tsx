import Link from 'next/link';
import {Brand} from './board';
export const metadata={title:'Halaman tidak ada · Ascendra Studio'};
export default function Missing(){
  return <main className="landing paper lost">
    <header><Link className="brand" href="/"><Brand/></Link></header>
    <article><h1>Halaman ini tidak ada</h1><p>Alamatnya mungkin salah ketik, atau halamannya sudah dipindah.</p>
      <div className="actions"><Link className="button primary" href="/">Ke beranda</Link><Link className="button" href="/panduan">Buka panduan</Link></div></article>
  </main>;
}
