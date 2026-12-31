/** The public address, for links that have to be complete. It follows NEXTAUTH_URL, so a new domain needs only that setting and a new release. */
export const site=new URL(process.env.NEXTAUTH_URL??'http://127.0.0.1:3197').origin;
export const name='Ascendra Studio';
/** Where visitors can write. For server code only. Until CONTACT_EMAIL is set this is a stand-in: nobody can own example.com, so mail to it bounces instead of reaching a stranger. */
export const contact=process.env.CONTACT_EMAIL||'halo@example.com';
/** Shown when someone shares a link. Give it a new name when it changes, because chat apps remember the old one. */
const images=[{url:'/pratinjau-langit.jpg',width:1200,height:630,alt:'Kamu push Mythic, overlay urusan kami. Dashboard Ascendra Studio dengan overlay rank Mythic, 24 bintang, 3 Win dan 1 Lose.'}];
/** What search engines and chat apps read about a public page. */
export const about=(path:string,title:string,description:string)=>({title,description,alternates:{canonical:path},
  openGraph:{type:'website' as const,locale:'id_ID',siteName:name,url:path,title,description,images},twitter:{card:'summary_large_image' as const}});
