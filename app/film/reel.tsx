"use client";
import {Player,type PlayerRef} from '@remotion/player';
import {useEffect,useRef} from 'react';
import {Correct,Private,Ranked,Ready} from './answers';
import {answers} from './cues';
const films={ready:{film:Ready,frames:answers[0]},ranked:{film:Ranked,frames:answers[1]},correct:{film:Correct,frames:answers[2]},private:{film:Private,frames:answers[3]}} as const;
export type Name=keyof typeof films;
export type Remote={seek:(frame:number,play:boolean)=>void;toggle:()=>void};
export type Report={frame:number;playing:boolean};
/** The Remotion player. It is a separate download that only starts when a film is about to come into view. */
export default function Reel({name,width,height,remote,onReport,start}:{name:Name;width:number;height:number;remote:React.RefObject<Remote|null>;onReport?:(report:Report)=>void;onLost?:()=>void;start:number|null}){
  const player=useRef<PlayerRef>(null),{film,frames}=films[name];
  useEffect(()=>{
    const p=player.current!;
    const tell=()=>onReport?.({frame:p.getCurrentFrame(),playing:p.isPlaying()});
    remote.current={
      // Paused first: the player remembers a jump made while playing, and would start over at the end.
      seek:(frame,play)=>{p.pause();p.seekTo(frame);if(play) p.play();tell()},
      toggle:()=>{if(p.isPlaying()) return p.pause();if(p.getCurrentFrame()>=frames-1) p.seekTo(0);p.play()},
    };
    const events=['frameupdate','play','pause','ended'] as const;events.forEach(event=>p.addEventListener(event,tell));
    if(start!==null) p.seekTo(start);else p.play();
    return ()=>{events.forEach(event=>p.removeEventListener(event,tell));remote.current=null};
  },[name]); // eslint-disable-line react-hooks/exhaustive-deps -- A new film starts over; a new size does not.
  return <Player key={name} ref={player} component={film} durationInFrames={frames} fps={30} compositionWidth={width} compositionHeight={height}
    style={{width:'100%',height:'100%'}} controls={false} clickToPlay={false} doubleClickToFullscreen={false} spaceKeyToPlayOrPause={false} moveToBeginningWhenEnded={false} numberOfSharedAudioTags={0} initiallyMuted/>;
}
