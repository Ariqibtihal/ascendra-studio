# Design System — Ascendra Studio

> Baca file ini sebelum membuat atau mengubah UI apa pun. Semua warna, font, radius, dan spacing WAJIB lewat token di bawah. Jangan menulis hex atau ukuran acak di komponen.

## 1. Arah (27 Desember 2026, permintaan pemilik: menarik, elegan, simple)

- **Nama:** Ascendra Studio (logo, judul halaman, privasi), "Ascendra" di dalam kalimat. Dulu AutoRank; nama itu masih dipakai di kode, alamat situs, dan nama berkas, dan tidak perlu diganti.
- **Produk:** membaca layar hasil Mobile Legends dari OBS dan mengganti overlay rank strimer.
- **Karakter:** tenang, tepat, percaya diri.
- **Ciri khas:** jejak sesi (`app/trail.tsx`), garis tangga yang naik tiap menang dan turun tiap kalah, senada dengan logo. Titik penuh menang, cincin kalah, bidang di bawah garis berisi biru tipis. Seluruh kolom satu match bisa disorot dan diklik. Tiga anak tangga yang sama di navbar (`Rungs`) menyala satu per satu untuk rank, overlay dan deteksi. Dipakai di dashboard dengan data asli dan di landing dengan contoh.
- **Momen:** emblem rank dari angka, W dan bintang (`app/glyphs.tsx`) di dashboard yang tampil di hero dan di pratinjau dashboard sebelum OBS terhubung. Di landing, bahan yang sama membentuk kata besar di footer (`app/sign.tsx`) dan tulisan di dalam film pertanyaan (`app/lettering.ts`).
- **Tanpa kotak:** halaman dibagi dengan garis tipis dan jarak. Jangan membungkus bagian dengan kartu berbingkai, dan jangan menyusun tiga kartu sejajar, tanya jawab lipat, atau banner ajakan.
- Mode tema: **Dark**. Pengecualian: langit biru di hero landing (permintaan pemilik, 29 Des 2026). Glass tipis hanya di tombol (putih 7% dan garis), bingkai tipis di sekeliling dashboard di hero, dan blur di navbar dashboard.
- Overlay di OBS memakai font sendiri (bawaan Inter) dan aturan di bagian 5a. Jangan ikut diubah saat mengubah halaman.

## 2. Warna

Sumber kebenaran: `:root` di `app/style.css`. File itu juga dipakai overlay di OBS dan halaman publik, jadi gaya yang hanya untuk dashboard ditulis di `app/studio.css`. Aturan yang dipakai bersama (`.emblem`, `.glyphs`, `.rungs`, `.mark`, `.board`) tetap di `style.css`.

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--bg` / `--sunk` / `--card` | `#0A0A0B` / `#0F1012` / `#141416` | Halaman, input dan rak, dialog |
| `--line` / `--field` | putih 9% / 38% | Garis tipis, batas input |
| `--text` / `--dim` / `--mute` | `#EDEDED` / `#A6A6AB` / `#8A8A90` | Tiga peran teks |
| `--blue` | `#2563EB` | Tombol utama, saklar, logo; teks di atasnya putih |
| `--accent` | `#60A5FA` | Biru untuk teks dan garis: menu aktif, tingkat sekarang, bintang, fokus |
| `--wait` | `#E9B44C` | Hanya titik status menunggu |
| `--good` / `--bad` | `#4CC38A` / `#F0626A` | Win dan Lose di overlay, status, error |

Dua warna antarmuka: hitam dan biru. Emblem membawa warnanya sendiri; permukaan tetap netral. Kontras teks minimal 4.5:1.

## 3. Tipografi

- Judul landing, panduan dan dashboard: **Archivo** (`--head`), dilebarkan 112%, 600–700. Di dashboard juga untuk angka besar (Win, Lose, Bintang, winrate). Label, tombol dan isian tetap Geist.
- Semua teks lain: **Geist** 400, 500 dan 600. Teks 14–16px, line-height kelipatan 4.
- Judul 500 dengan jarak huruf rapat: hero sampai 76 px dua baris (HP tiga), bagian 52/56, penutup 60/64, halaman dashboard 38/44 (HP 30/34). Angka winrate 60/60.
- Suara kedua, hanya di baris kedua judul hero: **Libre Caslon Condensed** miring (`--voice`, OFL, dimuat lewat `next/font` di `app/page.tsx`). Jangan dipakai di tempat lain tanpa alasan.
- Huruf kalimat biasa, angka `tabular-nums`, tanpa titik di label dan tombol.

## 4. Spacing dan radius

- Kelipatan 4px. Radius 8 untuk tombol dan input, 12 untuk bagian kecil, 16 untuk panel.
- Landing maksimal 1168px, dashboard 1360px dengan kolom kanan 384px dan jarak 56px; navbar dan ketiga menu memakai tepi serta dua kolom yang sama. Di bawah 1180px jadi satu kolom. Kedalaman dari garis dan jarak, bukan bayangan atau kartu.

## 5. Komponen

- **Tombol:** 40px (hero 48px, HP 44px), rata tanpa gradasi. Utama: biru dengan teks putih. Maksimal satu tombol utama per layar. Kecuali tombol Google di login, lihat di bawah. Pengecualian atas permintaan pemilik (29 Des 2026): tombol masuk di halaman publik putih di atas hitam (`.button.light`) dan hitam di atas langit (`.button.dark`), sudut 12 dan 16. Semuanya menuju tempat yang sama; hero hanya punya satu.
- **Label Beta** (permintaan pemilik, 29 Des 2026) menempel di logo di semua navbar (`Brand` di `app/board.tsx`): biru tipis di samping nama, di HP teks biru di bawah nama karena tidak ada tempat di sampingnya. Footer dan gambar meja di panduan memakai logo polos.
- **Navbar halaman publik** (`app/style.css`, `app/landing.css`): di atas hero ia tab hitam yang menggantung dari bingkai halaman. Begitu dashboard di hero sampai ke situ, dan di halaman lain sejak awal, ia jadi bar melayang. Di HP bingkai atasnya jadi baris penuh, dan menunya turun dari sana.
- **Navbar dashboard:** di atas, bukan sidebar, karena menunya hanya tiga dan sidebar memakan 240px dari gambar overlay. Pilihan berupa satu baris dengan pelat kaca biru yang bergeser (`app/segment.tsx`), dipakai juga untuk kelompok Tampilan, latar uji dan pilihan aplikasi live. Status siap di kanan terlihat dari ketiga menu; diklik kembali ke Siaran. Menu tercatat di alamat (`#tampilan`, `#pengaturan`), jadi tombol Back jalan dan detektor tidak dimuat ulang. Tinjau lagi soal sidebar kalau menunya sudah enam atau lebih.
- **Skor di Siaran:** Win, Lose dan Bintang berupa angka besar dengan tombol 44px, karena itu yang berubah tiap match. Rank, Target dan Mulai di bawahnya. Empat angka (1234 bintang) harus tetap utuh di semua lebar jendela, juga setengah layar (660–700px).
- **Pilihan game** di kepala Siaran, dengan baris pilihan yang sama seperti navbar. Magic Chess menambah baris Posisi akhir di atas angka: delapan tombol 44px (hijau 4 besar, merah 4 terbawah, teksnya saja) dan 4v4 Menang/Kalah. Juara 1 menjadi angka keempat; di HP susunannya dua kali dua. Kesiapan live tiga tanda, sama seperti Mobile Legends. Saat deteksi menyala, satu baris pesan mengingatkan bahwa layar rank jangan dilewati terlalu cepat.
- **Judul Siaran** mengatakan langkah berikutnya (isi rank, pasang overlay, hubungkan OBS, "Siap live"). Tombol biru di kanannya melakukan langkah itu juga (Pilih rank, Pasang overlay, Cek overlay, Nyalakan deteksi), jadi judul dan tombol selalu bicara hal yang sama. Panduan ada di sebelahnya, tanpa warna.
- **Panduan** (`app/tutor.tsx`): lima kartu pendek yang menyorot bagian asli di dashboard dan pindah menu sendiri. Hanya terbuka lewat tombol, karena pemilik merasa panduan yang memaksa seperti mengajari anak SD. Klik tembus ke halaman, Escape menutup, di HP kartunya menempel di bawah.
- **Halaman panduan** (`app/panduan/`; permintaan pemilik, 29 Des 2026: simpel, profesional, bagus, dengan gerak yang sesuai): satu panel yang muat di satu layar, bukan halaman yang digulir, karena pembacanya sedang bekerja di jendela sebelah. Pilih OBS atau TikTok LIVE Studio dulu, lalu hanya langkah aplikasi itu yang ada. Di atas: langkah sebagai tangga logo, terisi biru sejauh yang sudah dilewati, bisa diklik. Kiri: satu meja PC yang digambar dengan CSS (`desk.tsx`), jendela Ascendra di samping aplikasi live; kamera dan kursornya diatur `steps.tsx`. Kanan: apa yang diklik, dengan garis biru yang bergeser ke klik yang sedang dibaca, lalu Kembali dan Lanjut. Tidak ada yang maju sendiri. Semua langkah bertumpuk di tempat yang sama, jadi ukuran panel dan letak tombol tidak pernah berubah. Di bawah 900px atau di layar yang pendek hanya satu klik yang tampil. Langkahnya tercatat di alamat (`#obs-3`), jadi muat ulang membuka langkah yang sama. Tanpa JavaScript semua langkah tampil berurutan. Nama tombol persis seperti OBS berbahasa Inggris, dan tombol yang diklik bergaris biru. Teksnya harus cukup tanpa gambar. Di gambar meja jangan pakai bayangan buram, lapisan tembus pandang, atau sudut bulat pada foto: masing-masing pernah menahan gambar 0,15 sampai 0,4 detik di ukuran HP. Kalau tampilan dashboard berubah, gambar di sini ikut diubah. Versi sebelumnya (meja yang diam selagi teks digulir, 9,7 layar) ada di riwayat git sampai commit `341c57e`.
- **Kesiapan live:** tiga tanda (rank, deteksi game, overlay di OBS). Overlay dianggap terpasang hanya jika diminta oleh OBS sendiri dalam 45 detik terakhir, bukan oleh tab browser.
- **Sesi ini:** winrate, beruntun, bintang bersih, jejak match. Sorot satu anak tangga untuk melihat match-nya, klik untuk mengubah atau menghapus; skor ikut berubah. "Sesi baru" menggantikan Reset W/L dan bisa dibatalkan.
- **Pratinjau** menjadi pusat halaman dengan Rank, Bintang, Win, Lose dan Target tepat di bawahnya. Setelah terhubung, gambar game tampil di belakang overlay dan tidak dikirim ke server.
- **Simpan otomatis:** tidak ada tombol simpan. Ubahan terkirim 700 ms setelah klik terakhir. Hasil match yang datang saat itu menunggu, tidak dibuang. Perubahan terakhir bisa dibatalkan di baris status.
- **Tampilan:** template terpilih besar, lima template di rak bawahnya. Di kanan: Buat dengan AI, lalu pengaturan dalam empat kelompok (Warna, Teks, Isi, Bentuk). Warna dimulai dari enam tema jadi (`themes` di `app/look.ts`, semuanya lolos `faint()`). Tiap tema digambar sebagai overlay kecil dengan emblem, bintang dan font strimer sendiri, jadi setiap warna terlihat di tempat ia dipakai; di sebelah judulnya tertulis tema yang sedang dipakai, atau "Warna sendiri". Setelah itu satu bagian dipilih dulu (Teks, Win, Lose, Bar, Latar) sebelum warnanya diganti. Latar uji Game, Gelap dan Terang menunjukkan apakah overlay terbaca; gambarnya buatan sendiri (`scripts/film-art.mjs`), bukan gameplay orang. "Coba" hanya contoh dan tidak mengubah skor.
- **Pengaturan** (`app/setup.tsx`): kiri memasang overlay, kanan akun. Yang diseret ke OBS berupa gambar overlay asli dengan gagang biru, tiga langkah di sebelahnya, dan satu baris yang berubah sendiri begitu overlay terlihat di aplikasi live.
- **Lapor salah deteksi:** dibuka dari match otomatis atau dari Deteksi game. Tidak ada gambar yang tercentang dari awal, dan laporan tidak mengubah skor.
- **Detektor** disembunyikan dengan CSS saat pindah halaman, jangan di-unmount.
- **Landing** (`app/landing.css`): satu gagasan, tangga di logo. Hero, cara kerja, langkah pasang sebagai tiga anak tangga, pertanyaan, ajakan di tengah. Alamat kontak (`contact` di `app/site.ts`) ada di bawah pertanyaan, sejajar dengan jawaban, dan di footer.
- **Hero** (permintaan pemilik, 29 Des 2026, susunannya mengikuti contoh "Clipboard Hero" dari MouseUI, kode dan gambarnya buatan sendiri): halaman jadi bingkai hitam di sekeliling langit biru, judul di langit atas, dan dashboard kita di dalam bingkai kaca setebal 10px. Panel kaca yang melebar di kiri dan kanan dashboard sudah dicoba dan ditolak pemilik. Di belakangnya sawah terasering, tangga di logo seperti yang ada di alam, digambar oleh `scripts/hero-art.mjs`. Tanpa gunung (ditolak pemilik).
- **Dashboard di hero** (`app/dash.tsx`): gambar, tidak bisa diklik, dan dibaca pembaca layar sebagai satu gambar. Overlay dan emblemnya komponen asli, sisanya digambar ulang lebih kecil dengan nama kelas `d-` di `landing.css`, teks paling kecil 12px. Di HP dashboard-nya jendela kecil yang terlihat sekaligus: bilah, emblem, dan overlay, yang sudah memuat semua angka. Kalau dashboard berubah, gambar ini ikut diubah. Bedanya dengan yang asli: saat deteksi jalan, dashboard menampilkan gambar game, sedangkan di sini tetap emblem, karena gameplay orang tidak boleh dipakai.
- **Cara kerja** (`app/tour.tsx`, `.flow` di `landing.css`; permintaan pemilik, 29 Des 2026: profesional, rapi, simpel, jelas): satu panel berisi tiga gambar yang persis seukuran (2,08 : 1), dengan judul dan kata-kata rata kiri tepat di bawahnya: HP dengan layar hasil, hasil yang dibaca, overlay di stream. Panahnya duduk di garis pembatas. Di bawah 1000px tiap langkah jadi satu baris dengan gambar di kiri, di HP gambar di atas kata-katanya. Semuanya HTML dan CSS, overlay dan emblemnya komponen asli; satu-satunya berkas gambar adalah latar panel (`room.webp`). Geraknya satu match, sekali, dari kiri ke kanan: layar hasil, garis tanda terbaca (sama seperti di hero), tiga fakta, lalu overlay. Panel, bingkai, dan kata-kata tidak pernah bergerak. Kalau bagian ini sudah terlihat saat halaman dibuka, atau gerak dikurangi, yang tampil langsung keadaan akhirnya. Versi sebelumnya (empat adegan miring yang diam di layar selagi digulir) diganti karena panjang dan tidak seragam dengan hero; berkasnya ada di riwayat git sampai commit `8ca2dbe`.
- **Pasang sekali** (`app/ascent.tsx`, `.ascent` di `landing.css`; permintaan pemilik, 29 Des 2026: gerak yang bagus dan cantik): tiga anak tangga kaca biru, makin tinggi makin terang. Di atasnya berdiri benda asli dari produk: gagang overlay yang diseret ke OBS (untuk LIVE Studio: link), sakelar Deteksi game, dan overlay yang sudah live. Di tiap tangga tertulis seberapa sering langkahnya dikerjakan: sekali saja, tiap mau live, tiap match. Geraknya menceritakan judulnya, sekali, sekitar 4 detik: satu langkah selesai, tangga berikutnya naik, dan di puncak overlay berganti dari Glory 99 ke Immortal. Judul, pilihan aplikasi, dan tangga pertama tidak pernah bergerak. Pilihan OBS atau LIVE Studio (`app/which.tsx`) dipakai bersama dengan panduan; kedua versi menempati ruang yang sama, jadi tidak ada yang bergeser saat diganti. Di bawah 1000px judulnya pindah ke atas tangga. Di bawah 760px tangganya jadi satu gambar dengan kata-kata di bawahnya, dan di tangga yang sempit benda-bendanya hanya menyisakan yang masih terbaca. Tanpa JavaScript, dengan gerak dikurangi, atau kalau bagian ini sudah terlihat saat halaman dibuka, yang tampil langsung keadaan akhirnya.
- **Login** (`app/login/`): dibagi dua, contohnya dari pemilik. Kiri: logo, tulisan PUSH RANK dari panah kecil logo yang ditulis sekali dari bawah ke atas seperti nama di footer (`push.tsx`), dan satu kalimat besar. Kanan: tautan Beranda, judul, satu tombol, dan data apa yang diterima dari Google. Tanpa testimoni, karena belum ada yang asli. Tanpa emblem rank atau gambar lain dari game (permintaan pemilik, soal hak cipta). Tombolnya putih dengan logo G berwarna, bukan biru, karena aturan merek Google melarang logo satu warna dan logo di atas warna lain. Di HP (800px ke bawah) hanya form di bawah logo (permintaan pemilik).
- Jangan pakai hiasan bergaya game di landing.
- Daftar pertanyaan memakai pelat biru yang bergeser.
- **Film pertanyaan** (`app/film/`): dibuat dengan Remotion dan digambar dengan token, tanpa rekaman game atau gambar strimer lain (hak cipta). Mulai saat separuhnya terlihat, berhenti saat keluar layar, diam di gambar terakhir, selalu ada tombol jeda di kanan bawah; jangan taruh isi di pojok itu. Teks jawabannya tetap ada di halaman, juga kalau film gagal diunduh (`app/film/load.tsx`).
- **Gerak harus ringan** (permintaan pemilik): semua animasi berjalan di browser pengunjung, tanpa permintaan ke server, dan berhenti saat tidak terlihat. Kartu grafis menyiapkan tiap jenis gradasi, topeng, dan bayangan buram saat pertama kali tampil, dan itu terasa sebagai jeda. Jadi di dalam adegan yang bergerak tidak ada gradasi CSS, `backdrop-filter`, `filter`, atau bayangan buram baru: cahaya dan latarnya adalah gambar kecil di `app/film/art/`, dibuat dengan `node scripts/film-art.mjs`. Hal yang sama berlaku untuk potongan bersudut bulat yang isinya bergerak: di landing bar target overlay dipotong lurus, karena potongan bulatnya menahan HP 50 ms. Bidang satu warna yang dilebarkan dengan `scaleX` juga menahan 70 ms; tepi terang di tangga karena itu gambar SVG kecil satu warna. Jeda seperti ini tidak terlihat di `requestAnimationFrame`: hitung gambar yang benar-benar tampil (`Display::FrameDisplayed` di rekaman Chrome), dengan jendela Chrome sebesar halamannya. Halaman publik (`/`, `/panduan`, `/privasi`) dibuat sekali saat build (`force-static`), jadi jangan membaca sesi di sana; tombol masuk (`app/enter.tsx`) memilih tujuannya di browser.

## 5a. Overlay (`app/board.tsx`, `app/look.ts`)

- Browser Source **400 × 240** untuk semua template, transparan di luar overlay. Ganti template tidak perlu mengubah OBS. Ukuran dalam `em`, jadi 800 × 480 menghasilkan overlay dua kali lebih besar dan tidak pernah terpotong.
- Lima template memakai isi yang sama dan hanya beda susunan di CSS (`data-template`):

| Template | Bentuk | Target |
|---|---|---|
| Panel | Lengkap, bawaan | Bar di bawah |
| Strip | Satu baris pendek | Bar di antara teks |
| Mini | Paling kecil, tanpa nama rank | Cincin di sekeliling emblem |
| Polos | Tanpa latar, teks bergaris tepi | Bar di bawah teks |
| Skor | Win dan Lose saja, angka besar; winrate dan win streak boleh ditambah | Tidak ada |

- Kustom: warna teks, Win, Lose dan bar, warna dan kepekatan latar, sudut, posisi di sumber, dan bagian yang tampil (emblem, nama rank, bintang, Win/Lose, target, winrate, win streak; minimal satu). Overlay mengecil mengikuti bagian yang tersisa. CSS overlay tidak memakai `:has()`, karena browser di OBS lama belum mengenalnya. Warna teks bawaannya otomatis: gelap di latar terang. Kata Win dan Lose bawaannya sama dengan teks, jadi putih (keputusan pemilik). Di bawah kepekatan 60% teks mendapat garis tepi, terang di sekitar teks gelap dan sebaliknya. Warna pilihan sendiri dengan kontras di bawah 3 diberi peringatan, tidak dilarang.
- Teks bebas (maksimal 3) adalah Browser Source terpisah, 400 × 100, supaya bisa ditaruh di mana saja dan overlay rank tidak berubah. Warna, latar, sudut dan font ikut overlay rank. Lebih dari 14 huruf mengecil.
- Font: Inter (bawaan), Oswald, Bebas Neue, Rajdhani, Nunito, Bangers, semua OFL dan dikirim dari server sendiri. `size-adjust` di `style.css` menyamakan ukurannya dengan Inter. Font baru wajib dicek di semua template.
- Winrate dan win streak bawaannya mati. Winrate muncul setelah match pertama, win streak mulai dari 2. Streak hanya dihitung dari match yang urutannya tercatat (`sessions.gap`); kalah beruntun tidak ditampilkan ke penonton.
- Magic Chess memakai template yang sama. "3x juara 1" dan "Terakhir #2" tampil di baris winrate, bawaannya menyala, dan baru muncul kalau ada isinya. Kata Win dan Lose tetap, karena game juga menulis WIN untuk 4 besar dan 4v4 tidak punya posisi.
- Target hanya muncul kalau dipilih **dan** jaraknya bisa dihitung. Kalau divisi atau bintang belum diketahui, bar tidak tampil. Target dengan angka bintang ditulis pendek, misalnya "Target Immortal 1000". Saat sampai: penuh dan "Tercapai".
- Template baru wajib muat di 400 × 240 dengan "Mythical Immortal", 4 digit bintang dan 3 digit Win/Lose.

## 5b. Gerak
- Token: `--ease-out` `cubic-bezier(.23,1,.32,1)`; `--press` 160ms (tombol), `--fast` 150ms (warna, sakelar, keluar), `--enter` 200ms (dialog, fade), `--mark` 240ms (emblem dan angka overlay), `--fill` 600ms (bar target).
- Hanya `transform`, `opacity` dan warna. Overlay hanya bergerak saat nilainya berubah, tidak saat dimuat atau diedit.
- Tidak ada gerak berulang tanpa akhir. Kata di footer hanya ASCENDRA, ditulis sekali.
- Hero menceritakan satu sesi di batas rank, sekali lalu diam: naik ke Honor, turun ke Mythic, naik lagi (`app/demo.tsx`). Tiap match hanya menggerakkan yang memang berubah, berurutan: garis di layar tanda hasil terbaca, 300 ms kemudian overlay, emblem dan nama rank di judul, lalu satu anak tangga. Angka lain langsung berganti. Baru mulai saat layarnya terlihat, dan selalu ada tombol jeda yang sesudahnya jadi putar ulang.
- Mode gerak dikurangi: hapus perpindahan, sisakan fade. Film menampilkan satu gambar diam, cara kerja dan tangga pasang langsung tampil dalam keadaan akhir, kata di footer langsung jadi.
- Jangan pakai `confirm()`/`alert()`: dialog bawaan menghentikan deteksi. Pakai `app/confirm.tsx`.

## 6. Do & Don't

- Satu elemen terang per layar. Gradien hanya hitam ke biru tua, dan langit di hero landing. Jangan menambah glow, gelembung, atau emoji.
- Jangan tambah warna di luar token.
- Semua elemen interaktif bisa dipakai lewat keyboard dan punya ring fokus.
