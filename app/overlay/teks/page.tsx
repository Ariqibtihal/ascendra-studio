import {notFound} from 'next/navigation';
import {currentAccount} from '../../auth';
import {overlayToken} from '../../db';
import {local} from '../../mode';
import {LiveWords} from '../live';
export const dynamic='force-dynamic';
/** A fixed address for local mode, like the rank overlay. */
export default async function Words(){
  const account=local?await currentAccount():null,token=account&&await overlayToken(account.id);
  if(!token) notFound();
  return <LiveWords token={token} every={800}/>;
}
