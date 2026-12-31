import Link from 'next/link';
import {Brand} from '../board';
import {Enter} from '../enter';
import {Menu} from '../menu';
import {about} from '../site';
import {Guide} from './guide';
import './guide.css';
export const dynamic='force-static';
export const metadata=about('/panduan','Cara pasang · Ascendra Studio','Langkah memasang overlay rank Mobile Legends otomatis di OBS atau TikTok LIVE Studio, dengan gambar tiap tombolnya.');
export default function Page(){
  return <main className="landing manual">
    <header><Link className="brand" href="/"><Brand/></Link><Menu away/><Enter className="button light"/></header>
    <Guide/>
    <footer><Link className="brand" href="/"><Brand plain/></Link><nav aria-label="Footer"><Link href="/">Beranda</Link><Link href="/privasi">Privasi</Link></nav><p>Bukan produk resmi Moonton</p></footer>
  </main>;
}
