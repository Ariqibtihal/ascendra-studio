// Magic Chess: Go Go. After a ranked match one screen says everything: the emblem, the stars, the place and what the match was worth.
// The banners VICTORY and DEFEAT are not used, because every round has them. What is known about the game is in docs/mcgg.md.
// Lengths are in heights of the emblem picture, measured from its middle.
const chessTiers=['Warrior','Elite','Master','Grandmaster','Epic','Legend'];
const chessCrowns=[['Mythic',0],['Mythical Honor',100],['Mythical Glory',200],[immortal,400]];
const chessDivisions=[3,3,4,7,9,10],chessRoman=['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
/** The nine stars around the emblem, from the lower left over the top. */
const chessRing=[[-.631,.058],[-.584,-.181],[-.442,-.378],[-.25,-.53],[-.005,-.59],[.24,-.53],[.432,-.378],[.574,-.181],[.621,.058]];
const chessPaper=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const chessUnit=320;
const sizeOf=source=>[source.videoWidth||source.naturalWidth||source.width,source.videoHeight||source.naturalHeight||source.height];
/** The sides of the rank screen are plain blue. Anything else is not worth a search. */
function chessBlue({data,width}){
  let blue=0,all=0;
  for(let y=24;y<78;y+=3) for(const from of [.03,.8]) for(let i=0;i<9;i++){
    const k=4*(y*width+Math.round(width*(from+i*.0175))),r=data[k],g=data[k+1],b=data[k+2];
    all++;if(b>r+14 && b>g+14) blue++;
  }
  return blue/all>.62;
}
/** The emblem in the middle, or left of it once the quests slide in. */
function chessEmblem(source){
  const view=shrink(source);
  if(!chessBlue(view)) return null;
  const middle=[-2,0,2],left=[];
  for(let x=-.205;x<=-.135;x+=2/view.width) left.push(Math.round(x*view.width));
  const found=emblems.map(({label,patches})=>{
    let best={label,score:-1};
    for(const p of patches) if([30,34,38].includes(p.h)) for(let cy=28;cy<=40;cy+=2) for(const dx of [...middle,...left]){
      const score=correlate(view,p,cy,dx);
      if(score>best.score) best={label,score,cy,dx,h:p.h,p};
    }
    return best;
  }).sort((a,b)=>b.score-a.score);
  const [best]=found;
  if(best.score<.58) return null;
  for(let i=0;i<2;i++) for(const p of emblems.find(e=>e.label===best.label).patches) if(Math.abs(p.h-best.h)<=2)
    for(let cy=best.cy-1;cy<=best.cy+1;cy++) for(let dx=best.dx-1;dx<=best.dx+1;dx++){
      const score=correlate(view,p,cy,dx);
      if(score>best.score) Object.assign(best,{score,cy,dx,h:p.h});
    }
  const [w,h]=sizeOf(source),unit=h/90;
  return {label:best.label,score:best.score,next:found.find(f=>f.label!==best.label)?.score??0,x:w/2+best.dx*unit,y:best.cy*unit,h:best.h*unit};
}
/** Draws a part of the picture so that the emblem would be `chessUnit` high. */
function chessPart(source,at,[x,y,w,h]){
  const cw=Math.round(w*chessUnit),ch=Math.round(h*chessUnit);
  chessPaper.canvas.width=cw;chessPaper.canvas.height=ch;
  chessPaper.imageSmoothingQuality='high';
  chessPaper.drawImage(source,at.x+x*at.h,at.y+y*at.h,w*at.h,h*at.h,0,0,cw,ch);
  return {w:cw,h:ch,d:chessPaper.getImageData(0,0,cw,ch).data};
}
/** Connected shapes of the pixels that pass `lit`, from left to right. */
function chessShapes({w,h,d},lit){
  const mark=new Int32Array(w*h),found=[];
  for(let i=0;i<mark.length;i++) if(!lit(d[4*i],d[4*i+1],d[4*i+2])) mark[i]=-1;
  for(let i=0;i<mark.length;i++){
    if(mark[i]) continue;
    const id=found.length+1,queue=[i];
    let left=w,right=0,top=h,bottom=0,area=0;
    mark[i]=id;
    while(queue.length){
      const k=queue.pop(),x=k%w,y=(k-x)/w;
      area++;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
      for(const [n,ok] of [[k-1,x>0],[k+1,x<w-1],[k-w,y>0],[k+w,y<h-1]]) if(ok && !mark[n]){mark[n]=id;queue.push(n);}
    }
    found.push({id,left,top,right,bottom,area,width:right-left+1,height:bottom-top+1,edge:!left || !top || right===w-1 || bottom===h-1});
  }
  return found.sort((a,b)=>a.left-b.left).map(g=>({...g,bits:()=>{
    const bits=[];
    for(let j=0;j<20;j++) for(let i=0;i<14;i++) bits.push(mark[(g.top+Math.floor((j+.5)*g.height/20))*w+g.left+Math.floor((i+.5)*g.width/14)]===g.id);
    return bits;
  }}));
}
const chessKnown=[];
function chessDigit(shape){
  if(!chessKnown.length) for(const font of ['Roboto','Arial','Segoe UI','Tahoma']) for(const weight of [400,700]) for(const char of '0123456789'){
    chessPaper.canvas.width=chessPaper.canvas.height=80;
    chessPaper.fillStyle='black';chessPaper.fillRect(0,0,80,80);
    chessPaper.font=`${weight} 56px ${font}`;chessPaper.fillStyle='white';chessPaper.fillText(char,12,62);
    const [g]=chessShapes({w:80,h:80,d:chessPaper.getImageData(0,0,80,80).data},r=>r>127).sort((a,b)=>b.area-a.area);
    chessKnown.push({char,bits:g.bits(),slim:g.width/g.height});
  }
  const bits=shape.bits(),slim=shape.width/shape.height,best={};
  for(const d of chessKnown){
    // A narrow shape stretched to the grid looks like anything, so its width counts too.
    let errors=Math.abs(slim-d.slim)*120;
    for(let i=0;i<bits.length;i++) if(bits[i]!==d.bits[i]) errors++;
    if(!(errors>=best[d.char])) best[d.char]=errors;
  }
  const [[char,first],[,second]]=Object.entries(best).sort((a,b)=>a[1]-b[1]);
  return first<=62 && second-first>=8?char:null;
}
// The letters are white or cream, on blue or purple: green tells them apart best.
const chessLevels=[225,212,200,188,176,164,152],chessSmall=[186,176,166,156,146,136];
/** The answer most thresholds agree on. Two that disagree equally give none. */
function chessVote(read,levels=chessLevels){
  const votes={};
  for(const level of levels){const v=read((r,g)=>g>=level);if(v!=null) votes[v]=(votes[v]||0)+1;}
  const [first,second]=Object.entries(votes).sort((a,b)=>b[1]-a[1]);
  return first && first[1]>=2 && first[1]>(second?.[1]??0)?first[0]:null;
}
/** The number on the plate above a Mythic emblem. */
function chessPlate(source,at){
  const part=chessPart(source,at,[-.3,-.68,.6,.26]);
  const text=chessVote(lit=>{
    const all=chessShapes(part,lit).filter(g=>!g.edge && g.height>=chessUnit*.055 && g.height<=chessUnit*.115 && g.width<g.height);
    // The horns below the plate shine as well. The digits are one line around the middle.
    const line=all.filter(g=>Math.abs((g.left+g.right)/2-part.w/2)<chessUnit*.16).filter((g,_,row)=>row.every(o=>Math.abs(o.top-g.top)<=chessUnit*.02 || o.area<g.area));
    if(!line.length || line.length>4) return null;
    for(let i=1;i<line.length;i++) if(line[i].left-line[i-1].right>chessUnit*.05 || Math.abs(line[i].height-line[0].height)>chessUnit*.02) return null;
    const middle=(line[0].left+line.at(-1).right)/2-part.w/2;
    if(Math.abs(middle)>chessUnit*.05) return null;
    const read=line.map(g=>chessDigit(g));
    return read.includes(null) || (read.length>1 && read[0]==='0')?null:read.join('');
  });
  return text===null?null:Number(text);
}
/** Small digits are compared as a picture: at this size the video has already washed their edges out. */
const chessBox={w:26,h:32},chessDrawn={};
function chessGray(d){
  const v=[];for(let i=0;i<d.length;i+=4) v.push(d[i+1]);
  const mean=v.reduce((a,b)=>a+b)/v.length,norm=Math.sqrt(v.reduce((s,a)=>s+(a-mean)**2,0));
  return {spread:norm/Math.sqrt(v.length),v:v.map(a=>(a-mean)/(norm||1))};
}
/** Every digit as the game draws it. `cap` is the height of a digit in the font. */
function chessDraw(chars,fonts,weights,talls,edge){
  const {w,h}=chessBox;
  return [...chars].flatMap(char=>fonts.flatMap(([font,cap])=>weights.flatMap(weight=>talls.map(tall=>{
    chessPaper.canvas.width=w;chessPaper.canvas.height=h;
    chessPaper.fillStyle='#808080';chessPaper.fillRect(0,0,w,h);
    chessPaper.font=`${weight} ${tall/cap}px ${font}`;chessPaper.textAlign='center';chessPaper.lineWidth=edge;chessPaper.strokeStyle='#505050';chessPaper.fillStyle='white';
    chessPaper.strokeText(char,w/2,h/2+tall/2);chessPaper.fillText(char,w/2,h/2+tall/2);
    return {char,v:chessGray(chessPaper.getImageData(0,0,w,h).data).v};
  }))));
}
/** How well each digit fits around a point, at its best position within dx and dy. */
function chessFit(source,from,digits,dx,dy){
  const {w,h}=chessBox,all=chessPart(source,from,[(-dx-w/2)/chessUnit,(-dy-h/2)/chessUnit,(w+2*dx)/chessUnit,(h+2*dy)/chessUnit]),best={};let spread=0;
  for(let y=0;y<=2*dy;y++) for(let x=0;x<=2*dx;x++){
    const d=[];for(let j=0;j<h;j++) for(let i=0;i<w;i++) d.push(0,all.d[4*((j+y)*all.w+i+x)+1],0,0);
    const seen=chessGray(d);
    if(x===dx && y===dy) spread=seen.spread;
    for(const {char,v} of digits){let dot=0;for(let i=0;i<v.length;i++) dot+=v[i]*seen.v[i];if(!(dot<=best[char])) best[char]=dot;}
  }
  return {best,spread};
}
/** What the match was worth: 1 to 4 in a font with serifs. */
function chessWorth(source,at,x,y,tall){
  chessDrawn.worth??=chessDraw('1234',[['Noto Serif',.714],['Cambria',.64],['Times New Roman',.676]],[400,700],[23,24.5],2);
  const {best}=chessFit(source,{x:at.x+x*at.h,y:at.y+y*at.h,h:at.h*tall*chessUnit/24},chessDrawn.worth,2,2);
  const [[first,score],[,second]]=Object.entries(best).sort((a,b)=>b[1]-a[1]);
  return score>=.65 && score-second>=.03?first:null;
}
/** First place is worth +4, fourth +1, fifth -1 and last place -4. */
const chessUsual=worth=>worth>0?5-worth:4-worth;
/** The place stands just left of the star. The edge of the banner runs through it. */
function chessPlace(source,from,worth){
  chessDrawn.place??=chessDraw('12345678',[['Roboto',.716],['Arial',.716]],[500],[21,22.5,24],3);
  const {best,spread}=chessFit(source,{...from,x:from.x-(.036+chessBox.w/2/chessUnit)*from.h},chessDrawn.place,5,3);
  const order=Object.entries(best).sort((a,b)=>b[1]-a[1]),[[first,score],[,second]]=order;
  // What the match was worth settles a close call. It never replaces what was read clearly.
  const usual=chessUsual(worth),near=best[usual]>=.4 && score-best[usual]<=.06;
  return {place:near?usual:score>=.6 && score-second>=.08?Number(first):null,blank:spread<28,order,spread};
}
/** Looks between the star and the digit for a cross. The upright of a plus can be much dimmer than its bar, so no threshold is used. */
function chessPlus({w,d},from,to,top,bottom){
  const mean=(x,y,dx,dy)=>{let sum=0;for(let i=2;i<=4;i++) sum+=d[4*((y+i*dy)*w+x+i*dx)+1];return sum/3;};
  let bar=0,cross=0;
  for(let y=top;y<=bottom;y++) for(let x=from;x<=to;x++){
    const corner=(mean(x,y,-1,-1)+mean(x,y,1,-1)+mean(x,y,-1,1)+mean(x,y,1,1))/4;
    const flat=Math.min(mean(x,y,-1,0),mean(x,y,1,0))-corner,up=Math.min(mean(x,y,0,-1),mean(x,y,0,1))-corner;
    bar=Math.max(bar,flat);cross=Math.max(cross,Math.min(flat,up));
  }
  return bar<25?null:cross/bar>=.4?true:cross/bar<=.2?false:null;
}
/** The line below the rank: "Peringkat 2 ★ +3", or only "★ +3" after a 4v4. */
function chessLine(source,at){
  const part=chessPart(source,at,[-.1,.68,1.6,.36]);
  const stars=chessShapes(part,(r,g,b)=>r>205 && g>150 && b<150 && r-b>80)
    .filter(g=>g.width>chessUnit*.055 && g.width<chessUnit*.13 && g.height>chessUnit*.055 && g.height<chessUnit*.14 && g.area/(g.width*g.height)>.34 && g.area/(g.width*g.height)<.78);
  for(const star of stars.reverse()){
    const middle=(star.top+star.bottom)/2,near=g=>Math.abs((g.top+g.bottom)/2-middle)<chessUnit*.045;
    const worth=chessVote(lit=>{
      const [digit,...rest]=chessShapes(part,lit).filter(g=>g.left>star.right+chessUnit*.04 && g.left<star.right+chessUnit*.24 && near(g) && g.height>=chessUnit*.05 && g.height<=chessUnit*.11);
      if(!digit || rest.length) return null;
      const n=chessWorth(source,at,(digit.left+digit.width/2)/chessUnit-.1,(digit.top+digit.height/2)/chessUnit+.68,digit.height/chessUnit);
      const plus=n && chessPlus(part,star.right+5,digit.left-5,digit.top+4,digit.bottom-4);
      return plus===null?null:`${plus?'+':'-'}${n}`;
    },chessSmall);
    if(worth===null) continue;
    const {place,blank}=chessPlace(source,{...at,x:at.x+(star.left/chessUnit-.1)*at.h,y:at.y+(middle/chessUnit+.68)*at.h},Number(worth));
    // The first four win stars and the others lose them. When the two disagree, one of them was read wrong.
    if(place!==null && (place<=4)!==(Number(worth)>0)) return null;
    return {worth:Number(worth),place,blank};
  }
  return null;
}
/** I to X below the emblem. Counts the strokes at three heights, so the font does not matter. */
function chessDivision(source,at){
  const part=chessPart(source,at,[-.3,.475,.6,.16]);
  const found=chessVote(lit=>{
    const all=chessShapes(part,lit).filter(g=>g.height>=chessUnit*.055 && g.top<chessUnit*.09);
    if(!all.length || all.some(g=>g.left<=0 || g.right>=part.w-1)) return null;
    const top=Math.min(...all.map(g=>g.top)),tall=Math.max(...all.map(g=>g.height));
    if(tall>chessUnit*.12) return null;
    const strokes=share=>{
      const y=Math.round(top+(tall-1)*share),runs=[];
      for(let x=0,from=-1;x<=part.w;x++){
        const k=4*(y*part.w+x),on=x<part.w && lit(part.d[k],part.d[k+1],part.d[k+2]);
        if(on && from<0) from=x;
        if(!on && from>=0){if(x-from>=2) runs.push((from+x)/2);from=-1;}
      }
      return runs;
    };
    const [a,b,c]=[.26,.5,.76].map(strokes),counts=[a,b,c].map(v=>v.length).join('');
    // The thin side of a V can fade, and what is left leans. An I never does.
    if(/^(111|222|333)$/.test(counts) && a.some((x,i)=>Math.abs(x-c[i])>3)) return null;
    if(counts==='332') return Math.abs(a[0]-c[0])<Math.abs(a[2]-c[1])?'4':'6';
    return {111:'1',222:'2',333:'3',221:'5',443:'7',554:'8',323:'9',212:'10'}[counts]??null;
  },chessSmall);
  return found===null?null:Number(found);
}
/** How many of the nine stars around the emblem are lit. A star that is coming or going gives no answer. */
function chessStars(source,at){
  const part=chessPart(source,at,[-.8,-.85,1.6,1.05]);
  const gold=chessShapes(part,(r,g,b)=>r>190 && g>150 && r-b>60).filter(g=>Math.min(g.width,g.height)>chessUnit*.05 && Math.max(g.width,g.height)<chessUnit*.2 && Math.abs(g.width-g.height)<chessUnit*.03)
    .map(g=>({x:(g.left+g.right)/2/chessUnit-.8,y:(g.top+g.bottom)/2/chessUnit-.85,full:g.width>chessUnit*.13}));
  // The ring is a little higher or wider around some emblems than around others.
  let best={hits:[],count:0,off:Infinity};
  for(let size=1;size<1.15;size+=.02) for(let dy=-.09;dy<=.04;dy+=.01) for(let dx=-.02;dx<=.021;dx+=.01){
    const hits=chessRing.map(([x,y])=>gold.find(g=>Math.abs(g.x-x*size-dx)<.03 && Math.abs(g.y-y*size-dy)<.03)),count=hits.filter(Boolean).length;
    const off=hits.reduce((sum,g,i)=>g?sum+Math.abs(g.x-chessRing[i][0]*size-dx)+Math.abs(g.y-chessRing[i][1]*size-dy):sum,0);
    if(count>best.count || (count===best.count && off<best.off)) best={hits,count,off};
  }
  const slots=best.hits.map(g=>g?g.full?'1':'?':'0').join('');
  return /^1*0*$/.test(slots)?slots.lastIndexOf('1')+1:null;
}
/** Everything one picture of the rank screen says, or null when it is another screen. */
function chessScreen(source){
  const at=chessEmblem(source);
  if(!at) return null;
  const line=chessLine(source,at),crown=chessCrowns.some(([label])=>label===at.label);
  let rank=null,division=null,stars=null;
  if(crown){
    // The four crowns look alike, and the number says which one it is.
    stars=chessPlate(source,at);
    if(stars!==null) rank=chessCrowns.findLast(([,from])=>stars>=from)[0];
  }else if(at.score-at.next>=.06){
    // Round emblems are found a little too small, which moves the text below them.
    division=chessDivision(source,at)??chessDivision(source,{...at,h:at.h*1.08});
    if(division!==null && division<=chessDivisions[chessTiers.indexOf(at.label)]){rank=at.label;stars=chessStars(source,at);}
    else division=null;
  }
  return {at,line,rank,division,stars};
}
const chessTotal=({rank,division,stars})=>division===null?stars:9*(chessDivisions[chessTiers.indexOf(rank)]-division)+stars;
/** Turns the pictures of one rank screen into one match, and tells it when the stars still change after that. */
function chessMatch(sourceName){
  const key=sourceName && `autorank:chess:${sourceName}`;
  let screen=null,lastSeen=-Infinity;
  // The same screen after a short break of the connection is the same match.
  let before;try{before=key && JSON.parse(localStorage.getItem(key));}catch{ /* in memory only */ }
  const most=votes=>Object.entries(votes).sort((a,b)=>b[1]-a[1])[0]??[null,0];
  const same=(a,b)=>['rank','division','stars'].every(k=>a?.[k]===b?.[k]);
  // The rank and stars can still change or disappear on the same result screen.
  const markOf=m=>`${m.worth}:${m.place}`;
  const keep=match=>{if(key) try{localStorage.setItem(key,JSON.stringify({mark:markOf(match),until:Date.now()+300000}));}catch{ /* storage blocked */ }};
  function finish(settled){
    const {worth,places,blank}=screen,[w,sure]=most(worth),[p,seen]=most(places);
    if(sure<2) return null;
    // A place says who won. Without one, the sign of the stars does.
    let place=seen>=2 && (Number(p)<=4)===(Number(w)>0)?Number(p):null;
    // In other languages the place stands elsewhere in the sentence. Only a 4v4 has no place, and there the spot next to the star is empty.
    if(place===null && !blank && sure>=3) place=chessUsual(Number(w));
    screen.done=true;
    const value=settled??{rank:screen.last?.rank??null,division:screen.last?.division??null,stars:null};
    const match={kind:'finish',won:Number(w)>0,place,worth:Number(w),...value};
    const known=before?.mark===markOf(match) && Date.now()<before.until;
    before=null;
    if(known) return null;
    screen.told=match;
    keep(match);
    return match;
  }
  return (reading,seconds)=>{
    if(!reading?.line){
      // The screen was skipped before the number settled. The match still counts, without a guess about the stars.
      if(screen && !screen.done && !reading && seconds-lastSeen>1.2){
        // A number that changed and then stood for a moment has arrived. One that never changed may not have started yet.
        const {last,first,from}=screen,moved=last && first && chessTotal(last)!==chessTotal(first);
        return finish(moved && lastSeen-from>=1.2?last:null);
      }
      if(!reading) return null;
    }
    if(!screen || seconds-lastSeen>45 || seconds<lastSeen) screen={worth:{},places:{},blank:0,since:seconds,first:null,last:null,from:0,count:0,done:false};
    lastSeen=seconds;
    const {line}=reading;
    if(line && !screen.done){
      screen.worth[line.worth]=(screen.worth[line.worth]||0)+1;
      if(line.place!==null) screen.places[line.place]=(screen.places[line.place]||0)+1;
      else if(line.blank) screen.blank++;
    }
    if(reading.stars===null){
      // Quests can cover the plate for several seconds. Count a repeated place now, never infer the number.
      if(!screen.done && line?.place && seconds-screen.since>=3.2 && screen.places[line.place]>=3 && screen.worth[line.worth]>=3) return finish(null);
      return null;
    }
    const value={rank:reading.rank,division:reading.division,stars:reading.stars},still=same(value,screen.last);
    if(still) screen.count++;
    else{screen.last=value;screen.from=seconds;screen.count=1;}
    screen.first??=value;
    const stood=seconds-screen.from,[w,sure]=most(screen.worth);
    if(screen.done){
      // Extra stars and a new division follow a few seconds after the match itself. A flash can hide the emblem in between.
      if(!screen.told || same(value,screen.told) || screen.count<3 || stood<1.2) return null;
      Object.assign(screen.told,value);keep(screen.told);
      return {kind:'rank',...value};
    }
    if(screen.count<2 || sure<2) return null;
    // Old number, plus what the match was worth, is the new number. Protection can cancel a loss, so otherwise it has to stand still.
    const added=chessTotal(value)===chessTotal(screen.first)+Number(w) && Number(w)!==0;
    if((added && stood>=.6) || (stood>=2.6 && seconds-screen.since>=5)) return finish(value);
    return null;
  };
}
/** The counterpart of `observe` for Magic Chess. */
function observeChess(publish=false,onReading,sourceName){
  const feed=chessMatch(sourceName);let previous,changedAt,stalled=false,last;
  return (source,seconds,now=performance.now()/1000)=>{
    const frame=gameplay(source),data=pixels(frame),unchanged=previous && data.every((v,i)=>v===previous[i]);
    if(!stalled && now-changedAt>=5){
      stalled=true;if(publish) tell('still');
      $('status').textContent='Gambar diam. Menunggu gambar bergerak…';
    }
    if(unchanged) return null;
    if(publish && stalled) tell('running');
    previous=data;changedAt=now;stalled=false;
    const reading=chessScreen(frame),match=feed(reading,seconds);
    if(match){
      if(match.kind==='finish') last=match;else Object.assign(last,match);
      if(publish) parent.postMessage({kind:match.kind,...match.kind==='finish' && {won:match.won,place:match.place},rank:match.rank,division:match.division,stars:match.stars},location.origin);
    }
    onReading?.({match,reading,seconds});
    const text=last?`Terbaca: ${last.place?`Peringkat ${last.place}`:last.won?'Menang':'Kalah'}${last.stars===null?'':` · ${last.rank}${last.division===null?'':` ${chessRoman[last.division]}`} · ${last.stars} bintang`}`:'Menunggu layar rank setelah match…';
    if($('status').textContent!==text) $('status').textContent=text;
    return match?.kind==='finish'?'finish':reading?'rank':undefined;
  };
}
