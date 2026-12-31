/** Left, top, width and height as parts of the shared window. */
export type Box=[number,number,number,number];
export const full:Box=[0,0,1,1];
type Picture={data:Uint8ClampedArray;width:number;height:number};
/** Moves each side of a rough drag onto the edge of the game picture next to it. A side without a clear edge stays where it was put. */
export function snap({data,width,height}:Picture,[x,y,w,h]:Box):Box{
  const at=(cx:number,cy:number)=>(cy*width+cx)*4;
  const change=(a:number,b:number)=>Math.abs(data[a]-data[b])+Math.abs(data[a+1]-data[b+1])+Math.abs(data[a+2]-data[b+2])>36;
  /** `line` runs across; `from` and `to` are the other two sides, a little inside so corners do not count. */
  function side(line:number,limit:number,from:number,to:number,upright:boolean){
    const reach=Math.max(6,Math.round(limit*.025)),inset=(to-from)*.05;
    let best:number|undefined,top=.5;
    for(let c=Math.max(0,line-reach);c<=Math.min(limit,line+reach);c++){
      if(c===0||c===limit) continue;
      let hits=0;
      for(let i=0;i<64;i++){const p=Math.min(Math.round(from+inset+(to-from-inset*2)*i/63),(upright?height:width)-1);if(upright?change(at(c-1,p),at(c,p)):change(at(p,c-1),at(p,c))) hits++}
      const share=hits/64;
      if(share>top||(share===top&&best!==undefined&&Math.abs(c-line)<Math.abs(best-line))){top=share;best=c}
    }
    // Without a clear edge, the end of the window is the next best guess.
    return best??(line<=reach?0:line>=limit-reach?limit:line);
  }
  let l=Math.round(x*width),t=Math.round(y*height),r=Math.round((x+w)*width),b=Math.round((y+h)*height);
  l=side(l,width,t,b,true);r=side(r,width,t,b,true);t=side(t,height,l,r,false);b=side(b,height,l,r,false);
  return r-l<16||b-t<16?[x,y,w,h]:[l/width,t/height,(r-l)/width,(b-t)/height];
}
/** What to say about a marked area, or nothing when it looks right. */
export function doubt([,,w,h]:Box,width:number,height:number):string{
  const wide=Math.round(w*width),shape=wide/Math.max(1,h*height);
  if(shape<1.5||shape>2.6) return 'Layar game biasanya melebar. Tandai gambar game saja, tanpa tombol dan chat di sekitarnya.';
  // Measured on nine recorded matches: Win and Lose were read down to 480 pixels, stars only from 800.
  return wide<800?`Gambar game cuma ${wide} piksel lebarnya. Win dan Lose biasanya tetap terbaca, tapi bintang bisa terlewat. Besarkan jendelanya sampai 800 piksel kalau bisa.`:'';
}
