import {LiveWords} from '../../live';
export const metadata={title:'Ascendra Studio · Teks',robots:{index:false,follow:false},referrer:'no-referrer' as const};
export default async function Words({params}:{params:Promise<{token:string}>}){
  return <LiveWords token={(await params).token} every={1500} rest={5000}/>;
}
