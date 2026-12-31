// Draws the grounds behind the pictures of the landing page, the guide and Tampilan: node scripts/film-art.mjs
// A graphics card prepares every kind of gradient the first time it is shown, which made the first scroll stutter. A picture is always the same work.
// Only needed when one of these pictures has to change. `sharp` comes with Next.js.
import sharp from 'sharp';
const mix=(stops,t)=>{
  const i=stops.findIndex(([at])=>t<=at);if(i===0) return stops[0][1];if(i<0) return stops.at(-1)[1];
  const [[a,from],[b,to]]=[stops[i-1],stops[i]],k=(t-a)/(b-a),alpha=from[3]+(to[3]-from[3])*k;
  // As CSS does it: a see-through colour does not tint its neighbour.
  return [...[0,1,2].map(c=>alpha?(from[c]*from[3]*(1-k)+to[c]*to[3]*k)/alpha:to[c]),alpha];
};
const over=(top,under)=>{const a=top[3]+under[3]*(1-top[3]);return [...[0,1,2].map(c=>a?(top[c]*top[3]+under[c]*under[3]*(1-top[3]))/a:0),a]};
const css=(hex,a=1)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).concat(a);
/** `w` and `h` are the size on the page, `scale` how many picture pixels go into one of those, `fine` how often each is sampled. */
async function draw(name,w,h,scale,at,fine=1,alpha=100,lossless=false){
  const width=Math.round(w*scale),height=Math.round(h*scale),data=Buffer.alloc(width*height*4);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    let sum=[0,0,0,0];
    for(let i=0;i<fine*fine;i++){const c=at((x+(i%fine+.5)/fine)/width*w,(y+(Math.floor(i/fine)+.5)/fine)/height*h);sum=[...[0,1,2].map(k=>sum[k]+c[k]*c[3]),sum[3]+c[3]]}
    const a=sum[3];data.set([...[0,1,2].map(k=>a?sum[k]/a:0),a/fine/fine*255].map(Math.round),(y*width+x)*4);
  }
  const {size}=await sharp(data,{raw:{width,height,channels:4}}).webp({lossless,quality:98,alphaQuality:alpha,effort:6}).toFile(`app/film/art/${name}.webp`);
  console.log(name.padEnd(8),`${width}x${height}`,(size/1024).toFixed(1)+' KB');
}
const ice=a=>[147,197,253,a];
const game=[[0,css('#2A5BD0')],[.42,css('#142C6B')],[.82,css('#0A1430')]],field=(w,h)=>(x,y)=>mix(game,Math.hypot((x-w/2)/(w*.9),(y-h*.24)/(h*1.3)));
const turn=(x,y)=>(Math.atan2(x,-y)*180/Math.PI+360)%18;
/** Smooth random hills, for the ground of the map. */
const spot=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},ease=t=>t*t*(3-2*t);
const hills=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return (spot(i,j)*(1-u)+spot(i+1,j)*u)*(1-v)+(spot(i,j+1)*(1-u)+spot(i+1,j+1)*u)*v};
const rough=(x,y)=>hills(x,y)*.55+hills(x*2.1+7,y*2.1+3)*.28+hills(x*4.3+1,y*4.3+9)*.17,near=(d,w)=>Math.max(0,1-Math.abs(d)/w);
/** A battlefield seen from above, belonging to no game: grass, a river, and a path across it. */
function map(x,y){
  const n=rough(x/70,y/70),bend=(rough(x/160+20,y/160)-.5)*120,river=(x-480)*.42+(y-270)*.9+bend,path=(x-480)*.5-(y-270)*.86+bend*.5;
  let c=mix([[.25,css('#16302A')],[.5,css('#24493A')],[.75,css('#3C6A48')]],n);
  c=over([...css('#A08A5E').slice(0,3),.75*ease(Math.min(1,near(path,62)*1.8))],c);c=over([...css('#2F7F9E').slice(0,3),.9*ease(Math.min(1,near(river,58)*2))],c);
  return over([4,8,14,.16+.4*Math.min(1,Math.hypot((x-480)/620,(y-270)/380))],c);
}
/** One stair of glass, lit from above. The upper 18px are the step itself. The rest is its front, which ends in the black of the page. */
function stair(x,y){
  if(y<18) return css('#4C8DF8',(.13+.42*(y/18)**2)*(1-.6*ease(Math.max(0,x/390-.7)/.3)));
  const down=1-(y-18)/382,front=over(css('#60A5FA',.2*Math.exp(-(((x/390-.36)/.46)**2)-((y-18)/120)**2)),css('#2563EB',.62*down**2.1));
  return x<2?over(css('#BFDBFE',.42*down**3),front):front;
}
await Promise.all([
  // The game on the phone in the guide: its light and its rays.
  draw('play',588,331,1.25,(x,y)=>over(ice((turn(x-294,y-79.4)+14)%18<7?.1:0),field(588,331)(x,y)),3),
  // What the overlay is tried on in Tampilan.
  draw('map',960,540,.66,map,2),
  // One of the three stairs of "Pasang sekali".
  draw('stair',390,400,.5,stair,3,100,true),
  // The room "Cara kerja" and the short films next to the questions stand in, dark enough to need every shade.
  draw('room',640,384,.5,(x,y)=>mix([[0,css('#14213F')],[.55,css('#0E1017')],[1,css('#0C0D10')]],Math.hypot((x-544)/768,y/537.6)),1,100,true),
]);
