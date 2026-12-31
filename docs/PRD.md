# PRD — AutoRank Overlay untuk Strimer MLBB
> Versi 2, 27 Desember 2026. Menggantikan rencana satu pengguna dengan data API Moonton. Versi lama ada di riwayat Git.

## 1. Tujuan & Ringkasan Masalah
Strimer Mobile Legends harus mengubah rank, bintang dan win/lose secara manual saat live, sehingga sering telat atau salah. AutoRank membaca layar game dari OBS dan memperbarui overlay secara otomatis. Tujuan versi ini: aman dan mudah dipakai banyak strimer, bukan hanya di satu PC.

## 2. Target Pengguna
Strimer MLBB yang memakai OBS Studio atau TikTok LIVE Studio (28 Desember 2026, permintaan pemilik) di PC Windows, dengan game dari HP (scrcpy atau capture card). Sebagian besar bukan orang teknis.

## 3. Status Sekarang
Sudah jalan di satu PC:
- Win/Lose, rank dan bintang Epic ke atas terisi otomatis (bintang masih beta).
- Diuji lewat rekaman YouTube, OBS, siaran langsung, dan satu match Ranked dari HP (menang, masa penempatan).

Belum terbukti: bintang di HP setelah penempatan, Immortal dengan desain baru, rank di bawah Epic, Brawl dari siaran baru, iPhone, tablet, capture card, serta OBS yang putus di tengah match.

## 4. Prinsip
- **Gambar game tidak dikirim ke server.** Deteksi berjalan di PC strimer. Server hanya menerima hasil: rank, bintang, Win/Lose. Satu-satunya pengecualian: gambar yang dicentang strimer sendiri di laporan salah deteksi (F7).
- **Lebih baik kosong daripada salah.** Angka yang belum pasti tidak ditampilkan.
- **Tidak pernah meminta kata sandi atau OTP akun game.** Kata sandi OBS tidak dikirim ke server.
- **Bisa dikoreksi.** Strimer selalu bisa mengubah skor secara manual.

## 5. Fitur Utama

### F1. Deteksi dari layar OBS
Membaca hasil match, rank dan bintang dari sumber OBS yang dipilih.
Selesai jika:
- Hanya Ranked yang dihitung. Classic, Brawl, Custom dan lawan komputer tidak mengubah skor.
- Satu match dihitung tepat satu kali.
- Lolos syarat akurasi di bagian 6.

### F1b. TikTok LIVE Studio (28 Desember 2026, permintaan pemilik)
LIVE Studio tidak punya pintu seperti WebSocket OBS. Overlay masuk lewat sumber Link, dan game dibaca dari jendela yang dibagikan strimer ke Chrome.
Selesai jika:
- Strimer memilih aplikasi live di Pengaturan, dan petunjuk di dashboard mengikuti pilihan itu.
- Strimer bisa menandai bagian jendela yang berisi game. Tandanya diingat per ukuran jendela, tapi selalu dikonfirmasi lagi di awal live.
- Match tetap terbaca saat tab dashboard tidak terlihat dan jendela game tertutup jendela lain.
- Strimer diberi tahu kalau berbagi jendela berhenti, gambarnya diam, atau game terlalu kecil untuk membaca bintang.
- Gambar jendela tidak pernah keluar dari browser, sama seperti F1.
Batas: tanpa OBS tidak ada yang memberi tahu overlay, jadi perubahan bisa telat sampai 5 detik saat dashboard tidak terlihat, atau 20 detik kalau skor sudah diam 30 menit. **Belum diuji di aplikasi LIVE Studio asli.**

### F2. Akun dan data terpisah
Selesai jika:
- Strimer bisa masuk dan keluar dari akunnya.
- Skor satu strimer tidak bisa dibaca atau diubah lewat akun strimer lain. Ada tes otomatis untuk ini.
- Strimer bisa menghapus akun beserta datanya.

### F3. Link overlay rahasia
Selesai jika:
- Tiap akun punya link Browser Source sendiri yang tidak bisa ditebak dan hanya bisa membaca.
- Link bisa diganti, dan link lama langsung mati.
- Perubahan skor tampil di overlay paling lama 2 detik setelah tersimpan selama dashboard dipakai. Ubahan pertama setelah dashboard didiamkan boleh sampai 5 detik (28 Desember 2026, supaya kuota server cukup untuk lebih banyak strimer).

### F4. Pemasangan terpandu
Selesai jika:
- Panduan langkah demi langkah mencakup izin akses perangkat lokal di Chrome, koneksi OBS, memilih sumber dan memasang overlay.
- Ada tombol tes yang menunjukkan bagian mana yang belum beres, dengan pesan yang jelas.
- Tombol Panduan di dashboard menyorot lima bagian yang dipakai saat memasang dan live. Panduan tidak pernah terbuka sendiri, dan halaman tetap bisa dipakai selama panduan jalan (28 Desember 2026, permintaan pemilik). Tiap klik di OBS ditunjukkan dengan gambar di `/panduan`.
- Overlay bisa dipasang dengan menyeret satu kotak ke OBS. Cara manual tetap tersedia.
- Orang yang belum pernah memakai AutoRank bisa selesai memasang tanpa bantuan.

### F5. Tahan gangguan
Selesai jika:
- Koneksi OBS yang putus disambung ulang otomatis tanpa hitungan ganda.
- Strimer mendapat peringatan jika deteksi berhenti.
- Hasil terakhir bisa dibatalkan dengan satu tombol.

### F6. Koreksi manual dan reset sesi
Selesai jika strimer bisa mengubah rank, bintang, Win dan Lose, serta mereset Win/Lose untuk sesi baru. Sudah ada di versi lokal.

### F6b. Target rank (27 Desember 2026, permintaan pemilik)
Strimer memilih titik mulai dan rank tujuan, misalnya Legend I ke Immortal bintang 1000, dan overlay menampilkan bar serta sisa bintang.
Selesai jika:
- Sisa bintang dihitung tepat dari rank, divisi dan bintang: 3/4/4/5/5/5 bintang per divisi dari Warrior sampai Legend, 112 sampai Mythic, lalu 25, 50 dan 100 bintang Mythic.
- Bar tidak tampil selama divisi atau bintang belum diketahui. Bar kosong di titik mulai dan penuh tepat di target.
- Divisi diisi strimer karena tidak dibaca dari layar. Setelah itu ikut naik atau turun hanya jika perubahan bintang cocok dengan satu match; selain itu dikosongkan.
- Target boleh melewati penempatan Mythic (28 Desember 2026, permintaan pemilik). Mythic dihitung dari bintang 0, karena bintang dari penempatan baru diketahui setelahnya; dashboard memberi tahu ini.
- Target Mythic ke atas bisa diberi angka bintang yang sesuai dengan rank itu, sampai 9999. Titik mulai terisi dari rank saat target dipilih dan bisa diubah.

### F6c. Template overlay (27 Desember 2026, permintaan pemilik)
Strimer memilih satu dari lima template (Panel, Strip, Mini, Polos, Skor) dan bisa mengubah warna teks, Win, Lose dan bar, latar, sudut, posisi dan bagian yang tampil. Enam tema warna jadi tersedia sebagai titik awal. Skor berisi Win/Lose saja. Winrate dan win streak bisa ditampilkan di semua template.
Selesai jika:
- Pilihan tampil di overlay secepat perubahan skor (F3), tanpa mengubah ukuran atau link di OBS.
- Pilihan tersimpan per akun dan tetap ada setelah link diganti.
- Server hanya menerima nilai yang dikenal; warna harus kode hex.

### F6e. Teks bebas dan font (28 Desember 2026, permintaan pemilik)
Strimer menulis sampai 3 teks sendiri, misalnya "VVIP 17" untuk mabar VIP, dan memilih satu dari 6 font. Angka VIP/VVIP diisi manual oleh strimer dan tidak dihitung dari hasil match, karena hanya strimer yang tahu jumlah mabar dengan penonton.
Selesai jika:
- Teks tampil di sumber OBS sendiri (`/overlay/[link]/teks`, 400 x 100) dan tidak pernah masuk ke overlay rank.
- Teks paling panjang 20 huruf, muat dengan semua font, dan ketikan yang belum selesai tidak tampil di live.
- Teks yang diakhiri angka bisa ditambah dan dikurangi dari Siaran, termasuk di bawah nol. Angka ini tidak ikut berubah saat match selesai.
- Teks tidak dikirim ke penyedia AI dan tidak hilang saat memilih gaya AI atau mengembalikan bawaan.

### F6d. Ringkasan sesi dan kesiapan live (27 Desember 2026, permintaan pemilik)
Selesai jika:
- Hasil match tersimpan di server dan tetap ada setelah halaman dimuat ulang.
- Winrate, beruntun dan bintang bersih dihitung dari data yang tersimpan. Bintang bersih tidak tampil jika melewati penempatan Mythic atau divisinya belum diketahui.
- Win atau Lose yang diubah lebih dari satu sekaligus tidak diberi urutan match karangan.
- Satu match bisa diubah atau dihapus, dan skor ikut berubah. Match akun lain tidak bisa disentuh.
- Dashboard menunjukkan rank, deteksi game dan overlay di OBS sudah siap atau belum.

### F6f. Tampilan dengan AI (28 Desember 2026, permintaan pemilik)
Strimer menulis gaya yang diinginkan, AI memberi tiga pilihan tampilan.
Selesai jika:
- AI hanya memilih dari pengaturan di F6c. AI tidak menulis CSS, kode atau gambar.
- Pilihan bisa diubah lagi, dan tampilan sebelumnya bisa dikembalikan.
- Warna teks yang sulit dibaca di latarnya diganti warna otomatis.
- Yang dikirim ke penyedia AI hanya kalimat strimer dan tampilan sekarang.
- Jatah: 10 permintaan per akun per hari dan 100 untuk semua akun. Permintaan yang gagal tidak mengurangi jatah.
- Tanpa kunci API, kotak AI tidak muncul dan fitur lain tetap jalan.

### F7. Laporan salah deteksi
Selesai jika:
- Strimer bisa melaporkan hasil yang salah. Potongan gambar hanya terkirim jika strimer menyetujuinya untuk laporan itu.
- Versi detektor tercatat di laporan, dan perbaikan bisa dirilis tanpa pemasangan ulang.

### F8. Magic Chess: Go Go (29 Desember 2026, permintaan pemilik)
Streamer memilih game di Siaran, dan overlay yang sama menampilkan rank Magic Chess. Fakta game dan sumbernya: `docs/mcgg.md`.
Hasil match, rank dan bintang dibaca dari layar rank, dan tetap bisa diisi manual. **Tidak dirilis ke streamer sebelum pemilik mencobanya di OBS dengan game yang berjalan.**
Selesai jika:
- Tiap game punya rank, bintang, Win/Lose, target dan sesi sendiri. Berpindah game tidak menghapus apa pun, dan link overlay tetap sama.
- Satu klik posisi 1 sampai 8 (atau 4v4 menang/kalah) mencatat match: 4 besar dihitung Win, posisi 1 juga dihitung Juara 1. Posisi bisa dikoreksi di Sesi ini.
- Overlay menampilkan rank, bintang, Win, Lose, target, jumlah juara 1 dan posisi terakhir. Dua yang terakhir bisa dimatikan.
- Bintang tidak pernah ditebak dari posisi, karena bonus dan kartu perlindungan mengubahnya.
- Hasil detektor Mobile Legends tidak pernah masuk ke skor Magic Chess.
- Posisi, rank dan bintang terbaca dari layar, dengan syarat ketepatan yang sama seperti bagian 6. Yang tidak yakin dikosongkan, tidak ditebak. Kosong berarti nilai lama tetap tampil.

### Halaman
`/` landing, `/login` masuk dengan Google, `/dashboard` overlay dan pengaturan, `/overlay/[link]` Browser Source, `/panduan` cara pasang, `/privasi` kebijakan privasi, `/pemantau` catatan gangguan dan cadangan (hanya pemilik). Mode lokal langsung membuka `/dashboard`.

## 6. Syarat Buka Beta
Diukur pada match yang tidak dipakai untuk menyetel detektor:
- Minimal 20 match Ranked baru, ditambah match non-Ranked.
- Win/Lose minimal 95% benar, tanpa hitungan ganda atau salah mode.
- Rank dan bintang yang tampil minimal 95% benar. Bintang kosong dicatat terpisah.
- Win/Lose tampil paling lama 5 detik setelah layar rank muncul.
- Diuji langsung pada minimal 3 perangkat berbeda, termasuk satu iPhone.

## 7. Tahapan
1. **Pembuktian koneksi (lulus di Chrome 159, 27 Desember 2026).** Halaman online (HTTPS) membaca OBS di PC strimer setelah izin akses perangkat lokal diberikan. Pemilik memilih cara ini. Edge dan kotak izin yang diklik langsung oleh pengguna belum diuji.
2. **Akun, skor terpisah dan link overlay** (F2, F3).
3. **Pemasangan terpandu dan sambung ulang** (F4, F5).
4. **Beta gratis untuk 5–10 strimer** (F7, syarat bagian 6).
5. **Rilis umum** setelah masalah beta selesai dan bagian 9 diputuskan.

Fitur tahap berikutnya tidak dimulai sebelum tahap sebelumnya lulus build dan tes.

## 8. Yang Tidak Dibuat (Non-Goals)
- Data dari API Moonton atau Player ID, sampai ada izin resmi.
- Aplikasi desktop native. Koneksi lewat browser sudah terbukti di tahap 1.
- Pembayaran dan paket berlangganan.
- Banyak akun game dalam satu sesi.
- Editor overlay bebas (geser elemen, CSS sendiri, unggah gambar), statistik hero dan riwayat match lengkap di luar sesi berjalan.
- Notifikasi Discord atau Telegram.

## 9. Keputusan yang Belum Diambil
- **Cara masuk akun:** Google, email atau TikTok.
- **Ikon rank:** ikon game adalah aset Moonton. Buat ikon sendiri atau minta izin sebelum rilis umum.
- **Biaya server** dan siapa yang menanggungnya.

Sudah diputuskan (27 Desember 2026): laporan disimpan 90 hari, akun yang tidak dipakai 12 bulan dihapus, kebijakan privasi dan kredit CC BY ada di `/privasi`.

## 10. Model Data Konsep
- **User:** id, identitas masuk, dibuat pada.
- **Score:** user_id, game, juara 1, simpanan skor game yang lain, rank, divisi, bintang, win, lose, target dan bintangnya, titik mulai target (rank, divisi, bintang), revisi, terakhir diperbarui.
- **OverlayLink:** user_id, token acak, tampilan (template dan kustom), dibuat pada, dicabut pada.
- **Session:** user_id, game, mulai pada, rank awal, divisi, bintang.
- **Match:** session_id, menang atau kalah, posisi (Magic Chess), otomatis atau manual, rank, divisi dan bintang sesudahnya, waktu.
- **Fault:** tempat, halaman, pesan, rincian, jenis browser, versi, jumlah, pertama dan terakhir muncul. Tanpa user_id.
- **Report:** user_id, event terkait, versi detektor, catatan, gambar opsional dengan persetujuan.
