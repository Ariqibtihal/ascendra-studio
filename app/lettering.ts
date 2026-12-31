/** Words written out in what the product counts: digits, W and stars. The film and the footer draw with it. */
export type Lettering={cols:number;rows:number;light:Float32Array};
const marks='1740W★',thin='·:+';
/** The same number for the same cell every time, 0 to 1, so the letters look worn but never jump. */
export const loose=(k:number)=>(k*7919)%97/97;
/** Fits the lines to the grid. `light` is 0 where nothing is written, and otherwise how much of the cell the letter covers. */
export function letter(lines:string[],cols:number,rows:number):Lettering{
  const fine=4,el=document.createElement('canvas');el.width=cols*fine;el.height=rows*fine;
  const pen=el.getContext('2d',{willReadFrequently:true})!,line=el.height/lines.length,face=(size:number)=>{pen.font=`800 expanded ${size}px "Archivo Variable",sans-serif`};
  face(100);
  const size=Math.min(...lines.map(text=>el.width/pen.measureText(text).width*100),line*1.32); // Capitals fill about .69 of the font size.
  face(size);pen.fillStyle='#fff';
  lines.forEach((text,i)=>pen.fillText(text,(el.width-pen.measureText(text).width)/2,line*(i+.5)+size*.345));
  const data=pen.getImageData(0,0,el.width,el.height).data,light=new Float32Array(cols*rows);
  for(let y=0;y<el.height;y++) for(let x=0;x<el.width;x++) light[(y/fine|0)*cols+(x/fine|0)]+=data[(y*el.width+x)*4+3]/255/fine/fine;
  return {cols,rows,light};
}
/** White at the top, deep blue at the foot. */
export const shade=(t:number)=>{const [a,b,k]=t<.5?[[244,248,255],[96,165,250],t*2]:[[96,165,250],[30,64,175],t*2-1];return `rgb(${a.map((v,i)=>v+(b[i]-v)*k|0)})`};
/** One picture on the way from one word to the next, 0 to 1. Written from the bottom up, and every cell flickers once.
 * `near` lights up the cells around the pointer, and `depth` says how far down to blue the foot goes. */
export function write(pen:CanvasRenderingContext2D,from:Lettering|null,to:Lettering,progress:number,cell:number,near?:{x:number;y:number;force:number}|null,depth=1){
  const {cols,rows}=to;
  pen.font=`600 ${cell*1.25}px "Geist Variable",sans-serif`;pen.textAlign='center';pen.textBaseline='middle';
  for(let row=0;row<rows;row++){
    const tone=shade(row/rows*depth);
    for(let col=0;col<cols;col++){
      const k=row*cols+col,due=(1-row/rows)*.62+loose(k)*.26,busy=progress>due&&progress<due+.12,light=(progress>due?to:from)?.light[k]??0;
      if(light<.18) continue;
      const x=(col+.5)*cell,y=(row+.5)*cell,pull=near?near.force*Math.max(0,1-Math.hypot(x-near.x,y-near.y)/(cell*11)):0;
      const pick=busy?(k*31+(progress*60|0))%marks.length:Math.min(marks.length-1,(loose(k+13)*.6+(1-row/rows)*.4)*marks.length|0);
      pen.fillStyle=busy||pull>.15?'#DBEAFE':tone;
      pen.globalAlpha=light<.55?.6:1;
      // Around the pointer the letters come loose and turn into other counts.
      pen.fillText(light<.55?thin[k%3]:marks[pull>.35?(pick+(pull*9|0))%marks.length:pick],x,y-pull*cell*.7);
    }
  }
  pen.globalAlpha=1;
}
/** Resolves once the letters can be measured. No space in the text: every font file has one, so it would fetch the Vietnamese and Cyrillic ones too. */
export const lettersReady=()=>Promise.all(['800 expanded 40px "Archivo Variable"','600 10px "Geist Variable"'].map(font=>document.fonts.load(font,'ASCENDRASTUDIO0147W★')));
