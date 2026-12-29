// Little tags that show what you can do: SIT, DRINK, THROW and so on.
// With a mouse they show up when you point at something. You can't point on a phone,
// so there they float over each thing until you've tried it once. The Tips button shows them all again.
const touch = matchMedia("(hover:none)");
const TAG_WORDS = {chair:"SIT",mug:"DRINK",yarn:"THROW",ball:"THROW",cake:"WISH",pet:"PET",clock:""};
const TAG_ORDER = ["clock","corner","cake","yarn","ball","mug","chair"];
let tipsUntil = 0;

const cleanTried = t => Object.fromEntries([...TAG_ORDER,"pet"].filter(n => t?.[n] === true).map(n => [n,true]));
function tried(name){
 if(name !== "pet" && !TAG_ORDER.includes(name) || state.tried[name]) return;
 state.tried[name] = true; save();
}
function showTips(){
 closePanel(); tipsUntil = ticks+60*9; say("Try anything with an arrow on it!",null,true);
}
function drawTags(){
 if(you.holding || you.path || doing || panelOpen()) return;
 const all = tipsUntil > ticks, close = touch.matches ? nearest() : null;
 for(const name of TAG_ORDER){
  if(!SPOTS[name] || notHere(name) || name === "chair" && you.sitting || isToy(name) && (toys[name].by || toys[name].fly)) continue;
  if(all || name === hover || name === close || touch.matches && !state.tried[name]) drawTag(name === "corner" ? {guitar:"PLAY",easel:"PAINT",telescope:"LOOK"}[state.corner] : TAG_WORDS[name],...SPOTS[name].arrow);
 }
 const friend = pets.find(p => !p.sleeping) || pets[0];
 if(friend && (all || touch.matches && !state.tried.pet)) drawTag(TAG_WORDS.pet,Math.round(friend.x),Math.round(friend.y)-(friend.sleeping?15:17));
}
// a word in a little box, with a bouncing arrow under it
function drawTag(word,x,y){
 y += calm.matches ? 0 : ((ticks>>4)+x)%2;
 for(let j=0;j<4;j++){ rect(x-4+j,y+j,9-j*2,1,C.tagInk); if(j<3) rect(x-3+j,y+j,7-j*2,1,C.bulb); }
 if(!word) return rect(x-4,y-1,9,1,C.tagInk);
 const w = wordWidth(word)+6, left = Math.max(1,Math.min(W-w-1,Math.round(x-w/2)));
 round(left,y-9,w,10,C.tagInk,C.bulb); drawWord(word,left+w/2,y-7,C.tagInk);
}
