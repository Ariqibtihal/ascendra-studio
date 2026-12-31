# Panduan Arsitektur & Aturan Teknis: Ascendra Studio

## Pilihan Teknologi (Tech Stack)
- **Fullstack Framework**: Next.js 15 (App Router)
- **Database**: PostgreSQL
- **Deploy**: Vercel
- **Cadangan**: Vercel Blob privat (`@vercel/blob`), permintaan pemilik 28 Des 2026
- **Pola Arsitektur**: fullstack
- **Film pertanyaan di landing**: Remotion (`remotion`, `@remotion/player`), permintaan pemilik 28 Des 2026. Hanya pemutar di browser, tanpa render di server. Unduhannya terpisah dan baru dimulai saat film hampir terlihat. Bagian "Cara kerja" tidak lagi memakainya: HTML dan transisi CSS saja. Lisensinya gratis untuk perorangan dan organisasi sampai 3 orang; lebih dari itu perlu lisensi perusahaan (remotion.dev/license).

## Keputusan Spesifikasi & Pertanyaan Terjawab
- **Siapa yang pakai sistem ini?**: Strimer saja
- **Aksi utama di versi pertama?**: Update rank otomatis
- **Sumber data rank dari mana?**: kira kira kalo ngambil id dari mobile legends apakah bisa?

## Konvensi Rekayasa Perangkat Lunak
1. **Keterbacaan**: Utamakan kode yang jelas dan memiliki kepemilikan layer yang tegas.
2. **Keamanan Boundary**: Validasi semua input pengguna di API boundary (server-side).
3. **Konsistensi Gaya**: Ikuti pola penamaan file dan struktur folder yang sudah ada di codebase.

## Detektor dan overlay
- **Tanpa contoh gambar di versi publik.** Angka acuan di `references.json` diukur dari tangkapan layar yang tidak ikut dipublikasikan, karena sebagian milik streamer lain. `build.mjs` hanya memakai angka itu dan ikon rank. `tests/bundle.mjs` gagal jika ada gambar lain di bundel.
- **Dua game, satu baris skor.** `scores` berisi game yang sedang tampil. Skor game yang lain menunggu di `scores.shelf` dan ditukar oleh `switchGame` (`/api/game`). Sesi punya kolom `game`, match Magic Chess punya `place`. Aturan rank per game ada di `ladders` (`app/score.ts`); fungsi rank yang tidak diberi game memakai Mobile Legends. Permintaan skor dengan game yang sudah diganti ditolak (409), jadi hasil yang telat tidak masuk ke game yang salah. Detektor membaca satu game: `/detector?game=mcgg` memakai pembaca Magic Chess, dan berganti game menghentikannya.
- **Pembaca Magic Chess** (`spikes/001-ranked/chess.js`, disisipkan `build.mjs` ke halaman detektor). `chessScreen` membaca satu gambar: emblem, angka di pelat atau divisi dan sembilan bintang, posisi, dan nilai match ("★ +3"). `chessMatch` menyusunnya menjadi satu match dan mengirim `finish` sekali per layar rank, lalu `rank` kalau bintang atau divisinya masih berubah sesudah itu. Bintang akhir selalu dibaca, tidak dihitung. Aturannya diuji `tests/chess.mjs`; gambarnya diuji `node tests/chess/replay.mjs <folder>` dengan klip lokal yang tidak disimpan di repository.
- **Overlay jarang bertanya selama deteksi berjalan.** Detektor memberi tahu overlay lewat OBS (`CallVendorRequest` ke `obs-browser`, event `autorank`) setiap skor atau tampilan tersimpan, dan setiap 10 detik sebagai tanda hidup. Isinya hanya enam huruf awal link dan status; skor selalu diambil dari server.
- **Tanpa OBS** (`share()` di detektor, `app/aim.tsx`, `app/area.ts`): `getDisplayMedia` untuk satu jendela, dibaca lewat `MediaStreamTrackProcessor` (3 gambar per detik). Bukan `<video>` atau timer, karena keduanya melambat saat tab tidak terlihat. Bagian game dipotong dulu, dan hanya potongan itu yang dibaca dan bisa masuk laporan.
- Overlay dianggap terpasang jika dimuat OBS (`OBS/` di user agent) atau Chromium tanpa merek browser (`sec-ch-ua`), yaitu browser di dalam aplikasi live. Belum dicocokkan dengan LIVE Studio asli.
- Jeda bertanya (`app/overlay/pace.ts`): 20 detik jika tanda hidup terdengar, overlay disembunyikan di OBS, atau server menolak (404, 429). 1,5 detik selama 45 detik sejak dashboard terakhir dipakai atau hasil match terlihat di layar (`open_at`, ditandai `/api/session?aktif`), supaya ubahan yang menyusul tampil dalam 2 detik (PRD F3). Selain itu 5 detik, dan 20 detik jika skor diam 30 menit. Jika diam 3 jam, 15 menit sekali, supaya database bisa tidur saat OBS ditinggal menyala; overlay bangun lagi saat OBS mulai siaran atau ganti scene. Mode lokal selalu 0,8 detik. Dashboard yang terbuka tapi tidak disentuh tidak mempercepat overlay: dulu begitu, dan satu strimer LIVE Studio menghabiskan sekitar 306 ribu permintaan sebulan dari jatah 1 juta.
- Batasnya: skor yang diubah dari perangkat lain saat deteksi berjalan bisa baru tampil setelah 20 detik.
- **AI untuk tampilan** (`app/stylist.ts`, `/api/style`): `@anthropic-ai/sdk`, model `claude-opus-5-6`, keluaran JSON berskema, lalu disaring `readLook`. Penolakan model dialihkan otomatis (`fallbacks: 'default'`). Kunci di `ANTHROPIC_API_KEY`, hanya di environment; tanpa kunci fitur mati. Jatah harian dihitung di kolom `users.ai_day` dan `users.ai_used` (`wishes` di `app/limit.ts`).
- **Batas permintaan**, tiga lapis: (1) firewall Vercel, 1.000 permintaan per 10 menit per alamat IP di luar `/_next` (aturan `Batas per IP`), ditambah aturan `Alamat ngawur` yang menolak link overlay salah bentuk dan alamat incaran pemindai (keduanya bekerja sebelum masuk server; mengubahnya lewat `vercel firewall`, lalu `publish` dengan persetujuan pemilik); (2) `app/limit.ts`, 240 per menit per akun dan per link overlay, dihitung di memori tiap proses server; (3) laporan 20 per akun per hari dan 300 MB untuk semua gambar. Mode lokal tidak dibatasi.
- **Laporan** disimpan di tabel `reports` bersama versi detektor dan ikut terhapus bersama akun. Baca dengan `npm run reports`.
- **Isi permintaan** dibaca lewat `read()` di `app/http.ts`, yang menghitung ukurannya saat masuk. Jangan memakai `req.json()` langsung: permintaan tanpa `Content-Length` lolos dari pemeriksaan header.
- **Header keamanan** ada di `next.config.mjs`. Halaman overlay sengaja tanpa Content-Security-Policy, karena aplikasi live menambah isinya sendiri. Skrip dan gambar hanya dari situs sendiri; layanan luar baru harus ditambahkan di sana.
- **Mesin pencari:** `app/robots.ts`, `app/sitemap.ts` dan `about()` di `app/site.ts`. Alamatnya mengikuti `NEXTAUTH_URL` saat build. Halaman publik baru harus masuk sitemap.
- **Catatan gangguan** (`app/watch.ts`, `app/faults.ts`, tabel `faults`): error server dari `guarded` dan `instrumentation.ts`, error browser dari `instrumentation-client.ts`, `error.tsx` dan iframe detektor lewat `/api/error`. Link rahasia, email, ID akun dan alamat database dibuang di `hide()` sebelum disimpan atau dicetak ke log. Yang sama dihitung, bukan ditambah; paling banyak 300 macam, 30 per menit tiap proses server, 10 per menit tiap alamat IP, 3 macam per kunjungan. Kalau database yang mati, satu berkas ditaruh di `gangguan/` di Blob. Tidak ada pemberitahuan keluar (Discord dan Telegram termasuk Non-Goals): pemilik melihat titik merah di dashboard dan membuka `/pemantau`.
- **`/pemantau`** hanya untuk akun yang ID-nya ada di `OWNER_ID`; untuk yang lain halamannya 404. Halaman ini harus tetap terbuka saat database mati.
- **Overlay yang rusak** (`app/overlay/error.tsx`) tidak menampilkan apa pun ke penonton dan mencoba lagi tiap 10 detik.
- **Cadangan harian** (`app/backup.ts`): Vercel memanggil `/api/backup` tiap hari antara 02.00 dan 03.00 WIB dengan `CRON_SECRET`, sebelum hapus otomatis. Semua tabel di `kept` disalin dalam satu pernyataan SQL ke `cadangan/<tanggal>.json.gz`, tanpa gambar laporan, lalu dibaca kembali; hangus sendiri setelah 14 hari. Tabel baru harus masuk `kept` atau dikecualikan di `tests/backup.mjs`.
- **Memulihkan:** buat database kosong yang baru, lalu `npm run restore -- 2026-12-28` dengan `DATABASE_URL` database baru itu dan `BLOB_READ_WRITE_TOKEN` (atau berkas `.json.gz` yang sudah diunduh). Skripnya menolak database yang sudah berisi akun. Tambahkan `--coba` untuk mencoba di memori saja. Akun yang dihapus setelah cadangan dibuat ikut hidup lagi, jadi hapus ulang.
- **Hapus otomatis:** Vercel memanggil `/api/cleanup` tiap hari sekitar pukul 03.00 WIB dengan `CRON_SECRET`. Batas waktu ada di `app/retention.ts`, yang juga dibaca halaman `/privasi`.
