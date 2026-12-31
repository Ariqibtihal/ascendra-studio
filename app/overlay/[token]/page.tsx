import {LiveBoard} from '../live';
export const metadata={title:'Ascendra Studio · Overlay',robots:{index:false,follow:false},referrer:'no-referrer' as const};
export default async function Overlay({params}:{params:Promise<{token:string}>}){
  return <LiveBoard token={(await params).token} every={1500} rest={5000}/>;
}
