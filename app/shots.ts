export type Frame=HTMLImageElement|HTMLCanvasElement;
/** The frame lives in the detector's own document, so `instanceof` would not recognise it here. */
export const extent=(frame:Frame):[number,number]=>'naturalWidth' in frame?[frame.naturalWidth,frame.naturalHeight]:[frame.width,frame.height];
export type Shot={id:number;at:number;label:string;url:string};
const most=12,wide=800;
/** Remembers the last screens the detector recognised, so a report can show them. They stay in this tab until the streamer picks one. */
export function keep(shots:Shot[],frame:Frame,label:string|null,now=Date.now()):Shot[]{
  if(!label||label==='Lobby') return shots;
  const last=shots.at(-1),same=last?.label===label&&now-last.at<30_000;
  if(same&&now-last.at<1500) return shots;
  const canvas=document.createElement('canvas'),[w,h]=extent(frame);
  canvas.width=Math.min(wide,w);canvas.height=Math.round(canvas.width*h/w);
  canvas.getContext('2d')?.drawImage(frame,0,0,canvas.width,canvas.height);
  // The same screen a moment later replaces the earlier picture, because the numbers settle last.
  return [...same?shots.slice(0,-1):shots,{id:same?last.id:(last?.id??0)+1,at:now,label,url:canvas.toDataURL('image/jpeg',.72)}].slice(-most);
}
/** The pictures closest to a match, or the newest ones, in the order they were taken. */
export const near=(shots:Shot[],at:number|null)=>(at===null?shots.slice(-6):[...shots].sort((a,b)=>Math.abs(a.at-at)-Math.abs(b.at-at)).slice(0,6)).sort((a,b)=>a.at-b.at);
