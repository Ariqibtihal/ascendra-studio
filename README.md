# Ascendra Studio

**Overlay rank Mobile Legends yang berubah sendiri di stream.** Match selesai, lalu rank, bintang, dan Win/Lose di OBS ikut berubah. Tanpa ngetik, tanpa alt-tab.

*Automatic Mobile Legends: Bang Bang rank, star and win/lose overlay for OBS Studio. It reads the result screen in your own browser. No game login, no API, runs locally.*

![Dashboard Ascendra Studio](docs/dashboard.png)

## Fitur

- **Win/Lose, rank, dan bintang otomatis** dari layar hasil match Ranked. Classic dan Brawl tidak dihitung.
- **Jalan di PC sendiri.** Gambar game dibaca di browser dan tidak dikirim ke mana pun.
- **Tidak minta akun game.** Tidak ada kata sandi, OTP, atau Player ID.
- **Lima template overlay**, enam tema, enam font, dan warna yang bisa diatur sendiri.
- **Target rank** dengan sisa bintang, winrate, win streak, dan ringkasan sesi.
- **Bisa dikoreksi kapan saja**, dan hasil terakhir bisa dibatalkan.
- Dukungan **Magic Chess: Go Go** dan **TikTok LIVE Studio** (percobaan).

## Yang dibutuhkan

- PC Windows dengan Google Chrome
- [Node.js](https://nodejs.org) 24
- OBS Studio, dengan layar game sudah tampil di dalamnya (lewat scrcpy atau capture card)

## Cara pasang

```bash
git clone https://github.com/Ariqibtihal/ascendra-studio.git
cd ascendra-studio
npm install
npm run build
npm start
```

Buka **http://127.0.0.1:3197** di Chrome, lalu klik **Panduan** untuk langkah di OBS. Alamatnya harus persis itu, bukan `localhost`.

Skor tersimpan di folder `.autorank` di PC kamu. Tidak perlu akun atau database. Untuk mematikan, tekan `Ctrl+C` di terminal. Lain kali cukup `npm start`.

`Cermin HP.cmd` menampilkan layar HP Android di PC lewat kabel USB, kalau [scrcpy](https://github.com/Genymobile/scrcpy) sudah terpasang.

## Yang belum terbukti

Proyek ini masih muda. Cek skormu di beberapa match pertama.

- Win/Lose dan rank sudah diuji lewat rekaman, OBS, dan satu match Ranked dari HP. Ketepatannya di banyak perangkat belum diukur.
- Magic Chess: Go Go baru diuji dengan klip, belum di match yang sedang berjalan.
- iPhone, tablet, capture card, dan TikTok LIVE Studio asli belum diuji.
- Tampilan game yang berubah setelah update bisa membuat deteksi meleset.

Menemukan salah deteksi? [Buka issue](https://github.com/Ariqibtihal/ascendra-studio/issues) dan sertakan potongan layar hasilnya. Tutup dulu nama pemain lain.

## Pengembangan

```bash
npm run dev          # server pengembangan
npx tsc --noEmit
npm run lint
npm test
npm run test:online  # versi dengan akun, setelah npm run build
```

Dibuat dengan Next.js 15, React 19, dan PostgreSQL (PGlite di mode lokal). Baca [arsitektur](docs/architecture.md), [PRD](docs/PRD.md), dan [design system](docs/design.md) sebelum mengubah kode.

Aplikasi ini juga bisa dipasang online dengan login Google dan PostgreSQL. Variabelnya ada di `.env.example`, dan tabelnya dibuat dengan `npm run migrate`.

## Lisensi

[MIT](LICENSE) untuk kodenya. Emblem rank milik Moonton dan tidak termasuk; lihat [NOTICE](NOTICE.md). Bukan produk resmi Moonton.
