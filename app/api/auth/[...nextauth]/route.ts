import NextAuth from 'next-auth';
import {authOptions} from '../../../auth';
import {fail} from '../../../http';
import {local} from '../../../mode';

const signIn=NextAuth(authOptions);
const handler=(req:Request,context:unknown)=>local?fail(404):signIn(req,context);
export {handler as GET,handler as POST};
