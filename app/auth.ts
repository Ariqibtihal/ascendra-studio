import {headers} from 'next/headers';
import {getServerSession,type NextAuthOptions} from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import {createUser,localUser,overlayToken} from './db';
import {local,localHost,origin} from './mode';

export const authOptions:NextAuthOptions={
  providers:[GoogleProvider({
    clientId:process.env.GOOGLE_CLIENT_ID??'',clientSecret:process.env.GOOGLE_CLIENT_SECRET??'',
    authorization:{params:{scope:'openid email',prompt:'select_account'}},
  })],
  session:{strategy:'jwt'},
  pages:{signIn:'/login',error:'/login'},
  callbacks:{
    async signIn({account}){
      if(account?.provider!=='google'||!account.providerAccountId) return false;
      await createUser(`google:${account.providerAccountId}`);
      return true;
    },
    jwt({token,account}){
      return account?{sub:`google:${account.providerAccountId}`,email:token.email}:token;
    },
    session({session,token}){return {...session,user:{id:token.sub,email:token.email}}},
  },
};
export type Account={id:string;email:string|null};
/** The signed-in streamer. Local mode has one fixed user, reachable only through this PC's own address. */
export async function currentAccount():Promise<Account|null>{
  if(local) return (await headers()).get('host')===localHost?{id:localUser,email:null}:null;
  const user=(await getServerSession(authOptions))?.user as {id?:string;email?:string|null}|undefined;
  return user?.id?{id:user.id,email:user.email??null}:null;
}
/** Whether this is the account that looks after the site. */
export const owns=(account:Account|null)=>!!account&&(local||account.id===process.env.OWNER_ID);
/** What the dashboard needs, or null when signed out or when the account was deleted. */
export async function member(){
  const account=await currentAccount();
  if(!account) return null;
  if(local) return {id:account.id,overlay:`${origin()}/overlay`,email:null};
  const token=await overlayToken(account.id);
  return token?{id:account.id,overlay:`${origin()}/overlay/${token}`,email:account.email??'Akun Google'}:null;
}
