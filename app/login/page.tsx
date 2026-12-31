import Link from 'next/link';
import {redirect} from 'next/navigation';
import {member} from '../auth';
import {Brand} from '../board';
import {GoogleButton} from './form';
import {Push} from './push';
import './login.css';
export const dynamic='force-dynamic';
export const metadata={title:'Masuk · Ascendra Studio',robots:{index:false}};
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}){
  if(await member()) redirect('/dashboard');
  const failed=!!(await searchParams).error,contact=process.env.CONTACT_EMAIL;
  return <main className="login">
    <aside>
      <Link className="brand" href="/"><Brand/></Link>
      <Push/>
      <div className="claim"><p><span>Match selesai,</span> <em>overlay langsung berubah</em></p><ul><li>OBS Studio</li><li>TikTok LIVE Studio</li></ul></div>
    </aside>
    <section>
      <Link className="back" href="/"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg>Beranda</Link>
      <div className="signin">
        <h1>Masuk atau daftar</h1>
        <p>Cukup akun Google, tanpa kata sandi baru.</p>
        {failed&&<p role="alert" className="error">Belum berhasil masuk. Coba lagi{contact&&<>, atau tulis ke <a className="text" href={`mailto:${contact}`}>{contact}</a> kalau tetap gagal</>}.</p>}
        <GoogleButton/>
        <p className="fine">Ascendra hanya menerima ID akun dan email kamu, dan tidak pernah meminta kata sandi akun game. <Link className="text" href="/privasi">Kebijakan privasi</Link></p>
      </div>
    </section>
  </main>;
}
