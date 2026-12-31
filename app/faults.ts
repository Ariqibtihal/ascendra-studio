import {createHash} from 'node:crypto';
/** Something that broke, without anything that says who it happened to. */
export type Fault={place:'server'|'browser';path:string;message:string;stack:string;agent:string};
export type Seen=Fault&{id:string;version:string;count:number;first:Date;last:Date};
/** Takes out whatever could be a person, a secret link or a key. */
export const hide=(text:string)=>text
  .replace(/\b[a-z][a-z+.-]*:\/\/[^\s/]*@[^\s)]*/gi,'(alamat)').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'(email)')
  .replace(/(\/[\w./%-]*)\?[^\s:)'"]*/g,'$1').replace(/[\w-]{28,}/g,'…').replace(/\d{12,}/g,'…');
const cut=(value:unknown,most:number)=>typeof value==='string'?hide(value.slice(0,most*2)).trim().slice(0,most):'';
/** "Chrome/159 di Windows": enough to find the cause, too little to recognise somebody. */
export function device(agent:string){
  const app=[/OBS\/\d+/,/Edg\/\d+/,/OPR\/\d+/,/SamsungBrowser\/\d+/,/Firefox\/\d+/,/Chrome\/\d+/,/Version\/\d+(?=.*Safari)/].map(name=>name.exec(agent)?.[0]).find(Boolean)??'Browser lain';
  return `${app.replace('Version','Safari')} di ${/iPhone|iPad|Android|Windows|Mac OS|Linux/.exec(agent)?.[0]??'perangkat lain'}`;
}
/** What a browser says went wrong, or null when it is not in the right form. */
export function readFault(value:any,agent:string):Fault|null{
  const message=cut(value?.message,300),path=cut(value?.path,120);
  return message&&path.startsWith('/')?{place:'browser',path,message,stack:cut(value.stack,1500),agent:device(agent)}:null;
}
export function serverFault(error:unknown,path:string):Fault{
  const {message,stack}=error instanceof Error?error:{message:String(error),stack:''};
  return {place:'server',path:cut(path,120)||'/',message:cut(message,300)||'Tanpa pesan',stack:cut(stack,1500),agent:''};
}
/** The same fault gets the same name, whatever numbers are in it, so it is counted instead of listed again. */
export const nameOf=({place,path,message,stack}:Fault)=>createHash('sha256').update([place,path,message,/^\s*at .*/m.exec(stack)?.[0]??''].join('\n').replace(/\d+/g,'#')).digest('hex').slice(0,16);
