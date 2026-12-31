"use client";
import dynamic from 'next/dynamic';
import {useEffect,type ComponentProps} from 'react';
import type Player from './reel';
/** Stands in when the film could not be downloaded. Without it, one lost file on a weak signal took the whole page down. */
function Lost({onLost}:ComponentProps<typeof Player>){useEffect(()=>onLost?.(),[onLost]);return null}
export const fetchReel=()=>import('./reel').catch(()=>({default:Lost}));
export const Reel=dynamic(fetchReel,{ssr:false});
