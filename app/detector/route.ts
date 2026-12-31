import {readFile} from 'node:fs/promises';
export async function GET(){
  const html=await readFile('spikes/001-ranked/AutoRank.html');
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"frame-ancestors 'self'; connect-src ws://127.0.0.1:4455",'Cache-Control':'no-store'}});
}
