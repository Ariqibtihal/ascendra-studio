import localFont from 'next/font/local';
import Link from 'next/link';
import {Ascent} from './ascent';
import {Brand} from './board';
import {Demo} from './demo';
import {Enter} from './enter';
import {Menu} from './menu';
import {localHost} from './mode';
import {Questions} from './questions';
import {Sign} from './sign';
import {about,contact,name,site} from './site';
import {Tour} from './tour';
import './landing.css';
/** Made once when the app is built and served as a file, so visitors do not cost the server anything. */
export const dynamic='force-static';
export const metadata=about('/','Ascendra Studio · Rank Mobile Legends otomatis di stream','Overlay untuk OBS dan TikTok LIVE Studio yang memperbarui rank, bintang dan Win/Lose Mobile Legends dari layar game.');
/** Tells search engines what the site is called. */
const card=JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name,url:site,inLanguage:'id'});
/** The second voice of the headline. It loads early, and until then a stand-in with the same width keeps the line in place. */
const voice=localFont({src:'../node_modules/@fontsource/libre-caslon-condensed/files/libre-caslon-condensed-latin-400-italic.woff2',weight:'400',style:'italic',variable:'--voice',adjustFontFallback:'Times New Roman'});
export default function Landing(){
  return <main className={`landing ${voice.variable}`}>
    {/* On the streamer's own PC there is no one to welcome: that address goes straight to the dashboard. */}
    <script dangerouslySetInnerHTML={{__html:`if(location.host==='${localHost}')location.replace('/dashboard')`}}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:card}}/>
    <header><Link className="brand" href="/"><Brand/></Link>
      <Menu/>
      <Enter className="button light"/></header>
    <Demo>
      <p className="lede">Ascendra membaca hasil match Mobile Legends dari layar, lalu memperbarui rank, bintang, dan Win/Lose di stream. Tanpa ngetik, tanpa alt-tab.</p>
      <Enter className="button dark big" guest="Mulai sekarang" member="Buka dashboard"/>
      <ul className="notes"><li>Tanpa instal aplikasi</li><li>OBS dan TikTok LIVE Studio</li><li>Layar dibaca di PC kamu</li></ul>
    </Demo>
    <section id="cara-kerja"><h2>Match selesai, stream langsung tahu</h2><Tour/></section>
    <section><Ascent><h2>Pasang sekali, pakai tiap live</h2></Ascent></section>
    <section id="pertanyaan"><h2>Sebelum kamu mulai</h2><Questions><p className="reach">Pertanyaan lain? Tulis ke <a className="text" href={`mailto:${contact}`}>{contact}</a></p></Questions></section>
    <footer className="end"><div className="close"><h2><span>Match berikutnya,</span> <span>biar Ascendra yang catat</span></h2><Enter className="button light big" guest="Mulai sekarang" member="Buka dashboard"/></div>
      <Sign/>
      <div className="foot"><Link className="brand" href="/"><Brand plain/></Link><nav aria-label="Footer"><a href="#cara-kerja">Cara kerja</a><a href="#pertanyaan">Pertanyaan</a><Link href="/panduan">Cara pasang</Link><Link href="/privasi">Privasi</Link><a href={`mailto:${contact}`}>Kontak</a><Enter/></nav><p>Bukan produk resmi Moonton</p></div></footer>
  </main>;
}
