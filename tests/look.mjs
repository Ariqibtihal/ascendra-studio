import assert from 'node:assert/strict';
import {automatic,faint,fonts,outline,readLook,restore,shows,standard,surface,tally,templates} from '../app/look.ts';
for(const template of Object.keys(templates)) assert.deepEqual(readLook({...standard,template,extra:'x'}),{...standard,template});
for(const bad of [null,'x',[],{},{...standard,template:'toString'},{...standard,template:['panel']},{...standard,accent:'red'},{...standard,accent:'#60A5FA'},{...standard,panel:'#fff;}'},{...standard,panel:['#ffffff']},
  {...standard,opacity:101},{...standard,opacity:1.5},{...standard,opacity:'50'},{...standard,corner:3},{...standard,tally:1},{...standard,badge:'x'},{...standard,goal:null},{...standard,badge:false,name:false,stars:false,tally:false,goal:false},{...standard,streak:1},{...standard,place:'center'}]) assert.equal(readLook(bad),null,JSON.stringify(bad));
assert.deepEqual(surface(standard),{background:'rgb(11 13 18/0.86)',bare:false,light:false});
assert.equal(surface({...standard,panel:'#ffffff'}).light,true);
assert.equal(surface({...standard,panel:'#ffffff',opacity:20}).light,false);
assert.equal(surface({...standard,opacity:20}).bare,true);
assert.equal(surface({...standard,template:'plain'}).bare,true);
// Looks saved before parts could be switched off still show everything.
const {badge,name,stars,goal,rate,streak,...old}=standard;assert.deepEqual(readLook(old),standard);assert.ok(badge&&name&&stars&&goal&&!rate&&!streak);
assert.deepEqual(readLook({...standard,name:false,goal:false}),{...standard,name:false,goal:false});
assert.deepEqual(shows({...standard,template:'score',tally:false}),{badge:false,name:false,stars:false,tally:true,goal:false,rate:false,streak:false,first:true,last:true});
// The places of Magic Chess are on from the start, also in looks saved before them. On their own they are not something to show.
const {first,last,...unplaced}=standard;assert.ok(first&&last);assert.deepEqual(readLook(unplaced),standard);
assert.deepEqual(readLook({...standard,first:false}),{...standard,first:false});assert.equal(readLook({...standard,last:1}),null);
// Text colours are plain hex or empty, and looks saved before they existed stay automatic.
const {ink,win,lose,...plainText}=standard;assert.deepEqual([ink,win,lose],['','','']);assert.deepEqual(readLook(plainText),standard);
assert.deepEqual(readLook({...standard,win:'#fbbf24'}),{...standard,win:'#fbbf24'});
for(const bad of ['red','#FFFFFF','#fff;}',null,['#ffffff'],0]) for(const key of ['ink','win','lose']) assert.equal(readLook({...standard,[key]:bad}),null);
// Kartu is gone. Streamers who used it keep their colours in Panel.
assert.deepEqual(restore({...standard,template:'card',accent:'#fb7185'}),{...standard,accent:'#fb7185'});
for(const nothing of [null,undefined,{},{...standard,opacity:900}]) assert.deepEqual(restore(nothing),standard);
// Hard-to-read text is reported against what is really behind it.
assert.deepEqual(faint(standard),[]);
assert.deepEqual(faint({...standard,ink:'#14161b',win:'#fbbf24'}),['ink']);
assert.deepEqual(faint({...standard,panel:'#ffffff',win:'#fde68a'}),['win']);
assert.deepEqual(faint({...standard,template:'plain',ink:'#14161b'}),[],'teks gelap mendapat garis tepi terang');
assert.deepEqual([outline(standard),outline({...standard,ink:'#14161b'})],['#000000','#ffffff']);
// Free text and fonts. Looks saved before them have none, and blanks are dropped.
const {font,texts,...before}=standard;assert.deepEqual([font,texts],['inter',[]]);assert.deepEqual(readLook(before),standard);
for(const font of Object.keys(fonts)) assert.equal(readLook({...standard,font}).font,font);
assert.deepEqual(readLook({...standard,texts:[' VVIP 17 ','','<b>&"🔥']}).texts,['VVIP 17','<b>&"🔥']);
assert.ok(readLook({...standard,texts:['🔥'.repeat(20)]}));
for(const bad of ['VIP',null,[1],[null],['a','b','c','d'],['x'.repeat(21)],['a\nb'],['a\u0000'],['a\u202eb'],['\ud83d']]) assert.equal(readLook({...standard,texts:bad}),null,JSON.stringify(bad));
for(const bad of ['Inter','toString','',null,['inter'],"x';}"]) assert.equal(readLook({...standard,font:bad}),null);
// A number at the end can be stepped, also below zero.
const parts=text=>{const t=tally(text);return t&&[t.label,t.count]};
assert.deepEqual(['VVIP 17','VIP -1','-3','BO-3','VIP17','5','VIP 0'].map(parts),[['VVIP ',17],['VIP ',-1],['',-3],['BO-',3],['VIP',17],['',5],['VIP ',0]]);
for(const none of ['','Mabar','17 VIP','VIP -']) assert.equal(tally(none),null);
// Win and Lose have the colour of the text until one is picked: white on the standard overlay, dark on a light one.
assert.deepEqual(automatic(standard),{ink:'#ffffff',win:'#ffffff',lose:'#ffffff'});
assert.equal(automatic({...standard,panel:'#ffffff'}).win,'#14161b');assert.equal(automatic({...standard,ink:'#fde68a'}).lose,'#fde68a');
