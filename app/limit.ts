/** Requests allowed in a minute. Far above what one streamer needs, so only a fault or abuse reaches it. */
export const perAccount=240,perOverlay=240;
/** AI requests allowed in a day, because each one costs money. */
export const wishes={account:10,everyone:100};
const windows=new Map<string,{until:number;used:number}>();
/** Counts inside this server process. The Vercel firewall limits each address before that; see docs/architecture.md. */
export function allow(key:string,most:number,now=Date.now()):boolean{
  let current=windows.get(key);
  if(!current||current.until<=now){
    if(windows.size>=5000) for(const [k,w] of windows) if(w.until<=now) windows.delete(k);
    if(windows.size>=5000) windows.clear(); // Made-up keys must not fill the memory.
    windows.set(key,current={until:now+60_000,used:0});
  }
  return ++current.used<=most;
}
