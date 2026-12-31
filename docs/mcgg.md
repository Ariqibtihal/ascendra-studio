# Magic Chess: Go Go — yang diketahui dan dari mana

> 29 Desember 2026. Dibaca dari layar siaran streamer (musim 6 dan 8) di YouTube, bukan dari dokumen resmi. Tidak ada API resmi maupun tidak resmi yang memberi rank, bintang atau riwayat match. Angka di `app/score.ts` (`ladders.mcgg`) mengikuti halaman ini; kalau game berubah, ubah keduanya.

## Rank
- Nama rank dan emblemnya sama dengan Mobile Legends: Warrior sampai Legend, lalu Mythic, Honor, Glory, Immortal.
- Satu divisi 9 bintang. Bintang 9 sama banyaknya dengan bintang 0 di divisi berikutnya. Terlihat Legend III bintang 9 ditambah 2 menjadi II bintang 2, dan Legend IV bintang 1 dikurangi 2 menjadi V bintang 8.

| Rank | Divisi | Dasarnya |
|---|---|---|
| Warrior, Elite, Master | 3, 3, 4 | **Belum terlihat**, dari mcggmeta.com |
| Grandmaster, Epic, Legend | 7 (VII), 9 (IX), 10 (X) | Terlihat di daftar teman |
| Honor, Glory, Immortal | mulai 100, 200, 400 bintang | Terlihat: Honor 139–147, Glory 254–395, Immortal 430–434. Batas tepatnya disimpulkan dari situ |

- mcggmeta.com menulis 25, 50 dan 100 untuk tiga gelar Mythic. Itu angka Mobile Legends dan tidak cocok dengan layar.
- Penempatan Mythic (10 match) hanya ditulis mcggmeta.com, jadi tidak ada pilihannya di dashboard.

## Hasil match
- Delapan pemain, berakhir di posisi 1 sampai 8. Riwayat di game menulis WIN untuk 4 besar dan FAIL untuk 4 terbawah. Win dan Lose di sini mengikuti itu.
- 4v4 Ranked (musim 8) memakai rank yang sama, dengan tim menang atau kalah dan tanpa posisi.
- Bintang per posisi: 1 = +4, 2 = +3, 3 = +2, 4 = +1, 6 = −2, 7 = −3, 8 = −4 terlihat di layar. Hanya 5 = −1 yang **disimpulkan**. 4v4: +3 kalau menang, −3 atau −2 kalau kalah.
- **Bintang akhir tidak bisa dihitung dari situ.** Perlindungan membatalkan sebagian: barisnya menulis −3 sementara bintangnya tetap, atau turun 2. Efek Peningkatan Bintang menambah 1 atau 2 beberapa detik sesudahnya, dan bisa menaikkan divisi. Karena itu bintang hanya dibaca dari layar.

## Urutan layar di akhir match
1. "Posisi Kamu 7th", VICTORY, atau DEFEAT di 4v4. **Hati-hati:** VICTORY dan DEFEAT juga muncul di tiap ronde, jadi tidak dipakai.
2. Layar karakter dengan "1st" dan daftar pencapaian.
3. **Layar rank, satu-satunya yang dibaca detektor.** Emblem di tengah, lalu bergeser ke kiri kalau panel misi muncul. Keluarga Mythic menulis angkanya di pelat di atas emblem; di bawah Mythic ada lingkar sembilan bintang dan divisi romawi. Di bawahnya: "Selamat karena mendapatkan **Peringkat 2 ★ +3**" atau "Tetap semangat! Kamu mendapat **Peringkat 7 ★ −3**". 4v4 hanya "★ +3". Bahasa Inggris: "Congrats on getting **1st place ★ +4**". Angkanya bergerak dari lama ke baru dalam 1 sampai 2 detik.
4. Daftar peringkat pemain, lalu lobi.

Emblemnya sama dengan Mobile Legends, jadi detektor Mobile Legends bisa salah menghitung Magic Chess dan sebaliknya. Karena itu game dipilih streamer, tidak ditebak.

## Ketepatan deteksi (29 Desember 2026)
32 klip akhir match dari 18 siaran di 12 kanal (Master, Epic, Legend, Mythic, Honor, Glory; 480p sampai 720p; Indonesia dan Inggris; dua 4v4), diputar secepat OBS mengirim gambar:

| | Benar | Kosong | Salah |
|---|---|---|---|
| Menang atau kalah | 32 | 0 | 0 |
| Posisi (4v4 memang kosong) | 32 | 0 | 0 |
| Bintang | 29 | 3 | 0 |

- Bintang yang kosong: dua rekaman berakhir sebelum angkanya bergerak, satu gambarnya ditarik melebar oleh streamer.
- 23 klip pertama ikut dipakai menyetel. 9 klip terakhir (7 kanal) dibaca setelah pembacaan posisi dan tandanya selesai: menang/kalah dan posisinya langsung benar semua, tetapi pembacaan bintang lingkar masih diperbaiki dari situ. Jadi ini belum ujian yang sepenuhnya terpisah.
- 761 gambar Mobile Legends (contoh layar dan dua siaran, tidak dipublikasikan): tidak satu pun terbaca sebagai hasil Magic Chess.
- Membaca satu layar rank butuh sekitar 0,1 detik.

**Belum teruji:** Warrior, Elite, Grandmaster, Immortal dan bintang Mythic satu digit (tidak ada di klip); posisi 5; 4v4 yang kalah; bahasa selain Indonesia dan Inggris; game yang berjalan langsung lewat OBS.

## Sumber
- Klip uji, semuanya berlisensi CC BY dan hanya disimpan di luar repository: longGG `ICcTc-STKNk`, Sherwin Wiguna `2YVNX2Ja1XA`, SUJUD DAN SYUKUR `ZQ2UUt1Wq2w`, SN gaming `EzB424E9ZHU` `seT6j1RSMmY` `64uWD2rVGWE` `WgLDAtKPBlw`, NGEGAME `t13rFPzggGI` `4XrFJ-fQ_1A`, Sam's `GFwc6VHwChg`, star9 `EsU52eNzKoM` `Tq_MF3zqxDs` `wdXYoTt6n4Q`, UNCLE STORE `MJLFv79_S28`, mass saa `T1yIlNV42sM`, CHK TEAM Official `Vv0Xf2Z03j8`, EJGaming `rkpDBR6YjGE`, Fariz Rashad `SfitNsRLz_Q`.
- Riset awal di YouTube: `u-wZkH3XWSs`, `Hwg_PROwX7k`, `UTN00Y4AOy0`, `JfWR0n5aFYk`, `_V0aUlX0p4k` (4v4), `E9NLP0QxkZs`, `ln0IButBnXY`, `Z4wzuK39B_w`.
- mcggmeta.com/ranks, haitopup.com, gettruerank.com, sebagai pembanding saja.
