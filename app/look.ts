export const templates={panel:'Panel',strip:'Strip',mini:'Mini',plain:'Polos',score:'Skor'} as const;
export const corners=['Kotak','Halus','Bulat'] as const;
export const places={tl:'Kiri atas',tr:'Kanan atas',bl:'Kiri bawah',br:'Kanan bawah'} as const;
/** What a streamer can switch off. */
export const parts={badge:'Emblem',name:'Nama rank',stars:'Bintang',tally:'Win dan Lose',goal:'Target',rate:'Winrate',streak:'Win streak',first:'Juara 1',last:'Posisi terakhir'} as const;
export type Part=keyof typeof parts;
/** Only Magic Chess has places. */
export const chess:readonly Part[]=['first','last'];
export const fonts={inter:'Standar',oswald:'Ramping',bebas:'Tinggi',rajdhani:'Siku',nunito:'Bulat',bangers:'Komik'} as const;
/** The streamer's own words, such as "VVIP 17". */
export const mostTexts=3,longestText=20;
/** Splits off a number at the end, so it can be stepped up and down. "VIP -1" is minus one, "BO-3" is three. */
export function tally(text:string):{label:string;count:number}|null{
  const [,label,digits]=/^(.*?)(\d{1,4})$/.exec(text.trim())??[];
  if(digits===undefined) return null;
  return /(^|\s)-$/.test(label)?{label:label.slice(0,-1),count:-Number(digits)}:{label,count:Number(digits)};
}
/** `ink`, `win` and `lose` colour the text, the word Win and the word Lose. Empty is automatic: the text follows the background, Win and Lose follow the text. */
export type Look={template:keyof typeof templates;accent:string;panel:string;ink:string;win:string;lose:string;opacity:number;corner:number;place:keyof typeof places;font:keyof typeof fonts;texts:string[]}&Record<Part,boolean>;
/** The parts on screen. Skor is built around Win and Lose, whatever was chosen for the other templates. */
export const shows=(look:Look):Record<Part,boolean>=>look.template==='score'?{badge:false,name:false,stars:false,tally:true,goal:false,rate:look.rate,streak:look.streak,first:look.first,last:look.last}:look;
export const standard:Look={template:'panel',accent:'#60a5fa',panel:'#0b0d12',ink:'',win:'',lose:'',opacity:86,corner:1,place:'tl',badge:true,name:true,stars:true,tally:true,goal:true,rate:false,streak:false,first:true,last:true,font:'inter',texts:[]};
/** Colours that go well together. Shape, content and font stay as they are. */
type Palette=Pick<Look,'accent'|'panel'|'ink'|'win'|'lose'|'opacity'>;
export const themes:Readonly<Record<string,Palette>>={
  Malam:{accent:'#60a5fa',panel:'#0b0d12',ink:'',win:'',lose:'',opacity:86},
  Samudra:{accent:'#22d3ee',panel:'#0c2340',ink:'',win:'#22d3ee',lose:'#fb923c',opacity:90},
  Emas:{accent:'#fbbf24',panel:'#1a140a',ink:'#fde68a',win:'#fbbf24',lose:'#a6a6ab',opacity:90},
  Rimba:{accent:'#4ade80',panel:'#0b2018',ink:'',win:'#4ade80',lose:'#fb923c',opacity:90},
  Senja:{accent:'#f472b6',panel:'#2a1233',ink:'',win:'#f9a8d4',lose:'#a78bfa',opacity:90},
  Terang:{accent:'#2563eb',panel:'#ffffff',ink:'',win:'',lose:'',opacity:94},
};
/** What is drawn for a colour that was left empty. */
export const automatic=(look:Look)=>{const ink=surface(look).light?'#14161b':'#ffffff',text=look.ink||ink;return {ink,win:text,lose:text}};
export const wears=(look:Look,theme:Palette)=>(Object.keys(theme) as (keyof Palette)[]).every(key=>look[key]===theme[key]);
/** The known settings from untrusted input, or null. Colours end up in CSS, so only plain hex passes. */
export function readLook(value:unknown):Look|null{
  if(typeof value!=='object'||value===null) return null;
  // Looks saved before parts could be switched off have no such keys, and showed everything there was then.
  const {template,accent,panel,opacity,corner,tally,place,badge=true,name=true,stars=true,goal=true,rate=false,streak=false,first=true,last=true,ink='',win='',lose='',font='inter',texts=[]}=value as Look,chosen=[badge,name,stars,tally,goal,rate,streak];
  // The places of Magic Chess do not count as something to show, because the other game has none.
  const hex=(v:unknown)=>typeof v==='string'&&/^#[0-9a-f]{6}$/.test(v),whole=(v:number,max:number)=>Number.isInteger(v)&&v>=0&&v<=max;
  // No control characters, and none that change the reading direction of what comes after.
  const words=(v:unknown)=>typeof v==='string'&&[...v].length<=longestText&&!/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\u200e\u200f\u202a-\u202e\u2066-\u2069]/u.test(v);
  return typeof font==='string'&&Object.hasOwn(fonts,font)&&Array.isArray(texts)&&texts.length<=mostTexts&&texts.every(words)&&typeof template==='string'&&Object.hasOwn(templates,template)&&typeof place==='string'&&Object.hasOwn(places,place)&&hex(accent)&&hex(panel)&&[ink,win,lose].every(v=>v===''||hex(v))&&whole(opacity,100)&&whole(corner,2)&&[...chosen,first,last].every(v=>typeof v==='boolean')&&chosen.includes(true)
    ?{template,accent,panel,ink,win,lose,opacity,corner,place,badge,name,stars,tally,goal,rate,streak,first,last,font,texts:texts.map(text=>text.trim()).filter(Boolean)}:null;
}
/** A saved look as it can be drawn today: missing settings get their default, and a template that is gone becomes Panel. */
export const restore=(saved:object|null|undefined):Look=>{const look={...standard,...saved};return readLook(Object.hasOwn(templates,look.template)?look:{...look,template:'panel'})??standard};
/** Text turns dark on a light panel, and gets an outline once gameplay shows through. */
export function surface({template,panel,opacity}:Look){
  const [r,g,b]=[1,3,5].map(i=>parseInt(panel.slice(i,i+2),16)),bare=template==='plain'||opacity<60;
  return {background:`rgb(${r} ${g} ${b}/${opacity/100})`,bare,light:!bare&&(r*299+g*587+b*114)/1000>150};
}
const glow=(hex:string)=>{const [r,g,b]=[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
export const contrast=(a:string,b:string)=>{const [x,y]=[glow(a),glow(b)];return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/** Without a background the text gets an outline, light around dark text and dark around light text. */
export const outline=({ink}:Look)=>ink&&glow(ink)<.18?'#ffffff':'#000000';
export const inks={ink:'Teks',win:'Win',lose:'Lose'} as const;
/** The chosen text colours that are hard to read where they are drawn. */
export const faint=(look:Look)=>(Object.keys(inks) as (keyof typeof inks)[]).filter(key=>look[key]&&contrast(look[key],surface(look).bare?outline(look):look.panel)<3);
