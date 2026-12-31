import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Easing,interpolate,useVideoConfig} from 'remotion';
import {letter,lettersReady,write,type Lettering} from '../lettering';
const out=Easing.bezier(.23,1,.32,1),both=Easing.bezier(.77,0,.175,1);
const keep={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
/** Something arriving, and something moving across the picture. Both run from 0 to 1 unless told otherwise. */
export const enter=(frame:number,from:number,length=18,a=0,b=1)=>interpolate(frame,[from,from+length],[a,b],{...keep,easing:out});
export const travel=(frame:number,from:number,length=26,a=0,b=1)=>interpolate(frame,[from,from+length],[a,b],{...keep,easing:both});
export const steady=(frame:number,from:number,length:number,a=0,b=1)=>interpolate(frame,[from,from+length],[a,b],keep);
/** The film is laid out in real pixels, so on a phone it gets another arrangement instead of tiny text. */
export function useStage(){const {width,height}=useVideoConfig();return {width,height,wide:width>640}}
/** A word written cell by cell, `progress` from 0 to 1. */
export function Word({text,cols,rows,progress,cell}:{text:string;cols:number;rows:number;progress:number;cell:number}){
  const canvas=useRef<HTMLCanvasElement>(null),[word,set]=useState<Lettering>();
  useEffect(()=>{let gone=false;void lettersReady().then(()=>{if(!gone) set(letter([text],cols,rows))});return ()=>{gone=true}},[text,cols,rows]);
  useLayoutEffect(()=>{
    const pen=canvas.current?.getContext('2d');if(!pen||!word) return;
    pen.setTransform(2,0,0,2,0,0);pen.clearRect(0,0,cols*cell,rows*cell);write(pen,null,word,progress,cell,null,.66);
  },[word,progress,cols,rows,cell]);
  return <canvas ref={canvas} width={cols*cell*2} height={rows*cell*2} style={{display:'block',width:cols*cell,height:rows*cell}}/>;
}
export const Star=({lit,size}:{lit:number;size:number})=><svg viewBox="0 0 22 22" width={size} height={size} style={{display:'block',fill:lit>.5?'var(--gold)':'rgb(255 255 255/.14)',scale:String(1+.35*Math.sin(Math.PI*lit)),overflow:'visible'}}><path d="m11 .5 3.2 6.7 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3L.5 8.2l7.3-1Z"/></svg>;
/** Text that settles letter by letter out of the digits it was read from. */
export function decode(text:string,progress:number,frame:number){
  const sure=progress*text.length;
  return progress<=0?'':[...text].map((c,i)=>i<sure||c===' '?c:i<sure+4?'0147W+'[(frame+i*5)%6]:'').join('');
}
/** The stairs of a session: up for a win, down for a loss. Drawn up to `step`, which may lie between two matches. */
export function Steps({won,step,width,height}:{won:boolean[];step:number;width:number;height:number}){
  let level=0;
  const levels=won.map(w=>level+=w?1:-1),top=Math.max(1,...levels),low=Math.min(0,...levels),x=(i:number)=>i/(won.length+1)*width,y=(v:number)=>(top-v)/(top-low)*height;
  // Measured by hand, so the line and the dots stay together at every frame.
  const points=[[0,y(0)],[x(1),y(0)],...levels.flatMap((v,i)=>[[x(i+1),y(v)],[x(i+2),y(v)]])],reach=x(1+step);
  const shown=points.filter(([px])=>px<=reach+.01),last=shown[shown.length-1],line=`M${shown.map(p=>p.join(' ')).join('L')}H${Math.max(last[0],reach)}`;
  return <svg width={width} height={height} style={{display:'block',overflow:'visible',fill:'none',stroke:'var(--accent)',strokeWidth:2.5,strokeLinejoin:'round',strokeLinecap:'round'}}>
    <path d={`M0 ${y(0)}H${width}`} stroke="rgb(255 255 255/.12)" strokeWidth={1} strokeDasharray="3 6"/>
    <path stroke="none" fill="rgb(96 165 250/.1)" d={`${line}V${y(low)}H0Z`}/><path d={line}/>
    {levels.map((v,i)=>{const seen=Math.max(0,Math.min(1,(step-i-.42)*5));return seen>0&&<circle key={i} cx={x(i+1.5)} cy={y(v)} r={6*(.6+.4*seen)} opacity={seen} fill={won[i]?'var(--accent)':'#0E1424'}/>})}
  </svg>;
}
