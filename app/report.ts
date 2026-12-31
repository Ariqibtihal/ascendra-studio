export const kinds={
  result:'Win atau Lose terbalik',rank:'Rank atau bintang salah',missed:'Match Rank tidak terhitung',extra:'Match lain ikut terhitung',
} as const;
export type Kind=keyof typeof kinds;
/** `pictures` holds only what the streamer ticked for this one report, as base64 JPEG. */
export type Report={kind:Kind;note:string;detector:string;match:number|null;pictures:string[]};
export const mostPictures=3,longestNote=300;
const mostText=280_000; // About 200 KB for each picture.
export const mostBody=mostPictures*mostText+4096;
/** The report without anything we did not ask for, or null when a value is not allowed. */
export function readReport(body:unknown):Report|null{
  const {kind,note,detector,match,pictures}=(body??{}) as Record<string,unknown>;
  if(typeof kind!=='string'||!Object.hasOwn(kinds,kind)||typeof note!=='string'||note.length>longestNote) return null;
  if(typeof detector!=='string'||!/^([0-9a-f]{8})?$/.test(detector)) return null;
  if(match!==null&&!(Number.isSafeInteger(match)&&(match as number)>0&&(match as number)<=2147483647)) return null;
  // "/9j/" is how every JPEG starts in base64.
  if(!Array.isArray(pictures)||pictures.length>mostPictures||!pictures.every(p=>typeof p==='string'&&p.length<=mostText&&/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(p))) return null;
  return {kind:kind as Kind,note:note.replaceAll('\0','').trim(),detector,match:match as number|null,pictures};
}
