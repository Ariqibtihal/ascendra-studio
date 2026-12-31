import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Board} from '../board';
import {standard} from '../look';
import {noGoal} from '../score';
import {decode,enter,Star,steady,Steps,travel,useStage,Word} from './kit';
const small={font:'400 14px/20px var(--ui)',color:'var(--mute)',whiteSpace:'nowrap'} as const,strong={font:'500 16px/24px var(--ui)',color:'var(--text)',whiteSpace:'nowrap'} as const;
const Tick=({at}:{at:number})=>{const frame=useCurrentFrame();return <svg viewBox="0 0 20 20" width={20} height={20} style={{fill:'none',stroke:'var(--accent)',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round'}}><path pathLength={1} strokeDasharray={1} strokeDashoffset={1-enter(frame,at,14)} opacity={frame>=at?1:0} d="m4 10.5 4 4 8-9"/></svg>};
/** A window on the PC in the first and last film. */
function Pane({name,children,at,ready,style}:{name:string;children?:React.ReactNode;at:number;ready:number;style:React.CSSProperties}){
  const shown=enter(useCurrentFrame(),at,20);
  return <div style={{position:'absolute',borderRadius:12,overflow:'hidden',background:'#0E1424',boxShadow:'inset 0 0 0 1px rgb(255 255 255/.14)',opacity:shown,translate:`0 ${(1-shown)*18}px`,...style}}>
    <div style={{...small,display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,height:34,padding:'0 10px 0 14px',borderBottom:'1px solid rgb(255 255 255/.1)',color:'var(--dim)',fontSize:13}}>{name}<Tick at={ready}/></div>{children}</div>;
}
/** What has to be open on the PC: the game, this app in Chrome, and the live app. */
export function Ready(){
  const frame=useCurrentFrame(),{width,height,wide}=useStage(),pad=wide?28:18,across=width-pad*2,down=height-pad*2,w=across*(wide?.325:.74),h=down*(wide?.52:.27);
  const names=['Mobile Legends','Ascendra di Chrome','OBS atau LIVE Studio'],cell=w*.66/40;
  return <AbsoluteFill>{names.map((name,i)=><Pane key={name} name={name} at={4+i*20} ready={24+i*20} style={{left:pad+(across-w)*i/2,top:pad+(down-h)*(1-i/2),width:w,height:h}}>
    {wide&&<div style={{height:h-34,display:'grid',placeItems:'center'}}>{i===0?<Word text="WIN" cols={40} rows={14} cell={cell} progress={steady(frame,14,30)}/>
      :i===1?<div style={{textAlign:'center'}}><span style={{...small,display:'block'}}>Terbaca</span><b style={{display:'block',font:'700 24px/32px var(--head)',fontStretch:'112%',color:'var(--text)'}}>{decode('Menang',steady(frame,40,20),frame)}</b></div>
      :<div style={{'--unit':`${w*.88/22.5}px`,opacity:enter(frame,62)} as React.CSSProperties}><Board score={{game:'mlbb',firsts:0,rank:'Mythic',division:null,stars:12,wins:3,losses:1,...noGoal,revision:0}} look={{...standard,goal:false}}/></div>}</div>}</Pane>)}</AbsoluteFill>;
}
/** Four matches in a row. Only the two Ranked ones move the stairs. */
export function Ranked(){
  const frame=useCurrentFrame(),{width,height,wide}=useStage(),list=[['Classic',null],['Ranked',true],['Brawl',null],['Ranked',true]] as const,pad=wide?36:18,line=(height-pad*2)/4,side=(width-pad*2)*(wide?.46:.5);
  const step=list.reduce((sum,[,w],i)=>sum+(w===null?0:travel(frame,20+i*30,22)),0);
  return <AbsoluteFill style={{padding:pad}}>
    {list.map(([name,w],i)=>{const from=8+i*30,read=enter(frame,from+12,14);return <div key={i} style={{position:'absolute',left:pad,top:pad+i*line,width:side,height:line,display:'flex',alignItems:'center',gap:12,opacity:enter(frame,from)*(w===null?1-.62*read:1),translate:`${(1-enter(frame,from))*-16}px 0`}}>
      <span style={{font:`700 ${wide?28:20}px/1.2 var(--head)`,fontStretch:'112%',color:'var(--text)',position:'relative'}}>{name}{w===null&&<i style={{position:'absolute',left:-4,right:-4,top:'52%',height:2,background:'var(--dim)',transformOrigin:'0 50%',scale:`${read} 1`}}/>}</span>
      <span style={{...small,opacity:read,display:'flex',alignItems:'center',gap:4}}>{w===null?'dilewati':<><Star size={16} lit={read}/><b style={{...strong,color:'var(--good)'}}>+1</b></>}</span></div>})}
    <div style={{position:'absolute',right:pad,bottom:pad+height*(wide?.08:.16)}}><Steps won={[true,true]} step={step} width={(width-pad*2)*(wide?.46:.42)} height={(height-pad*2)*.66}/></div>
  </AbsoluteFill>;
}
/** A wrong count of stars, put right with one click. */
export function Correct(){
  const frame=useCurrentFrame(),{width,height,wide}=useStage(),fixed=frame>=74,press=steady(frame,68,5)-steady(frame,74,6),unit=Math.min((width-(wide?96:32))/22.5,height*.42/6.6),hand=travel(frame,30,34);
  return <AbsoluteFill style={{display:'grid',placeContent:'center',justifyItems:'center',gap:wide?32:22}}>
    <div style={{'--unit':`${unit}px`,opacity:enter(frame,0)} as React.CSSProperties}><Board score={{game:'mlbb',firsts:0,rank:'Mythical Honor',division:null,stars:fixed?31:32,wins:4,losses:2,...noGoal,goal:'Mythical Glory',start:'Mythical Honor',revision:0}} look={standard}/></div>
    <div style={{position:'relative',display:'flex',alignItems:'center',gap:16,opacity:enter(frame,12)}}>
      {['−',null,'+'].map((sign,i)=>sign?<span key={i} style={{display:'grid',placeItems:'center',width:44,height:44,borderRadius:22,font:'500 20px/1 var(--ui)',color:'var(--text)',background:`rgb(255 255 255/${i===0?.08+.14*press:.08})`,boxShadow:'inset 0 0 0 1px rgb(255 255 255/.12)',scale:i===0?String(1-.08*press):undefined}}>{sign}</span>
        :<span key={i} style={{display:'flex',alignItems:'center',gap:10,minWidth:92,justifyContent:'center',font:'700 32px/40px var(--head)',fontStretch:'112%',fontVariantNumeric:'tabular-nums',color:'var(--text)'}}><Star size={22} lit={1}/>{fixed?31:32}</span>)}
      <svg viewBox="0 0 24 24" width={26} height={26} style={{position:'absolute',left:22,top:24,fill:'#fff',stroke:'#0A0A0B',strokeWidth:1.5,opacity:enter(frame,26),translate:`${(1-hand)*(wide?220:150)}px ${(1-hand)*70}px`,scale:String(1-.1*press)}}><path d="M4 2.5v17l4.6-4.3 3 6.6 3-1.4-3-6.4h6.2Z"/></svg>
    </div>
    <span style={{...small,color:'var(--good)',opacity:enter(frame,84)}}>Overlay ikut dibetulkan</span>
  </AbsoluteFill>;
}
/** The picture of the game stops at the edge of the PC. Only the score goes on. */
export function Private(){
  const frame=useCurrentFrame(),{width,height,wide}=useStage(),edge=width*(wide?.58:.6),pad=wide?32:16,w=Math.min(edge*.62,height*.72),h=w*.6,run=travel(frame,16,30),back=enter(frame,46,22),hit=enter(frame,44,6)-enter(frame,52,30),send=travel(frame,78,34);
  const x=pad+(edge-w-pad+6)*run-(wide?56:22)*back,y=height*(wide?.44:.35)-h/2,cell=w*.62/44;
  return <AbsoluteFill>
    <span style={{...small,position:'absolute',left:pad,top:pad-4}}>PC kamu</span><span style={{...small,position:'absolute',left:edge+pad*.75,top:pad-4}}>Server Ascendra</span>
    <i style={{position:'absolute',left:edge,top:'14%',bottom:'18%',width:2,borderRadius:1,background:`rgb(96 165 250/${.35+.65*hit})`}}/>
    <div style={{position:'absolute',left:0,top:y,width:w,height:h,borderRadius:12,display:'grid',placeItems:'center',background:'#0E162D',boxShadow:'inset 0 0 0 1px rgb(255 255 255/.14)',opacity:enter(frame,2),translate:`${x}px 0`}}><Word text="WIN" cols={44} rows={16} cell={cell} progress={1}/></div>
    <span style={{...small,position:'absolute',left:pad,top:y+h+16,opacity:enter(frame,54),color:'var(--dim)'}}>Gambar tetap di sini</span>
    <span style={{...small,position:'absolute',left:edge+pad*.75,right:pad,top:y+h+16,whiteSpace:'normal',opacity:enter(frame,104),color:'var(--dim)'}}>Hanya skor yang lewat</span>
    <div style={{position:'absolute',top:height*(wide?.78:.73),left:0,display:'flex',alignItems:'center',gap:8,height:wide?44:36,padding:wide?'0 18px':'0 14px',borderRadius:22,background:'var(--blue)',font:`600 ${wide?16:13}px/1 var(--ui)`,color:'#fff',whiteSpace:'nowrap',opacity:enter(frame,68),translate:`${pad+(edge+pad*.75-pad)*send}px 0`}}><Star size={14} lit={1}/>{wide?'3 bintang, 1 win':'Skor'}</div>
  </AbsoluteFill>;
}
