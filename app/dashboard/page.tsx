import {redirect} from 'next/navigation';
import {member,owns} from '../auth';
import {attend,newFaults,overlayLook,readScore,readSession,touch} from '../db';
import {styling} from '../stylist';
import {Studio} from '../studio';
export const dynamic='force-dynamic';
export const metadata={title:'Dashboard · Ascendra Studio'};
export default async function Dashboard(){
  const account=await member();
  const score=account&&await readScore(account.id);
  if(!score) redirect('/login');
  await Promise.all([touch(account.id),attend(account.id)]);
  return <Studio ai={styling()} overlay={account.overlay} email={account.email} initial={score} style={await overlayLook(account.id)} played={await readSession(account.id)} faults={owns(account)?await newFaults():null}/>;
}
