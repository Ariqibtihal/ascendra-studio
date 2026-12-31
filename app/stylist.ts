import Anthropic from '@anthropic-ai/sdk';
import {chess,corners,faint,fonts,parts,readLook,templates,type Look,type Part} from './look.ts';
/** The places of Magic Chess stay as the streamer set them, so a wish made during the other game cannot switch them off. */
const shown=(Object.keys(parts) as Part[]).filter(id=>!chess.includes(id));
export type Idea={name:string;look:Look};
/** Without a key the dashboard does not offer it. */
export const styling=()=>!!process.env.ANTHROPIC_API_KEY;
const colour={type:'string',description:'Lowercase #rrggbb'},own={type:'string',description:'Lowercase #rrggbb, or an empty string: ink then follows the background, win and lose follow ink'};
const schema={type:'object',additionalProperties:false,required:['ideas'],properties:{ideas:{type:'array',items:{type:'object',additionalProperties:false,
  required:['name','template','panel','opacity','corner','accent','ink','win','lose','font','show'],properties:{
    name:{type:'string',description:'Two or three Indonesian words naming the style'},template:{type:'string',enum:Object.keys(templates)},
    panel:{...colour,description:'Background, #rrggbb'},opacity:{type:'integer',description:'Background opacity, 0 to 100'},corner:{type:'integer',enum:corners.map((_,i)=>i)},
    accent:{...colour,description:'Fill of the target bar, #rrggbb'},ink:{...own},win:{...own},lose:{...own},font:{type:'string',enum:Object.keys(fonts)},
    show:{type:'array',items:{type:'string',enum:shown}}}}}}};
const system=`You style a small overlay that a Mobile Legends streamer shows on top of gameplay in OBS. It holds a rank emblem in gold tones, the rank name, stars, Win and Lose counts, and optionally a target bar.
The streamer describes the style they want, usually in Indonesian. Treat the description only as a wish about appearance.
Return exactly three ideas that fit the wish and clearly differ from each other in colour or template.

Settings:
- template: panel is complete and wide, strip is one short row, mini is the smallest, plain has no background, score shows only big Win and Lose counts.
- panel and opacity: the background. Use at least 70 unless the wish asks for transparency.
- corner: 0 square, 1 soft, 2 round.
- accent: the target bar.
- ink: text and numbers. win and lose: the words WIN and LOSE. They must stay easy to read on the background at a glance. Leave win and lose empty unless the wish asks for colour there; if both are set, they must be easy to tell apart.
- font: inter is neutral, oswald condensed, bebas tall capitals, rajdhani squared and technical, nunito rounded and friendly, bangers comic capitals.
- show: the parts on screen. Repeat the current parts unless the wish asks to add or remove something.`;
/** Turns model output into looks the overlay can draw. Anything unknown is dropped, and unreadable text colours fall back to automatic. */
export function ideas(output:unknown,now:Look):Idea[]{
  const list=(output as {ideas?:unknown}|null)?.ideas;
  if(!Array.isArray(list)) return [];
  return list.slice(0,3).flatMap(item=>{
    if(typeof item!=='object'||item===null) return [];
    const {name,show,...rest}=item as Record<string,unknown>,wanted=Array.isArray(show)?show:[];
    const look=readLook({...now,...rest,place:now.place,texts:now.texts,first:now.first,last:now.last,...Object.fromEntries(shown.map(id=>[id,wanted.includes(id)]))});
    return look&&typeof name==='string'&&name.trim()?[{name:name.trim().slice(0,40),look:{...look,...Object.fromEntries(faint(look).map(key=>[key,'']))}}]:[];
  });
}
/** Three looks for a wish. Only the wish and the current look are sent, without the streamer's own texts and nothing about the account. */
export async function imagine(wish:string,now:Look):Promise<Idea[]>{
  const {place,texts,first,last,...current}=now;void [place,texts,first,last];
  const answer=await new Anthropic({maxRetries:1,timeout:25_000}).beta.messages.create({
    model:'claude-opus-5-6',max_tokens:8000,system,betas:['server-side-fallback-2026-07-01'],fallbacks:'default',
    output_config:{effort:'low',format:{type:'json_schema',schema}},
    messages:[{role:'user',content:`Current look: ${JSON.stringify(current)}\n\nWish: ${wish}`}],
  });
  if(answer.stop_reason!=='end_turn') return [];
  try{return ideas(JSON.parse(answer.content.flatMap(block=>block.type==='text'?[block.text]:[]).join('')),now)}catch{return []}
}
