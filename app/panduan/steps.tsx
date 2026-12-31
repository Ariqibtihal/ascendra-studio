import type {ReactNode} from 'react';
import type {App} from '../apps';
/** What the drawn desk shows at one moment. `focus` is what the camera frames, `at` what the cursor points to. Names are the `data-t` marks in desk.tsx. */
export type Scene={focus:string[];at?:string;on?:'site'|'live';view?:'live'|'setup';detect?:'secret'|'filled'|'source'|'window'|'running';ranked?:boolean;overlay?:boolean;ready?:number;stars?:number;wins?:number;
  open?:'confirm'|'tools'|'server'|'info'|'plus'|'browser'|'allow'|'link'|'pick'|'aim';carry?:boolean;copied?:boolean;marked?:boolean;tilt?:boolean;wait?:number};
/** One thing to do, with the picture that shows it. `enter` adds the way into the dashboard. */
export type Beat={title?:string;text?:ReactNode;list?:string[];enter?:boolean;play:Scene[]};
/** `short` is the name on the stairs. */
export type Step={title:string;short:string;beats:Beat[]};
type Path={name:string;lead:string;steps:Step[];before:[string,string][];problems:{name:string;fix:string;said?:boolean;id?:string}[]};

const rank:Beat={enter:true,text:<>Masuk dengan akun Google, lalu pilih rank dan isi bintang kamu. Di bawah Mythic, pilih juga divisinya, karena divisi tidak terbaca dari layar.</>,
  play:[{focus:['score'],on:'site',at:'rank',wait:900},{focus:['score'],on:'site',ranked:true,at:'stars'}]};
const finished:Scene[]=[{focus:['site','live'],tilt:true,ranked:true,overlay:true,detect:'running',ready:3,wait:1600},{focus:['site','live'],tilt:true,ranked:true,overlay:true,detect:'running',ready:3,stars:4,wins:3}];
/** What the PC looks like before anything is set up: the game is already on the screen. */
const prepare=(list:string[]):Step=>({title:'Yang perlu disiapkan',short:'Siapkan',beats:[{list,play:[{focus:['live'],on:'live',at:'game'}]}]});
/** The three marks light up, and then the first match is won. */
const check:Scene[]=[...[1,2,3].map((ready):Scene=>({focus:['site'],on:'site',ranked:true,overlay:true,detect:'running',ready,wait:ready===3?1700:420})),...finished];
const google={name:'Google menolak login',fix:'Selama masa tes, hanya email yang sudah didaftarkan yang bisa masuk. Minta pengelola Ascendra Studio mendaftarkan email Google kamu.'};
const wrong={name:'Skor atau rank salah',fix:'Betulkan langsung di dashboard, overlay ikut berubah. Lalu klik anak tangga match itu dan pilih Lapor, atau klik “Ada yang salah terbaca?”, supaya deteksinya bisa diperbaiki.'};
const during:[string,string][]=[
  ['Klik Sesi baru','Hitungan mulai lagi dari 0 Win dan 0 Lose.'],
  ['Biarkan tab Ascendra terbuka','Kalau ditutup, hasil match tidak terbaca.'],
  ['Jangan lewati layar hasil','Tunggu layar hasil dan layar bintang selesai tampil. Kalau terlalu cepat dilewati, bintangnya bisa tidak terbaca.'],
];
const done={ranked:true,overlay:true} as const;

export const paths:Record<App,Path>={
  obs:{
    name:'OBS',lead:'Pasang sebelum live, bukan saat live, karena kata sandi OBS sempat tampil di layar. Overlay cukup dipasang sekali.',
    steps:[
      prepare(['PC Windows dengan OBS Studio 28 atau lebih baru.','Google Chrome di PC yang sama. Browser lain belum diuji.','Layar Mobile Legends tampil utuh di OBS, lewat cermin HP atau capture card.','Rank Epic ke atas. Di bawah itu, rank dan bintang kamu isi sendiri.']),
      {title:'Masuk dan isi rank',short:'Isi rank',beats:[rank]},
      {title:'Pasang overlay',short:'Pasang overlay',beats:[
        {title:'Seret kotak biru ke OBS',text:<>Taruh jendela OBS di samping Chrome. Di menu <b>Pengaturan</b>, tahan kotak biru <b>Overlay Ascendra</b>, seret ke jendela OBS, lalu lepas.</>,
          play:[{focus:['chip','drop'],view:'setup',ranked:true,at:'chip',wait:1100},{focus:['chip','drop'],view:'setup',ranked:true,at:'drop',carry:true}]},
        {title:'Klik Yes',text:<>OBS bertanya apakah link itu mau ditambahkan. Klik <b>Yes</b>. Ukurannya sudah pas.</>,
          play:[{focus:['sheet'],on:'live',view:'setup',ranked:true,open:'confirm',at:'yes'}]},
        {title:'Kalau tidak bisa diseret',text:<>Salin link overlay di menu yang sama. Di OBS, klik <b>+</b> di Sources, pilih <b>Browser</b>, tempel di <b>URL</b>, lalu isi <b>Width</b> 400 dan <b>Height</b> 240. Link ini rahasia, jangan dibagikan.</>,
          play:[{focus:['sources','drop'],on:'live',view:'setup',ranked:true,at:'plus',wait:1100},{focus:['sheet'],on:'live',view:'setup',ranked:true,open:'browser',at:'url'}]}]},
      {title:'Nyalakan WebSocket',short:'WebSocket',beats:[
        {title:'Buka pengaturannya',text:<>Di OBS, buka <b>Tools</b>, lalu <b>WebSocket Server Settings</b>.</>,
          play:[{focus:['tools','list'],on:'live',...done,at:'tools',wait:900},{focus:['tools','list'],on:'live',...done,open:'tools',at:'item'}]},
        {title:'Centang, lalu terapkan',text:<>Centang <b>Enable WebSocket server</b> dan biarkan <b>Enable Authentication</b> tetap tercentang. Klik <b>Apply</b>, lalu <b>Show Connect Info</b>.</>,
          play:[{focus:['sheet'],on:'live',...done,open:'server',at:'enable',wait:1100},{focus:['sheet'],on:'live',...done,open:'server',marked:true,at:'apply',wait:1100},{focus:['sheet'],on:'live',...done,open:'server',marked:true,at:'info'}]},
        {title:'Salin kata sandinya',text:<>Klik <b>Copy</b> di baris <b>Server Password</b>. Jangan tunjukkan kata sandi ini ke siapa pun.</>,
          play:[{focus:['sheet'],on:'live',...done,open:'info',at:'copy'}]}]},
      {title:'Hubungkan ke OBS',short:'Hubungkan',beats:[
        {title:'Tempel kata sandi',text:<>Di menu <b>Siaran</b>, nyalakan <b>Deteksi game</b>, tempel kata sandi tadi, lalu klik <b>Hubungkan OBS</b>. Kalau Chrome meminta izin jaringan lokal, pilih <b>Izinkan</b>.</>,
          play:[{focus:['ready'],on:'site',...done,ready:2,detect:'secret',at:'secret',wait:1000},{focus:['ready'],on:'site',...done,ready:2,detect:'filled',at:'connect',wait:1200},{focus:['bubble','ready'],on:'site',...done,ready:2,detect:'filled',open:'allow',at:'allow'}]},
        {title:'Pilih sumber game',text:<>Pilih sumber yang menampilkan game, lalu klik <b>Mulai deteksi</b>.</>,
          play:[{focus:['ready'],on:'site',...done,ready:2,detect:'source',at:'source',wait:1000},{focus:['ready'],on:'site',...done,ready:2,detect:'source',at:'run'}]}]},
      {title:'Cek sebelum main',short:'Cek',beats:[{enter:true,text:<>Tetap di <b>Siaran</b>. Kalau Kesiapan live menunjukkan <b>3 dari 3</b>, kamu siap main Ranked.</>,play:check}]},
    ],
    before:[['Nyalakan Deteksi game','Kata sandi OBS tidak disimpan, jadi tempel lagi setiap mau live.'],...during],
    problems:[google,
      {name:'Kata sandi OBS salah',said:true,fix:'Salin ulang kata sandinya dari Show Connect Info di OBS. Ini kata sandi WebSocket, bukan kata sandi akun apa pun.'},
      {name:'OBS tidak merespons',said:true,fix:'Pastikan OBS terbuka, Enable WebSocket server tercentang, dan Server Port berisi 4455. Kalau Chrome pernah kamu tolak izinnya, klik ikon di kiri alamat situs, ubah izin jaringan lokal menjadi Izinkan, lalu muat ulang. Berlaku juga untuk “OBS terputus”.'},
      {name:'Game belum tampil di OBS',said:true,fix:'Gambar game di OBS sedang kosong. Nyalakan lagi cermin HP atau capture card. Deteksi lanjut sendiri begitu gambarnya muncul.'},
      {name:'Overlay kosong di OBS',fix:'Pilih rank dulu di dashboard. Kalau link overlay pernah diganti, tempel link yang baru di OBS.'},wrong],
  },
  tiktok:{
    name:'TikTok',lead:'Tidak perlu OBS dan kata sandinya. Cara ini masih uji coba, jadi cek dulu sebelum live sungguhan.',
    steps:[
      prepare(['PC Windows dengan TikTok LIVE Studio.','Google Chrome di PC yang sama. Browser lain belum diuji.','Layar Mobile Legends tampil di PC, di jendela cermin HP atau di LIVE Studio.','Rank Epic ke atas. Di bawah itu, rank dan bintang kamu isi sendiri.']),
      {title:'Masuk dan isi rank',short:'Isi rank',beats:[rank]},
      {title:'Pasang overlay',short:'Pasang overlay',beats:[
        {title:'Salin link overlay',text:<>Di menu <b>Pengaturan</b>, pilih <b>TikTok LIVE Studio</b>, lalu klik <b>Salin</b> di samping link overlay. Link ini rahasia, jangan dibagikan.</>,
          play:[{focus:['install'],on:'site',view:'setup',ranked:true,at:'choice',wait:1000},{focus:['install'],on:'site',view:'setup',ranked:true,copied:true,at:'copylink'}]},
        {title:'Tambah sumber Link',text:<>Di LIVE Studio, klik <b>+</b> di Sources, lalu pilih <b>Link</b>. Nama tombolnya bisa sedikit berbeda di versi kamu.</>,
          play:[{focus:['sources','drop'],on:'live',view:'setup',ranked:true,at:'plus',wait:900},{focus:['sources','drop'],on:'live',view:'setup',ranked:true,open:'plus',at:'pickup'}]},
        {title:'Tempel dan isi ukurannya',text:<>Tempel link tadi, lalu isi ukuran sendiri: lebar 400 dan tinggi 240.</>,
          play:[{focus:['sheet'],on:'live',view:'setup',ranked:true,open:'link',at:'size'}]}]},
      {title:'Bagikan jendela game',short:'Bagikan jendela',beats:[
        {title:'Nyalakan deteksi',text:<>Di menu <b>Siaran</b>, nyalakan <b>Deteksi game</b>, lalu klik <b>Bagikan jendela</b>.</>,
          play:[{focus:['ready'],on:'site',...done,ready:2,detect:'window',at:'share'}]},
        {title:'Pilih jendelanya',text:<>Chrome menampilkan daftar jendela. Pilih yang berisi game: jendela cermin HP kalau ada, atau jendela LIVE Studio.</>,
          play:[{focus:['sheet'],on:'site',...done,ready:2,detect:'window',open:'pick',at:'mirror'}]}]},
      {title:'Tandai layar game',short:'Tandai layar',beats:[{text:<>Tarik kotak mengelilingi gambar game, lalu klik <b>Pakai area ini</b>. Kalau jendelanya cuma berisi game, langsung klik saja. Win dan Lose biasanya terbaca di ukuran kecil, tapi bintang butuh gambar selebar 800 piksel atau lebih.</>,
        play:[{focus:['sheet'],on:'site',...done,ready:2,detect:'window',open:'aim',at:'corner',wait:900},{focus:['sheet'],on:'site',...done,ready:2,detect:'window',open:'aim',marked:true,at:'far',wait:1300},{focus:['sheet'],on:'site',...done,ready:2,detect:'window',open:'aim',marked:true,at:'use'}]}]},
      {title:'Cek sebelum main',short:'Cek',beats:[{enter:true,text:<>Kesiapan live menunjukkan <b>3 dari 3</b>? Kamu siap main Ranked. Jendela game boleh tertutup jendela lain, tapi jangan diperkecil ke taskbar.</>,play:check}]},
    ],
    before:[['Nyalakan Deteksi game','Jendela game perlu dibagikan lagi setiap mau live.'],...during],
    problems:[google,
      {name:'Overlay cuma kotak merah kecil',id:'kotak-merah',fix:'Ini masalah di LIVE Studio yang juga dialami overlay lain. Hapus sumbernya, lalu tambah lagi dengan ukuran 400 x 240. Kalau tetap begitu, pasang overlay di OBS, nyalakan OBS Virtual Camera, lalu pilih kamera itu di LIVE Studio.'},
      {name:'Overlay tidak berubah',fix:'Hapus sumber Link-nya, lalu tempel link yang sama sekali lagi.'},
      {name:'Overlay kosong',fix:'Pilih rank dulu di dashboard. Kalau link overlay pernah diganti, tempel link yang baru di LIVE Studio.'},wrong],
  },
};
