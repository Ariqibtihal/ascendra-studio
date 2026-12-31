import Link from 'next/link';
import {Brand} from '../board';
import {backupDays,faultDays,idleMonths,mostSessions,reportDays} from '../retention';
import {about} from '../site';
export const dynamic='force-static';
export const metadata=about('/privasi','Kebijakan privasi · Ascendra Studio','Data apa yang disimpan Ascendra Studio, untuk apa, dan berapa lama.');
const stored=[
  ['ID akun Google','Untuk mengenali akun kamu saat masuk. Email dibaca saat login dan hanya ada di cookie login di browser kamu, tidak di database.'],
  ['Skor dan match','Rank, divisi, bintang, target, Win, Lose, serta waktu, hasil dan posisi akhir tiap match yang tercatat. Ini isi overlay dan ringkasan sesi kamu.'],
  ['Overlay','Link rahasia, pilihan tampilan, teks yang kamu tulis untuk overlay, dan kapan OBS atau aplikasi live kamu terakhir memuatnya, supaya dashboard tahu overlay sudah terpasang. Kalau kamu memakai Buat dengan AI, jumlah permintaannya hari itu ikut dicatat, bukan kalimatnya.'],
  ['Waktu terakhir dashboard dipakai','Untuk mengetahui akun yang sudah tidak dipakai, dan supaya overlay lebih sering memeriksa skor saat kamu memakainya.'],
  ['Laporan salah deteksi','Hanya jika kamu mengirimnya: jenis masalah, catatan, versi detektor, skor saat itu, dan gambar yang kamu centang sendiri. Nama pemain dan facecam bisa ikut terlihat di gambar itu. Dipakai untuk memperbaiki deteksi.'],
  ['Catatan gangguan','Kalau ada yang rusak: alamat halaman, pesan errornya, jenis browser dan perangkat, dan waktunya. Link rahasia, email dan ID akun dibuang dulu, jadi catatannya tidak menunjuk ke kamu.'],
];
const never=['Kata sandi, OTP atau data login akun game kamu. Ascendra tidak pernah memintanya.','Kata sandi OBS. Kata sandi itu hanya dipakai di browser kamu untuk terhubung ke OBS di PC yang sama.','Gambar game dan suara, selain gambar yang kamu centang di laporan. Pembacaan layar terjadi di browser kamu, juga saat kamu membagikan jendela.','Cookie iklan atau pelacak. Ascendra hanya memakai cookie untuk login.'];
export default function Privacy(){
  const contact=process.env.CONTACT_EMAIL;
  return <main className="landing paper">
    <header><Link className="brand" href="/"><Brand/></Link><Link className="button" href="/">Beranda</Link></header>
    <article>
      <h1>Kebijakan privasi</h1>
      <p className="when">Berlaku sejak 28 Desember 2026</p>
      <p>Ascendra Studio menyimpan sesedikit mungkin data: cukup untuk menampilkan rank kamu di overlay. Data kamu tidak dijual dan tidak dipakai untuk iklan.</p>
      <h2>Yang disimpan</h2>
      <dl>{stored.map(([name,why])=><div key={name}><dt>{name}</dt><dd>{why}</dd></div>)}</dl>
      <h2>Yang tidak disimpan</h2>
      <ul>{never.map(text=><li key={text}>{text}</li>)}</ul>
      <h2>Siapa yang bisa melihat</h2>
      <ul>
        <li>Siapa pun yang punya link overlay kamu bisa melihat isi overlay: rank, bintang, target, Win, Lose, posisi akhir dan teks kamu. Ganti link di Pengaturan jika bocor.</li>
        <li>Pengelola Ascendra Studio bisa membuka database untuk menjalankan layanan dan membaca laporan yang kamu kirim.</li>
        <li>Kalau kamu memakai Buat dengan AI: Anthropic, penyedia AI-nya, menerima kalimat yang kamu tulis dan pengaturan tampilan overlay kamu tanpa teks buatanmu, dan umumnya menyimpannya sampai 30 hari. Skor, email dan ID akun kamu tidak dikirim. Jangan menulis data pribadi di sana.</li>
        <li>Layanan yang dipakai Ascendra: Google untuk login, Vercel untuk situs, dan Neon untuk database. Database berada di Singapura, dan situs terutama berjalan di server Vercel di Singapura. Vercel juga mencatat data teknis seperti alamat IP untuk waktu terbatas.</li>
      </ul>
      <h2>Berapa lama disimpan</h2>
      <ul>
        <li>Laporan salah deteksi beserta gambarnya terhapus otomatis setelah {reportDays} hari.</li>
        <li>Akun terhapus otomatis setelah {idleMonths} bulan tidak dipakai, yaitu dashboard tidak dibuka dan overlay tidak dimuat aplikasi live. Tidak ada pemberitahuan lebih dulu, karena email kamu tidak disimpan.</li>
        <li>Riwayat match disimpan untuk {mostSessions} sesi terakhir. Selain itu, skor kamu disimpan selama akun kamu ada.</li>
        <li>Catatan gangguan terhapus otomatis {faultDays} hari setelah gangguannya terakhir muncul.</li>
        <li>Database disalin tiap hari sebagai cadangan, tanpa gambar laporan. Salinannya disimpan {backupDays} hari di penyimpanan pribadi Ascendra di Vercel, Singapura. Data yang sudah kamu hapus masih ada di salinan itu sampai salinannya terhapus.</li>
      </ul>
      <h2>Pilihan kamu</h2>
      <ul>
        <li>Skor dan hasil match bisa diubah kapan saja di dashboard.</li>
        <li>Hapus akun di Pengaturan. Skor, riwayat match, link overlay dan semua laporan kamu langsung ikut terhapus.</li>
        {contact&&<li>Untuk meminta salinan data, menghapus satu laporan, atau bertanya soal privasi, tulis ke <a href={`mailto:${contact}`}>{contact}</a>.</li>}
        <li>Jika kamu belum berusia 18 tahun, minta izin orang tua atau wali sebelum memakai Ascendra.</li>
      </ul>
      <h2>Perubahan</h2>
      <p>Jika kebijakan ini berubah, tanggal di atas ikut diperbarui.</p>
      <h2>Kredit</h2>
      <p>Ascendra Studio bukan produk resmi Moonton. Sebagian acuan deteksi dihitung dari video <a href="https://youtu.be/GJG0_n405yU">CHK TEAM Official</a>, <a href="https://youtu.be/0Kz5vKlUCj8">Sahar Hang Gaming</a> dan <a href="https://youtu.be/rP83y7BD7rY">YUKI MLBB</a>, yang dibagikan dengan lisensi <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Videonya dipotong dan diubah menjadi angka.</p>
    </article>
    <footer><Link className="brand" href="/"><Brand plain/></Link><nav aria-label="Footer"><Link href="/">Beranda</Link><Link href="/panduan">Cara pasang</Link></nav><p>Bukan produk resmi Moonton</p></footer>
  </main>;
}
