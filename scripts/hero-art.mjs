// Draws the landscape of the hero on the landing page: node scripts/hero-art.mjs [hill] [hill-small] [cloud-a] [cloud-b]
// A hill of rice terraces, the stairs of the logo as they are found in Indonesia: flooded steps that mirror the sky, going down into the black of the page.
// Everything is computed here, nothing is traced or taken from a photo. Only needed when the picture has to change. `sharp` comes with Next.js.
import sharp from 'sharp';
const order=new Uint8Array(512),ways=[[1,0],[-1,0],[0,1],[0,-1],[.7071,.7071],[-.7071,.7071],[.7071,-.7071],[-.7071,-.7071]];
/** The same seed always gives the same landscape. */
function shuffle(seed){
  const a=[...Array(256).keys()];
  for(let i=255;i>0;i--){seed=(seed*16807)%2147483647;const j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}
  for(let i=0;i<512;i++) order[i]=a[i&255];
}
const curve=t=>t*t*t*(t*(t*6-15)+10),corner=(i,j,dx,dy)=>{const w=ways[order[(order[i&255]+j)&255]&7];return w[0]*dx+w[1]*dy};
function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),dx=x-i,dy=y-j,u=curve(dx),v=curve(dy);
  return (corner(i,j,dx,dy)*(1-u)+corner(i+1,j,dx-1,dy)*u)*(1-v)+(corner(i,j+1,dx,dy-1)*(1-u)+corner(i+1,j+1,dx-1,dy-1)*u)*v;
}
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),step=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const [above,sky,horizon,deep,earth,lit,haze]=['#1F5BE8','#5E9DFB','#A6CDFF','#081230','#153582','#4C86F5','#8DBBFF'].map(hex),page=[10/255,10/255,11/255],sun=[-.62,.55,-.56];

/** `w` and `h` are the size on the page, `scale` how many picture pixels go into one of those, `fine` how often each of them is sampled. */
async function hill(name,w,h,scale,fine,quality,o){
  shuffle(o.seed);
  const W=Math.round(w*scale),H=Math.round(h*scale),cols=W*fine,rows=H*fine,focal=cols/o.span,eye=rows*o.eye,flat=o.flat;
  /** The ground before the steps are cut into it: one wide hill with folds. */
  const ground=(x,z)=>{
    const a=x+110*noise(x/460+3,z/460)+34*noise(x/170,z/170+9),b=z+o.bend*(noise(x/330+.4,z/900+5)+.42*noise(x/140+4,z/420)+.13*noise(x/58,z/160));
    return o.high*(1.04-1.02*Math.sqrt((a/o.wide)**2+((b-o.at)/o.deep)**2+.006))+14*noise(x/300,z/300+2);
  };
  const cut=(x,z)=>{const y=ground(x,z)/o.step,k=Math.floor(y),f=y-k;return {k,f,y:(k+step(flat,.99,f))*o.step}};
  const colour=(x,z,s)=>{
    const e=1.6,dx=cut(x+e,z).y-cut(x-e,z).y,dz=cut(x,z+e).y-cut(x,z-e).y,l=Math.hypot(dx,2*e,dz),down=s.y-o.cam,steep=Math.abs(down)/Math.hypot(x,down,z);let c;
    if(s.f<flat){
      // Water. Seen from afar it mirrors the horizon, from nearby the sky above, and at the back the wall behind it.
      const t=clamp(1.02-steep*4.2+noise(x/60,z/14)*.1+noise(x/14,z/3.4)*.03);
      c=t>.5?mix(sky,horizon,t*2-1):mix(above,sky,t*2);c=mix(c,earth,.62*step(flat-.2,flat,s.f));
    }else{
      const light=clamp((-dx*sun[0]+2*e*sun[1]-dz*sun[2])/l),up=step(flat,.99,s.f);
      c=mix(mix(mix(deep,earth,.18+.82*up),lit,light*.7*up*up),deep,.22*(.5+.5*noise(x/3,s.y/1.4+z/5))*(1-up));
    }
    return mix(c,haze,clamp(1-Math.exp(-Math.max(0,z-900)/900)));
  };
  const seen=new Float32Array(cols*rows*4);
  // Every column looks along one line over the ground, from near to far, and keeps what is not hidden behind something nearer.
  for(let i=0;i<cols;i++){
    let top=rows,last=null,z=o.near,was=-1e9;const way=(i+.5-cols/2)/focal;
    while(z<2600&&top>0){
      const x=way*z,s=cut(x,z);if(s.k<-3&&z>o.at) break;
      const y=eye-(s.y-o.cam)/z*focal,away=s.y<was;was=s.y;
      // A wall that faces away is never seen. Drawing it would leave a dotted line along every far edge.
      if(y<top&&!(away&&s.f>=flat)){
        const c=colour(x,z,s),from=Math.max(0,Math.floor(y)),long=top-y;
        for(let r=from;r<top;r++) seen.set([...(last&&last.k===s.k&&long>1.5?mix(last.c,c,clamp((top-r)/long)):c),1],(r*cols+i)*4);
        top=from;last={c,k:s.k};
      }else last=null;
      z+=Math.max(.3,z*.0006);
    }
  }
  const out=Buffer.alloc(cols*rows*4);
  for(let i=0;i<cols;i++) for(let r=0;r<rows;r++){
    // Above the hill the picture is empty. The sky behind it belongs to the page.
    const at=(r*cols+i)*4,v=r/rows;if(!seen[at+3]&&v<=.7) continue;
    const dark=seen[at+3]?step(o.fade[0],o.fade[1],v):1,left=1-dark;
    [1.9,1.45,1.08].forEach((p,k)=>{out[at+k]=Math.round(clamp(seen[at+k]*left**p+page[k]*dark)*255)});out[at+3]=255;
  }
  const small=await sharp(out,{raw:{width:cols,height:rows,channels:4}}).resize(W,H,{kernel:'lanczos3'}).raw().toBuffer();
  // What is empty gets the colour of the edge under it. Black there would show through as a dotted line once the picture is compressed.
  for(let at=(W*(H-1)-1)*4;at>=0;at-=4) if(small[at+3]<250) small.copy(small,at,at+W*4,at+W*4+3);
  await save(name,sharp(small,{raw:{width:W,height:H,channels:4}}),{quality,alphaQuality:90});
}
/** A thin cloud, soft all the way through, so it needs no blur on the page. */
async function cloud(name,w,h,seed,cover){
  shuffle(seed);
  const out=Buffer.alloc(w*h*4,255),layers=(x,y)=>{let sum=0,part=.5;for(let k=0;k<5;k++){sum+=part*noise(x,y);x=x*2.03+7;y=y*2.03+3;part*=.5}return sum};
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const u=x/w*2-1,v=y/h*2-1,bend=layers(u*1.5+4,v*1.5),thick=layers(u*2.1+bend*1.2,v*3.4+bend*.9+9)+cover-.95*Math.hypot(u*.98,v*1.05+.12*Math.sin(u*2.4))**1.7;
    out[(y*w+x)*4+3]=Math.round(255*.86*step(0,.74,thick)*step(1,.62,Math.abs(u))*step(1,.55,Math.abs(v)));
  }
  await save(name,sharp(out,{raw:{width:w,height:h,channels:4}}).blur(2.2),{quality:60,alphaQuality:82});
}
async function save(name,picture,how){
  const {size,width,height}=await picture.webp({effort:6,smartSubsample:true,...how}).toFile(`app/film/art/${name}.webp`);
  console.log(name.padEnd(11),`${width}x${height}`,(size/1024).toFixed(1)+' KB');
}
const wide={seed:31,span:1.78,eye:.27,cam:150,high:158,wide:900,deep:520,at:980,near:300,step:10,flat:.66,bend:180,fade:[.42,.95]};
const all={
  hill:()=>hill('hill',2560,600,1.25,2,72,wide),
  // A phone shows the top of the same hill from closer by. The window covers what follows, so that is only the dark foot.
  'hill-small':()=>hill('hill-small',480,640,2,2,70,{...wide,span:.62,eye:.2,wide:520,deep:480,near:220,bend:170,fade:[.26,.62]}),
  'cloud-a':()=>cloud('cloud-a',460,180,11,.5),
  'cloud-b':()=>cloud('cloud-b',400,150,29,.46),
};
for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(all)) await all[name]();
