const told=new Set<string>();
/** Tells the server that something broke on this page. At most three different things for each visit. */
export function broke(error:unknown){
  const {name='Error',message=String(error),stack='',digest}=(error??{}) as Partial<Error>&{digest?:string};
  // With a digest the server knows already. A lost connection or a browser extension is not our fault to fix.
  if(digest||told.size>2||told.has(message)||name==='AbortError'||/failed to fetch|networkerror|load failed|resizeobserver/i.test(message)||/-extension:\/\//.test(stack)) return;
  told.add(message);
  void fetch('/api/error',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({path:location.pathname,message:`${name}: ${message}`.slice(0,600),stack:stack.slice(0,3000)})}).catch(()=>{});
}
/** Listens for whatever nobody caught, on this page or in the detector inside it. */
export function listen(page:Window){
  page.addEventListener('error',e=>{if(e.error) broke(e.error)});
  page.addEventListener('unhandledrejection',e=>broke(e.reason));
}
