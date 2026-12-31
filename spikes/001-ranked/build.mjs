// Puts the detector into one file. No example pictures go in, only the numbers in references.json.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const here=import.meta.dirname,read=(path,as='utf8')=>readFileSync(join(here,path),as);
const page=read('index.html').replaceAll('\r\n','\n'),references=read('references.json').replaceAll('\r\n','\n'),ranks=read('ranks.png','base64'),chess=read('chess.js').replaceAll('\r\n','\n');
/** Changes whenever anything the detector uses changes. Reports carry it. */
export const version=createHash('sha256').update(page).update(references).update(ranks).update(chess).digest('hex').slice(0,8);
export const html=Object.entries({'/* references */null':references.trim(),'/* ranks */':ranks,'/* chess */':chess,'/* version */':version})
  .reduce((text,[mark,value])=>{if(!text.includes(mark)) throw Error(`${mark} hilang`);return text.replace(mark,()=>value)},page);
writeFileSync(join(here,'AutoRank.html'),html);
