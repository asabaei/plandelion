// Everything about the pets: up to 5 of them, their naps, the toy, and the Pet settings.
// state.pets is what gets saved: {id, kind, coat, name}.
// pets is where each one is right now, in the same order.
const MAX_PETS = 5;
const PET_NAMES = ["Mochi","Biscuit","Noodle","Olive","Peanut","Maple","Bean","Pickle"];
const PET_STARTS = [[122,124],[62,94],[146,140],[82,140],[116,94]];
// one pet gets the bed, the others find a comfy spot on the floor
const NAP_SPOTS = [{x:38,y:132,bed:true},{x:74,y:118},{x:114,y:127},{x:132,y:142},{x:30,y:92}];
let pets = [];

function cleanPets(list){
 const used = new Set();
 return (Array.isArray(list) ? list : []).filter(p => p && typeof p === "object").slice(0,MAX_PETS).map((p,i) => {
  const kind = p.kind === "dog" ? "dog" : "cat";
  let id = /^[a-z0-9]{1,20}$/.test(p.id) ? p.id : "pet"+i; while(used.has(id)) id += "x"; used.add(id);
  return {id, kind, coat:Object.hasOwn(COATS[kind],p.coat) ? p.coat : Object.keys(COATS[kind])[0], name:String(p.name ?? "").slice(0,20)};
 });
}
// older saves only had one pet
const petsFromOldSave = s => s.pet === "none" ? [] : [{id:"first",kind:s.pet,coat:s.coat,name:s.petName}];
// match the moving pets to the saved ones
function syncPets(){
 pets = state.pets.map((info,i) => {
  const p = pets.find(q => q.id === info.id) || {id:info.id,isPet:true,x:PET_STARTS[i][0],y:PET_STARTS[i][1],dir:i%2?"right":"left",moving:false,path:null,after:null,wait:ticks+i*90,fast:false,sleeping:false,nap:null,happy:0};
  p.info = info; p.n = i; return p;
 });
 for(const toy of Object.values(toys)) if(toy.by && toy.by !== "you" && !pets.includes(toy.by)) toy.by = null;
 if(you.toy && !fans(you.toy).length) dropToy();
 // the Focus page only needs to know about the first pet
 const first = state.pets[0]; state.pet = first ? first.kind : "none"; if(first){ state.coat = first.coat; state.petName = first.name; }
}
const petName = p => p.info.name.trim() || "Your "+p.info.kind;
// cats like the yarn, dogs like the ball. a toy is only out if somebody wants it
const toys = {yarn:{word:"yarn",kind:"cat",x:74,y:142,z:0,fly:null,by:null},ball:{word:"ball",kind:"dog",x:150,y:141,z:0,fly:null,by:null}};      // by = who has it
const fans = toy => pets.filter(p => p.info.kind === toy.kind);
const isToy = name => name in toys;

// ---- drawing ----
function drawPet(p){
 const kind = p.info.kind, x = Math.round(p.x)-8, y = Math.round(p.y)-10;
 const colors = {o:C.line,n:C.nose,...furLetters(p.n)}, coat = p.info.coat;
 let rows = coatRows(kind,coat,"stand",PETS[kind].stand);                      // 16 wide
 if(p.sleeping) rows = coatRows(kind,coat,"nap",PETS[kind+"Nap"]);
 else if(p.moving && (ticks>>3)%2) rows = [...rows.slice(0,8),...coatRows(kind,coat,"legs",PETS[kind].legs)];
 if(kind === "dog" && !p.sleeping && p.happy > ticks && !calm.matches && (ticks>>2)%2) rows = rows.map((r,i) => i>0 && i<4 ? "."+r.slice(0,3)+r.slice(4) : r);      // wagging
 if(p.sleeping && !p.nap?.bed) rect(x+1,y+10,14,2,C.shadow);
 art(rows.map(r => r.padEnd(16,".")),x,p.sleeping?y+11-rows.length:y,colors,!p.sleeping && p.dir==="left");
 if(p.sleeping && !calm.matches){                   // a small z, then a bigger one, floating up
  const z = ((ticks>>5)+p.n*2)%4;
  if(z > 0) art(["oooo","..o.",".o..","oooo"],x+16,y-9,{o:C.line});
  if(z > 1) art(["ooooo","...o.","..o..",".o...","ooooo"],x+21,y-16-(z>2?1:0),{o:C.line});
 }
 if(p.happy > ticks) art([".o.o.","ooooo","ooooo",".ooo.","..o.."],x+5,y-8-((ticks>>3)%2),{o:C.heart});
}
// d = the dark lines between the strands, l = where the light hits
const YARN = [
"....ooooo....",
"..oolydyyoo..",
".olldyydyydo.",
".oldyydyydyo.",
"oldyydyydyydo",
"oddydyydyydyo",
"oydddyydydddo",
"oyyydddddyyyo",
".oydyyyyyydo.",
".oyyddddddyo.",
"..ooyyyyyoo..",
"....ooooo...."];
// a tennis ball. w = the white seam
const BALL = [
"....ooooo....",
"..oollyyyoo..",
".owlyyyyyywo.",
".olwyyyyywyo.",
"olyywyyywyydo",
"olyywyyywyydo",
"oyyywyyywyydo",
"oyyywyyywyddo",
".oywyyyyywdo.",
".owyyyyyddwo.",
"..ooyydddoo..",
"....ooooo...."], BALL_SPIN = [
"....ooooo....",
"..owyyyywoo..",
".olywwwwyydo.",
".olyyyyyyydo.",
"olyyyyyyyyydo",
"olyyyyyyyyydo",
"oyyyyyyyyyydo",
"oyyyyyyyyyddo",
".oyywwwwyddo.",
".oywyyyywddo.",
"..owyyddwoo..",
"....ooooo...."];
function drawToy(toy, x = toy.x, y = toy.y-toy.z){
 x = Math.round(x); y = Math.round(y);
 const resting = !toy.fly && !toy.by, spin = toy.fly ? (ticks>>2)%2 : 0;
 if(toy.fly || resting) rect(x-4,Math.round(toy.y)+1,9,1,C.shadow);
 if(toy === toys.yarn){
  if(resting) for(const [a,b] of [[4,-1],[5,0],[6,0],[7,0],[8,0],[9,-1],[10,-2],[11,-2],[12,-1],[13,0],[14,0],[15,-1]]){ dot(x+a,y+b,C.yarn); dot(x+a,y+b+1,C.yarnDk); }   // the loose end
  art(YARN,x-6,y-11,{o:C.line,y:C.yarn,d:C.yarnDk,l:C.yarnHi},spin);
 }else art(spin ? BALL_SPIN : BALL,x-6,y-11,{o:C.line,y:C.tennis,l:C.tennisHi,d:C.tennisDk,w:C.white});
}

// ---- walking around and napping ----
function movePet(p){
 if(p.path){
  p.moving = true;
  if(follow(p,p.fast?1.5:.55)){ p.moving = false; p.fast = false; p.wait = ticks+260+Math.random()*400; const f = p.after; p.after = null; if(f) f(); }
 }else if(ticks > p.wait && !Object.values(toys).some(t => t.fly && t.kind === p.info.kind)){
  if(Math.random() < .35) goNap(p); else sendPet(p,...roomySpot(p));
 }
}
function sendPet(p,x,y,after,fast){
 p.sleeping = false; p.nap = null;
 p.path = findPath(p,x,y); p.after = after || null; p.fast = !!fast;
}
// a random place that isn't on top of another pet
function roomySpot(p){
 let x, y;
 for(let i=0;i<12;i++){
  x = 30+Math.random()*130; y = 88+Math.random()*52;
  if(pets.every(q => { const [a,b] = q.path ? q.path.at(-1) : [q.x,q.y]; return q === p || Math.abs(a-x) > 20 || Math.abs(b-y) > 12; })) break;
 }
 return [x,y];
}
function goNap(p){
 const free = NAP_SPOTS.filter(s => !pets.some(q => q.nap === s)); if(!free.length) return;
 const spot = free[0].bed && Math.random() < .6 ? free[0] : free[Math.random()*free.length|0];
 sendPet(p,spot.x,spot.bed?130:spot.y,() => { if(spot.bed){ p.x = spot.x; p.y = spot.y; } p.sleeping = true; p.wait = ticks+1000+Math.random()*600; });
 p.nap = spot;
}
// the pet under the mouse. the one in front wins
const petAt = (x,y) => [...pets].sort((a,b) => b.y-a.y).find(p => Math.abs(x-p.x)<9 && y>p.y-12 && y<p.y+3) || null;
function visitPet(p){
 if(!p.sleeping){ p.path = null; p.moving = false; p.after = null; p.nap = null; } p.wait = ticks+600;       // hold still, they're coming
 walkTo(p.x+(p.x>96?-15:15),p.y,() => petThePet(p));
}
function petThePet(p){
 tried("pet");
 you.sitting = false; you.dir = p.x > you.x ? "right" : "left"; p.dir = you.dir === "right" ? "left" : "right"; p.happy = ticks+160; p.wait = ticks+(p.sleeping?900:240);
 for(const toy of Object.values(toys)) if(toy.by === p){ toy.by = null; toy.x = p.x; toy.y = p.y; }
 const name = petName(p), lines = p.sleeping ? {cat:[name+" is purring in their sleep."],dog:[name+"'s tail is thumping in their sleep."]}
  : {cat:[name+" is purring.",name+" wants more chin scratches.",name+" bumped their head on your hand."],dog:[name+"'s tail is wagging like crazy!",name+" gave you a big lick!",name+" is so happy you're here!"]};
 const list = lines[p.info.kind]; p.line = ((p.line ?? -1)+1)%list.length; say(list[p.line]);
}

// ---- playing with the yarn or the ball ----
function pickUpToy(toy){
 toy.by = "you"; you.holding = "toy"; you.toy = toy; you.dir = "front";
 for(const p of fans(toy)){ p.sleeping = false; p.nap = null; p.path = null; p.moving = false; p.wait = ticks+99999; p.dir = you.x > p.x ? "right" : "left"; }
 say("Click where you want to throw the "+toy.word+"!",null,true);
}
function dropToy(){
 const toy = you.toy; you.toy = null; you.holding = null; toy.by = null; [toy.x,toy.y] = openSpot(you.x+12,you.y,you); fans(toy).forEach(p => p.wait = ticks+200+p.n*40);
}
function throwToy(x,y){
 const toy = you.toy, [tx,ty] = openSpot(x,Math.max(TOP,y),you); you.toy = null; you.holding = null; toy.by = null;
 you.dir = Math.abs(tx-you.x) > 12 ? (tx>you.x?"right":"left") : ty>you.y ? "front" : "back";
 toy.fly = {x:you.x,y:you.y,tx,ty,t:0,time:34,high:22,next:() => chase(toy)}; toy.hops = 0;
 // everyone who likes it runs right away. the closest one usually gets it and the rest crowd around
 const order = fans(toy).sort((a,b) => Math.hypot(a.x-tx,a.y-ty)-Math.hypot(b.x-tx,b.y-ty));
 if(order.length > 1 && Math.random() < .6) order.unshift(...order.splice(Math.random()*order.length|0,1));      // but sometimes someone else wins
 toy.who = order[0];
 setTimeout(() => { if(toy.by) return; order.forEach((p,i) => { const [a,b] = [[0,0],[20,5],[-20,5],[17,-11],[-17,-11]][i]; sendPet(p,tx+a,ty+b,() => p.dir = toy.x>p.x?"right":"left",true); }); },120);
}
function moveToy(toy){
 const f = toy.fly; if(!f) return;
 const k = Math.min(1,++f.t/f.time); toy.x = f.x+(f.tx-f.x)*k; toy.y = f.y+(f.ty-f.y)*k; toy.z = Math.sin(k*Math.PI)*f.high+(f.from||0)*(1-k);
 if(k === 1){ toy.fly = null; toy.z = 0; f.next?.(); }
}
function bump(toy,x,y){ const [tx,ty] = openSpot(x,y,you); toy.fly = {x:toy.x,y:toy.y,tx,ty,t:0,time:22,high:7,next:() => chase(toy)}; }
function chase(toy){
 if(!fans(toy).includes(toy.who)) toy.who = fans(toy)[0];
 const p = toy.who; if(!p) return;
 sendPet(p,toy.x+(p.x<toy.x?-9:9),toy.y,() => {
  if(p.info.kind === "dog"){                      // dogs bring it back
   toy.by = p; const side = p.x > you.x ? 16 : -16;
   return sendPet(p,you.x+side,you.y,() => { toy.by = null; [toy.x,toy.y] = openSpot(p.x-Math.sign(side)*9,Math.min(BOTTOM,p.y+2),you); p.dir = side>0?"left":"right"; p.happy = ticks+170; p.wait = ticks+300; say(petName(p)+" brought it back!",null,true); },true);
  }
  if(toy.hops++ < 3){                             // cats bat it around, and take turns if there's more than one
   const cats = fans(toy); toy.who = cats[Math.random()*cats.length|0] || p;
   return bump(toy,toy.x+(Math.random()<.5?-1:1)*(14+Math.random()*16),toy.y+(Math.random()-.5)*20);
  }
  p.happy = ticks+170; p.wait = ticks+300; say(petName(p)+" caught the "+toy.word+"!",null,true);
 },true);
}

// ---- the Pet settings, and the little pictures of them ----
let petOpen = null;           // which pet you're changing
function petSettings(){
 const now = state.pets.find(p => p.id === petOpen) || state.pets[0], button = (what,v,text,on) => `<button type="button" data-pet-set="${what}" data-value="${v}" aria-pressed="${on}">${text}</button>`;
 return `<section class="settings-group"><h3>My pets</h3><div class="pet-list">${state.pets.map(p => `<button type="button" data-pet-pick="${p.id}" aria-pressed="${p === now}"><canvas width="18" height="13" data-pet-face="${p.id}" aria-hidden="true"></canvas><span>${esc(p.name || "No name")}</span></button>`).join("")}${state.pets.length < MAX_PETS ? `<button type="button" class="pet-add" data-pet-add><b>+</b><span>Add a pet</span></button>` : ""}</div>${state.pets.length < MAX_PETS ? "" : `<p class="event-note">Full house! Five pets is the most you can have.</p>`}</section>`
  +(now ? `<section class="settings-group"><h3>Kind</h3><div class="row">${button("kind","cat","Cat",now.kind==="cat")}${button("kind","dog","Dog",now.kind==="dog")}</div></section>
  <section class="settings-group"><h3>Coat</h3><div class="pet-list">${Object.entries(COATS[now.kind]).map(([k,c]) => button("coat",k,`<canvas width="18" height="13" data-coat-face="${now.kind},${k}" aria-hidden="true"></canvas><span>${c[0]}</span>`,now.coat===k)).join("")}</div></section>
  <label class="settings-name">Name<input type="text" id="pet-name" data-pet-name="${now.id}" maxlength="20" autocomplete="off" value="${esc(now.name)}"></label>
  <div class="row"><button type="button" data-pet-remove="${now.id}">Remove this pet</button></div>`
  : `<p class="event-note">No pets right now. Add one any time!</p>`);
}
function addPet(kind){
 const i = state.pets.length, coats = Object.keys(COATS[kind]), used = state.pets.filter(p => p.kind === kind).map(p => p.coat);
 const pet = {id:"p"+Date.now().toString(36)+(Math.random()*1e6|0).toString(36),kind,coat:coats.find(c => !used.includes(c)) || coats[i%coats.length],name:PET_NAMES.find(n => !state.pets.some(p => p.name === n)) || ""};
 state.pets.push(pet); petOpen = pet.id;
}
document.getElementById("panelBody").addEventListener("click", e => {
 const b = e.target.closest("button"); if(!b) return; const d = b.dataset, now = state.pets.find(p => p.id === petOpen) || state.pets[0];
 let again = null;
 if(d.petPick){ petOpen = d.petPick; again = `[data-pet-pick="${d.petPick}"]`; }
 else if("petAdd" in d){ if(state.pets.length >= MAX_PETS) return; addPet(state.pets.at(-1)?.kind || "cat"); again = "#pet-name"; }
 else if(d.petRemove){ state.pets = state.pets.filter(p => p.id !== d.petRemove); petOpen = null; again = "[data-pet-pick],[data-pet-add]"; }
 else if(d.petSet){ now[d.petSet] = d.value; state.pets = cleanPets(state.pets); again = `[data-pet-set="${d.petSet}"][data-value="${d.value}"]`; }
 else if(d.helloPet){ state.pets = []; if(d.helloPet !== "none"){ addPet(d.helloPet); state.pets[0].id = petOpen = "first"; } again = `[data-hello-pet="${d.helloPet}"]`; }
 else return;
 useColors(); save(); render(); document.getElementById("panelBody").querySelector(again)?.focus({preventScroll:true});
});
document.getElementById("panelBody").addEventListener("input", e => {
 const p = state.pets.find(q => q.id === e.target.dataset.petName); if(!p) return;
 p.name = e.target.value; syncPets(); save();
 const label = document.querySelector(`[data-pet-pick="${p.id}"] span`); if(label) label.textContent = p.name || "No name";
});
function drawPetFaces(){
 document.querySelectorAll("[data-pet-face],[data-coat-face]").forEach(c => {
  const [kind,coat] = c.dataset.coatFace ? c.dataset.coatFace.split(",") : (p => p ? [p.kind,p.coat] : [])(state.pets.find(q => q.id === c.dataset.petFace)); if(!kind) return;
  const x = c.getContext("2d"), pick = hex => theme.retro ? theme.ui[shadeOf(hex,0,3)] : hex, [main,second,third,light,eye] = coatColors(kind,coat).map(pick);
  const colors = {o:pick(COLORS.line[0]),n:pick(COLORS.nose[0]),c:main,C:second,d:second,x:third,w:light,e:eye};
  x.clearRect(0,0,c.width,c.height); coatRows(kind,coat,"stand",PETS[kind].stand).forEach((row,y) => [...row].forEach((ch,i) => { if(colors[ch]){ x.fillStyle = colors[ch]; x.fillRect(i+1,y+c.height-11,1,1); } }));
 });
}
