import '@fontsource-variable/inter';
import '@fontsource-variable/geist/wght.css';
import '@fontsource-variable/archivo/wdth.css';
import './style.css';
import {name,site} from './site';
export const viewport={themeColor:'#0A0A0B'};
export const metadata={metadataBase:new URL(site),applicationName:name,title:'Ascendra Studio · Rank Mobile Legends otomatis di stream',description:'Overlay untuk OBS dan TikTok LIVE Studio yang memperbarui rank, bintang dan Win/Lose Mobile Legends dari layar game.'};
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="id"><body>{children}</body></html>;
}
