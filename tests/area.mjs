import assert from 'node:assert/strict';
import {doubt,full,snap} from '../app/area.ts';
/** A dark window with a bright, noisy game picture at the given place. */
function picture(width,height,[l,t,w,h]){
  const data=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){const k=(y*width+x)*4,inside=x>=l&&x<l+w&&y>=t&&y<t+h;data[k]=inside?120+(x*7+y*3)%9:20;data[k+1]=inside?150:20;data[k+2]=inside?90:24;data[k+3]=255}
  return {data,width,height};
}
const near=(a,b)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-9,`${a} bukan ${b}`)),part=([l,t,w,h],W,H)=>[l/W,t/H,w/W,h/H];
const game=[260,150,1000,560],shot=picture(1600,880,game);
near(snap(shot,part([280,140,966,582],1600,880)),part(game,1600,880));
near(snap(shot,part([245,165,1030,530],1600,880)),part(game,1600,880));
// Far from any edge the box stays, and near the end of the window it goes there.
near(snap(shot,part([500,300,400,200],1600,880)),part([500,300,400,200],1600,880));
near(snap(picture(800,400,[0,0,0,0]),[.01,.01,.98,.98]),full);
assert.equal(doubt(part(game,1600,880),1600,880),'');
assert.match(doubt([0,0,.5,.5],1280,720),/640 piksel/);
assert.match(doubt([0,0,.3,1],1920,1080),/melebar/);
