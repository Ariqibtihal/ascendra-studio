// Local mode: one streamer on this PC, no login. Any hosted or database-backed run requires accounts.
export const local=!process.env.DATABASE_URL && !process.env.VERCEL;
export const localHost='127.0.0.1:3197';
export function origin(){
  if(local) return `http://${localHost}`;
  if(!process.env.NEXTAUTH_URL) throw Error('NEXTAUTH_URL belum diatur.');
  return new URL(process.env.NEXTAUTH_URL).origin;
}
