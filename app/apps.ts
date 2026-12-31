/** The app the streamer goes live with. It decides how the overlay gets in and how the game is read. */
export const apps={obs:'OBS Studio',tiktok:'TikTok LIVE Studio'} as const;
export type App=keyof typeof apps;
export const short:Record<App,string>={obs:'OBS',tiktok:'LIVE Studio'};
const key='autorank:app';
/** Remembered on this PC, because the app is installed here. */
export function recall():App{try{return localStorage.getItem(key)==='tiktok'?'tiktok':'obs'}catch{return 'obs'}}
export function remember(app:App){try{localStorage.setItem(key,app)}catch{/* Asked again next time. */}}
/** Whether a live app loaded the overlay. OBS names itself. Others use a Chromium of their own, without the brand that Chrome and Edge send along. */
export const inLiveApp=(agent:string,brands:string)=>/ OBS\//.test(agent)||(/ Chrome\//.test(agent)&&!/ Mobile /.test(agent)&&!/Google Chrome|Microsoft Edge|Opera|Brave|Vivaldi|YaBrowser/.test(brands));
