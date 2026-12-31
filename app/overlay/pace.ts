const minute=60_000;
/** How often to ask while nothing can be missed: OBS hides the overlay, or the detector on this PC tells us about changes. */
export const calm=20_000;
/** How often to ask when a live app was left running, so the database can go to sleep in between. */
export const asleep=15*minute;
/** Whether the score has not changed for longer than any live goes without a match. */
export const dozing=(still:number)=>still>=180*minute;
/** Milliseconds until the next question. `heard` means the detector on this PC tells us about changes. `open` means the
 * dashboard is in use or a match result is on screen, so the score is about to change. `still` is how long it has not
 * changed. `rest` is the pace in between; a page that rests at its normal pace never slows down. */
export function pace({heard,hidden,refused,open,still,every,rest}:{heard:boolean;hidden:boolean;refused:boolean;open:boolean;still:number;every:number;rest:number}):number{
  const steady=rest<=every;
  if(!steady&&!heard&&(refused||!open)&&dozing(still)) return asleep;
  if(heard||hidden||refused) return calm;
  if(open||steady) return every;
  return still<30*minute?rest:calm;
}
