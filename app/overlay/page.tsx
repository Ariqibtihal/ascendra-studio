import {notFound} from 'next/navigation';
import {currentAccount} from '../auth';
import {overlayToken} from '../db';
import {local} from '../mode';
import {LiveBoard} from './live';
export const dynamic='force-dynamic';
/** A fixed address for local mode. Online, every streamer has a secret link instead. */
export default async function Overlay(){
  const account=local?await currentAccount():null,token=account&&await overlayToken(account.id);
  if(!token) notFound();
  return <LiveBoard token={token} every={800}/>;
}
