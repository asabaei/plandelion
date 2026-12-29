// The corner by the bookshelf. Click it to use what's there:
// play the guitar, paint at the easel, or look through the telescope.
SPOTS.corner = {hit:[175,30,17,48],stand:[172,84],arrow:[183,26]};
const CORNER_STAND = {guitar:[166,86],easel:[166,80],telescope:[167,84]};
let doing = null;             // what you're busy with: {what, from, until, ...}
let painted = 0, easelNow = null, posing = "";      // how much of the picture is done, and which one it is

function useCorner(){
 if(state.corner === "guitar"){
  const song = window.parent.LittleRoomBridge?.playGuitar?.() || {name:"a quiet one",seconds:7,beat:.4};
  you.dir = "front"; doing = {what:"guitar",from:ticks,until:ticks+song.seconds*60,beat:song.beat*60};
  say("This one's called "+song.name+".");
 }
 if(state.corner === "easel"){
  you.dir = "back"; doing = {what:"easel",from:ticks,until:Infinity}; freshCanvas();
  say(painted ? "Where was I..." : "What should I paint today?");
 }
 if(state.corner === "telescope"){ you.dir = "right"; doing = {what:"telescope",from:ticks,until:Infinity}; say("Let's see what's out there...",() => { if(doing) openPanel("telescope"); }); }
}
// put up a blank canvas, unless there's a half finished picture on it
function freshCanvas(){
 if(easelNow !== null) return;
 easelNow = (state.artwork+1)%PAINTINGS.length; painted = 0;
 if(PAINTINGS[easelNow].pet && !pets.length) easelNow = 0;
 if(PAINTINGS[easelNow].pet){ const p = pets[Math.random()*pets.length|0]; posing = petName(p); state.portrait = {kind:p.info.kind,coat:p.info.coat}; useColors(); }       // a different one each time
}
// called when you walk away, or when it's finished
function stopDoing(){
 if(easelNow !== null && !painted) easelNow = null;      // changed your mind, so the old picture goes back up
 if(doing?.what === "guitar") window.parent.LittleRoomBridge?.stopGuitar?.();
 doing = null;
}
function moveCorner(){
 if(!doing) return;
 if(doing.what === "guitar" && ticks > doing.until) stopDoing();
 if(doing?.what === "easel" && (ticks-doing.from) > 40 && ticks%3 === 0 && ++painted >= PAINT_W*PAINT_H){
  const p = PAINTINGS[easelNow]; state.artwork = easelNow; easelNow = null; painted = 0; doing = null; you.dir = "front"; save();
  say("Ta-da! "+(p.pet ? "It's "+posing+"!" : p.name));
 }
}

// ---- the guitar ----
function drawGuitarOnWall(){
 rect(183,36,3,24,C.line); rect(184,38,1,22,C.wood); rect(182,33,5,5,C.line); rect(183,34,3,3,C.woodDk); dot(182,34,C.bulb); dot(186,36,C.bulb);
 round(180,57,9,9,C.line,C.woodHi); round(178,63,13,12,C.line,C.woodHi); rect(181,60,7,6,C.woodHi); round(182,61,5,5,C.line,C.back); rect(182,70,5,1,C.line); rect(184,46,1,24,C.paper);
}
function drawGuitarInHands(x,y){               // x, y = the top left of your character
 const t = ticks-doing.from, down = Math.floor(t/doing.beat*2)%2, chord = Math.floor(t/doing.beat/4)%2;
 const neck = i => [x+9+i,y+16-Math.round(i*.5)];         // it goes up to the right, 1 up for every 2 across
 for(let i=0;i<15;i++) rect(neck(i)[0],neck(i)[1]-2,1,5,C.line);
 for(let i=0;i<14;i++){ const [a,b] = neck(i); rect(a,b-1,1,3,i%4===3?C.woodDk:C.wood); }
 { const [a,b] = neck(15); rect(a-1,b-3,6,6,C.line); rect(a,b-2,4,4,C.woodDk); dot(a+1,b-3,C.bulb); dot(a+3,b-3,C.bulb); dot(a+1,b+2,C.bulb); dot(a+3,b+2,C.bulb); }
 oval(x+2,y+18,6,5,C.line); oval(x+8,y+16,5,4,C.line); oval(x+2,y+18,5,4,C.woodHi); oval(x+8,y+16,4,3,C.woodHi);      // the body
 oval(x+7,y+17,2,2,C.back); rect(x,y+18,1,4,C.line);
 for(let i=0;i<20;i++){ const a = x+1+i, b = y+20-Math.round(i*.5); dot(a,b,C.paper); }                             // a string
 const hx = x+4, hy = y+15+down*2; rect(hx-3,hy-4,4,4,C.line); rect(hx-2,hy-3,2,3,C.topC); rect(hx-1,hy-1,4,4,C.line); rect(hx,hy,2,2,C.skin);     // strumming
 const [nx,ny] = neck(chord?8:10); rect(nx-1,ny-1,4,5,C.line); rect(nx,ny,2,3,C.skin);                             // holding down the strings
 if(calm.matches) return;
 for(let i=0;i<3;i++){                                // little notes floating up
  const k = (t+i*50)%150, a = x+22+i*4+Math.sin(k/14)*2, b = y+2-k/6; if(k > t) continue;
  rect(a+2,b-4,1,4,C.line); rect(a,b-1,2,2,C.line); rect(a+2,b-4,2,1,C.line);
 }
}

// ---- the easel ----
const PAINT_X = 178, PAINT_Y = 48, PAINT_W = 12, PAINT_H = 15;
// each picture is 12 wide and 15 tall
const PAINTINGS = [
{name:"A sunset.",rows:["yyyyyyyyyyyy","yyyyyyyyyyyy","yyyyyyyyyyyy","yyyyssssyyyy","yyyssssssyyy","rrrssssssrrr","rrrssssssrrr","rrrrrrrrrrrr","rrrrrrrrrrrr","tttttttttttt","ttttsssstttt","tttttttttttt","tttttssttttt","tttttttttttt","tttttttttttt"],
 colors:{y:"dusk3",r:"dusk1",t:"b4",s:"sun"}},
{name:"A dandelion.",rows:["aaaaaaaaaaaa","aaaayyyyaaaa","aaayyyyyyaaa","aayyoyyoyyaa","aayyyyyyyyaa","aayoyyoyyyaa","aaayyyyyyaaa","aaaayggyaaaa","aaaaaggaaaaa","aaaaaggaaaaa","agaaaggaaaga","aggaaggaagga","aagggggggaaa","gggggggggggg","gggggggggggg"],
 colors:{a:"day",y:"bulb",o:"pump",g:"leaf"}},
{name:"The night sky.",rows:["nnnnnnnnnnnn","nwnnnnnmmnnn","nnnnnnmmnnwn","nnnnnnmmnnnn","nnwnnnnmmnnn","nnnnnnnnnnnn","nnnnnnnnnnwn","nnnwnnnnnnnn","nnnnnnnwnnnn","nnnnnnnnnnnn","nnnnhhnnnnnn","nnhhhhhhnnhh","hhhhhyhhhhhh","hhhhhhhhhyhh","hhhhhhhhhhhh"],
 colors:{n:"night",w:"star",m:"moon",h:"hillNight",y:"bulb"}},
{name:"My pet.",pet:true,rows:["pppppppppppp","ppcppppppcpp","pcccppppcccp","pcmccccccmcp","pccccccccccp","pccccccccccp","pcegccccegcp","pceecccceecp","pccccnnccccp","pcccoccocccp","ppcccoocccpp","ppmccccccmpp","ppmmccccmmpp","ppmccccccmpp","ppmccccccmpp"],
 colors:{p:"pinkP",o:"line",g:"white",n:"nose",c:"coatArt",m:"markArt",C:"markArt",x:"thirdArt",w:"lightArt",e:"eyeArt"},
 dog:["pppppppppppp","pppccccccppp","pmmccccccmmp","mmmccccccmmm","mmmccccccmmm","mmegccccegmm","mmeecccceemm","mmccccccccmm","pmcccoocccmp","ppcccoocccpp","ppccoccoccpp","pppccttccppp","pppccccccppp","ppccccccccpp","ppccccccccpp"],dogColors:{t:"heart"}},
{name:"A tiny house.",rows:["aaaaaaaaaaaa","aaaaaaaaawwa","aaaaaaaawwww","aaaarraaaaaa","aaarrrraaaaa","aarrrrrraaaa","arrrrrrrraaa","accccccccaaa","acyyccddaaaa","acyyccddcaaa","acccccddcaaa","gcccccddcggg","gggggggggggg","gggfggggfggg","gggggggggggg"],
 colors:{a:"day",w:"white",r:"b0",c:"paper",y:"bulb",d:"woodDk",g:"leafHi",f:"b7"}},
{name:"A rainbow.",rows:["aaaaaaaaaaaa","aaaarrrraaaa","aarroooorraa","arooyyyyoora","aroyggggyora","royggbbggyor","roygbbbbgyor","roygbaabgyor","roygbaabgyor","wwwwaaaawwww","wwwwwaawwwww","aaaaaaaaaaaa","gggggggggggg","gggggggggggg","gggggggggggg"],
 colors:{a:"day",r:"b0",o:"b1",y:"b2",g:"b3",b:"b5",w:"white"}},
{name:"The sea.",rows:["aaaaaaaaaaaa","aaaaaaaaassa","aaaaaaaaassa","aaaaawaaaaaa","aaaawwaaaaaa","aaawwwaaaaaa","aawwwwaaaaaa","aaaaawaaaaaa","abbbbbbbbaaa","ttbbbbbbtttt","tttttttttttt","ttlltttttllt","tttttttttttt","dddddddddddd","dddddddddddd"],
 colors:{a:"day",s:"sun",w:"white",b:"b0",t:"b4",l:"cloud",d:"paper"}}
];
const cleanPortrait = p => { const kind = p?.kind || state.pets[0]?.kind || "cat", coat = p?.coat || state.pets[0]?.coat, ok = kind === "dog" ? "dog" : "cat"; return {kind:ok,coat:Object.hasOwn(COATS[ok],coat) ? coat : Object.keys(COATS[ok])[0]}; };
function paintAt(p,x,y){ if(!p.pet) return C[p.colors[p.rows[y][x]]];
 const {kind,coat} = state.portrait, dog = kind === "dog", ch = coatRows(kind,coat,"face",dog ? p.dog : p.rows)[y][x];
 // a white sparkle disappears on light fur and makes them look mad, so those pets get softer eyes
 if((ch === "e" || ch === "g") && bright(COATS[kind][coat][1]) > .85){
  if(x === 3 || x === 8) return C.line;                                // the pupil, on the side by the nose
  if(!dog) return y === 6 ? C.glintArt : C.eyeArt;                    // cats: their eye color, lighter on top
  return C.coatArt;                                                    // dogs: just a dark dot, with a little light fur next to it
 }
 return C[dog && p.dogColors[ch] || p.colors[ch]];
}
function drawEasel(){
 for(let i=0;i<34;i++){ dot(183-i*.17,43+i,C.woodDk); dot(184+i*.17,43+i,C.woodDk); } rect(183,41,2,36,C.wood);
 frame(PAINT_X-1,PAINT_Y-1,PAINT_W+2,PAINT_H+2,C.line,C.white); rect(PAINT_X-2,PAINT_Y+PAINT_H+1,PAINT_W+4,2,C.line); rect(PAINT_X-1,PAINT_Y+PAINT_H+1,PAINT_W+2,1,C.wood);
 const working = easelNow !== null, which = PAINTINGS[working ? easelNow : state.artwork], until = !which ? 0 : working ? painted : 999;     // blank until you paint something
 for(let i=0;i<PAINT_W*PAINT_H && i<until;i++){ const [px,py] = brushAt(i); dot(PAINT_X+px,PAINT_Y+py,paintAt(which,px,py)); }
}
// back and forth, one row at a time, like a real brush
function brushAt(i){ const y = i/PAINT_W|0, x = i%PAINT_W; return [y%2 ? PAINT_W-1-x : x,y]; }
function drawPaintingArm(x,y){
 const [px,py] = brushAt(Math.min(painted,PAINT_W*PAINT_H-1)), which = PAINTINGS[easelNow]; if(!which) return;
 const tipX = PAINT_X+px, tipY = PAINT_Y+py, hx = Math.min(tipX-3,x+20), hy = Math.max(tipY+3,y+5), sx = x+15, sy = y+14, n = 12;
 for(const [size,c] of [[4,C.line],[2,C.topC]]) for(let i=0;i<=n;i++) rect(sx+(hx-sx)*i/n-(size>>1)+1,sy+(hy-sy)*i/n-(size>>1)+1,size,size,c);
 rect(hx-1,hy-1,4,4,C.line); rect(hx,hy,2,2,C.skin);
 for(let i=0;i<=8;i++) dot(hx+1+(tipX-hx-1)*i/8,hy-1+(tipY-hy+1)*i/8,i>6 ? paintAt(which,px,py) : C.woodDk);
}

// ---- the telescope ----
function drawTelescope(){
 for(let i=0;i<17;i++){ dot(183-i*.36,60+i,C.line); dot(184+i*.36,60+i,C.line); rect(183,60+i,2,1,C.woodDk); } rect(181,58,6,4,C.line); rect(182,59,4,2,C.bulb);
 for(let i=0;i<17;i++) rect(174+i,68-i,3,i>11?6:i<3?3:5,C.line);
 for(let i=1;i<16;i++) rect(175+i,68-i+(i>11?1:1),1,i>11?4:i<3?1:3,i>13||i===11?C.bulb:i<3?C.ink:C.b5);
 for(let i=4;i<11;i++) dot(175+i,69-i,C.day);
}
function drawCorner(){
 if(state.corner === "guitar" && doing?.what !== "guitar") drawGuitarOnWall();
 if(state.corner === "easel") drawEasel();
 if(state.corner === "telescope") drawTelescope();
}

// ---- looking through the telescope ----
// The outside is a long picture, 340 wide and 150 tall. You see a round piece of it at a time.
const VIEW = 72, SCENE_W = 340, SCENE_H = 150;
let lookX = 26, lookY = 6, scopeFrame = 0;
const SCENERY = [
 {x:62, y:42, when:["night"],         text:"The moon! You can see its little craters."},
 {x:148,y:34, when:["night"],         text:"Saturn. The rings are real!"},
 {x:226,y:48, when:["night"],         text:"Stars shaped like a dandelion. Make a wish."},
 {x:312,y:40, when:["night"],         text:"Wait... is that a UFO?"},
 {x:108,y:96, when:["night"],         text:"An owl. It's staring right at you."},
 {x:72, y:44, when:["day","sunset"],  text:"A hot air balloon! I wonder where it's going."},
 {x:160,y:30, when:["day"],           text:"That cloud looks like a bunny."},
 {x:232,y:50, when:["day"],           text:"Somebody's flying a kite."},
 {x:312,y:36, when:["day","sunset"],  text:"Birds heading home together."},
 {x:172,y:62, when:["sunset"],        text:"The sun is almost asleep."},
 {x:236,y:34, when:["sunset"],        text:"The first star of the night. Make a wish."},
 {x:108,y:98, when:["day","sunset"],  text:"A bird in the tall tree."},
 {x:276,y:92, when:["day","sunset","night"], roof:true, text:"The neighbor's cat is on the roof. It sees you too."},
 {x:36, y:122,when:["day","sunset","night"], text:"A whole field of dandelions!"}
];
const SKY_ART = {
 moon:["...oooooo...","..owwwwwwo..",".owwgwwwwwo.","owwggwwwwwwo","owwwwwwwgwwo","owwwwwwggwwo","owgwwwwwwwwo","owwwwwgwwwwo","owwwwwwwwwwo",".owwgwwwwwo.","..owwwwwwo..","...oooooo..."],
 saturn:["......oooo......",".....oyyyyo..rr.","....oydyyyyorr..","....oyyyyyrro...","....oddyrrddo...","...rorryyyyyo...","..rr.oyyyyyo....",".rr...odddo.....","r......ooo......"],
 ufo:["......oooo......",".....obbbbo.....","....obwbbbbo....","..oooooooooooo..",".oggggggggggggo.","ogyggyggyggyggo.",".oooooooooooooo.","....o......o...."],
 balloon:["....oooooo....","..oorryyrroo..",".orrryyyyrrro.",".orrryyyyrrro.","orrrryyyyrrrro","orrrryyyyrrrro","orrrryyyyrrrro",".orrryyyyrrro.",".orrryyyyrrro.","..orryyyyrro..","...oryyyyro...","....orryro....",".....o..o.....",".....o..o.....","....oooooo....","....obbbbo....","....obbbbo....","....oooooo...."],
 bunny:["..ww....ww......","..www...www.....","...ww....ww.....","...wwwwwwww.....","..wwwwwwwwwww...",".wwwwwwwwwwwwww.","wwwwwwwwwwwwwwww","wwwwwwwwwwwwwwww",".wwwwwwwwwwwwww."],
 kite:["....o....","...oro...","..orryo..",".orrryyo.","orrrryyyo",".obbbggo.","..obbgo..","...obo...","....o...."],
 owl:[".o.....o.","oboooooob","obwwbwwbo","obwobowbo","obbbybbbo","obttttbbo","obtttttbo","obtttttbo",".obbbbbo.","..oyoyo.."],
 bird:["...ooo...","..obbbo..",".obobbbo.","yybbbbbbo",".obbwwbbo","..obwwbbo","...obbbo.","....oyo.."],
 cat:["o.....o...","oo...oo...","ocooooco..","ocycycco..","occnccco.o","occcccccoo",".occcccco.","..occccco.",".occococo.",".oooooooo."]
};
function scopeColors(){ return {o:"line",w:"white",g:"ink",y:"bulb",d:"pump",r:"b0",b:"b5",t:"paper",n:"nose"}; }
function openScope(){
 cancelAnimationFrame(scopeFrame); const c = $("scope"); if(!c) return;
 const x = c.getContext("2d"), hex = n => theme.retro ? theme.ui[COLORS[n][1]] : COLORS[n][0];
 const time = timeOfDay(), night = time === "night", colors = scopeColors();
 const box = (a,b,w,h,n) => { x.fillStyle = hex(n); x.fillRect(Math.round(a),Math.round(b),w,h); };
 const picture = (rows,a,b,more={}) => rows.forEach((row,j) => [...row].forEach((ch,i) => { const n = more[ch] || colors[ch]; if(ch !== "." && n) box(a+i,b+j,1,1,n); }));
 const middle = (name,cx,cy,more) => { const rows = SKY_ART[name]; picture(rows,cx-(rows[0].length>>1),cy-(rows.length>>1),more); };
 // one of your cats sneaks onto the roof. if you don't have one, it's the neighbor's
 const cats = pets.filter(p => p.info.kind === "cat"), sneaky = cats[Math.random()*cats.length|0], roofCoat = sneaky ? sneaky.info.coat : "grey";
 setFur("Roof","cat",roofCoat); const roofCat = coatRows("cat",roofCoat,"roof",SKY_ART.cat);
 let drag = null, said = "";
 const move = (dx,dy) => { lookX = Math.max(0,Math.min(SCENE_W-VIEW,lookX+dx)); lookY = Math.max(0,Math.min(SCENE_H-VIEW,lookY+dy)); };
 c.onpointerdown = e => { drag = [e.clientX,e.clientY]; c.setPointerCapture(e.pointerId); c.focus({preventScroll:true}); };
 c.onpointermove = e => { if(!drag) return; const k = VIEW/c.getBoundingClientRect().width; move((drag[0]-e.clientX)*k,(drag[1]-e.clientY)*k); drag = [e.clientX,e.clientY]; };
 c.onpointerup = c.onpointercancel = () => drag = null;
 c.onkeydown = e => { const d = {ArrowLeft:[-7,0],ArrowRight:[7,0],ArrowUp:[0,-7],ArrowDown:[0,7]}[e.key]; if(!d) return; e.preventDefault(); move(...d); };
 // the arrow buttons keep going while you hold them
 document.querySelectorAll("[data-look]").forEach(b => { const [dx,dy] = b.dataset.look.split(",").map(Number); b.onpointerdown = () => b.held = [dx,dy]; b.onpointerup = b.onpointerleave = b.onpointercancel = () => b.held = null; b.onclick = e => { if(!e.detail) move(dx*9,dy*9); }; });
 (function draw(){
  if(!c.isConnected || openName !== "telescope") return;
  document.querySelectorAll("[data-look]").forEach(b => { if(b.held) move(b.held[0]*1.3,b.held[1]*1.3); });
  const t = calm.matches ? 0 : ticks;
  x.setTransform(1,0,0,1,0,0); x.save(); x.translate(-Math.round(lookX),-Math.round(lookY));
  box(0,0,SCENE_W,SCENE_H,{day:"day",sunset:"dusk2",night:"night"}[time]);
  if(time === "sunset"){ box(0,0,SCENE_W,40,"dusk1"); for(let i=0;i<SCENE_W;i+=2){ box(i,40,1,1,"dusk1"); box(i+1,72,1,1,"dusk3"); } box(0,73,SCENE_W,40,"dusk3"); }
  if(night){
   for(let i=0;i<90;i++){ const a = i*73%SCENE_W, b = i*41%88; if((t>>5)+i & 3) box(a,b,1,1,"star"); if(i%11===0){ box(a-1,b,3,1,"star"); box(a,b-1,1,3,"star"); } }
   middle("moon",62,42,{o:"sun",w:"moon",g:"shadeOff"}); middle("saturn",148,34,{o:"line",r:"star",y:"shadeOn",d:"bulbDim"});
   // the dandelion stars
   const S = [[226,34],[217,38],[235,38],[213,47],[239,47],[219,55],[233,55],[226,46],[226,64],[226,74]]; for(const [a,b] of S) for(let k=0;k<=10;k++) if(k%3===0 && b<60) box(226+(a-226)*k/10,46+(b-46)*k/10,1,1,"hillNight"); for(let b=48;b<74;b+=3) box(226,b,1,1,"hillNight"); for(const [a,b] of S){ box(a-1,b,3,1,"moon"); box(a,b-1,1,3,"moon"); }
   middle("ufo",312+Math.sin(t/40)*7,40+Math.sin(t/23)*2,{g:(t>>4)%2?"ink":"plastic"});
   if(t%420 < 34){ const k = t%420; for(let i=0;i<9;i++) box(120+k*4-i*2,8+k*1.4-i*.7,2,1,i<3?"moon":"star"); }          // a shooting star
  }else{
   for(const [a,b,w] of [[10,20,26],[110,62,30],[196,16,22],[262,58,28]]){ const s = (a+t/18)%(SCENE_W+40)-20; box(s+4,b-3,w-12,3,"cloud"); box(s,b,w,4,"cloud"); box(s+3,b+4,w-8,2,"cloud"); }
   middle("balloon",72,44+Math.sin(t/50)*3,{b:"woodHi"});
   for(let i=0;i<7;i++){ const a = 312+(i-3)*8, b = 30+Math.abs(i-3)*4, f = (t>>4)+i&1; box(a-2,b-f,2,1,"line"); box(a,b,1,1,"line"); box(a+1,b-f,2,1,"line"); }
  }
  if(time === "day"){ middle("bunny",160,30,{w:"cloud"}); const kx = 232+Math.sin(t/30)*4, ky = 46+Math.sin(t/21)*2; for(let k=0;k<=30;k++) box(kx+(212-kx)*k/30,ky+4+(108-ky)*k/30+Math.sin(k/30*Math.PI)*6,1,1,"white"); middle("kite",kx,ky,{b:"b4",g:"b3"}); }
  if(time === "sunset"){ x.fillStyle = hex("sun"); for(let j=-13;j<=13;j++){ const w = Math.sqrt(180-j*j)|0; x.fillRect(172-w,66+j,w*2,1); } box(234,34,5,1,"sun"); box(236,32,1,5,"sun"); }
  // hills, trees and houses
  const hill = {day:"hillDay",sunset:"hillDusk",night:"hillNight"}[time], near = night ? "pine" : "leaf", nearHi = night ? "leaf" : "leafHi";
  for(let a=0;a<SCENE_W;a++){ const h = 92+Math.round(9*Math.sin(a*.028)+4*Math.sin(a*.071)); box(a,h,1,SCENE_H-h,hill); }
  for(let a=0;a<SCENE_W;a++){ const h = 114+Math.round(6*Math.sin(a*.034+2)+2*Math.sin(a*.09)); box(a,h,1,SCENE_H-h,near); box(a,h,1,2,nearHi); }
  const treeTop = night ? ["pineDk","pineDk","hillNight"] : ["pineDk","pine","pineHi"];
  const tree = (a,b,s) => { box(a-1,b-3,3,6,"woodDk"); for(let r=0;r<3;r++) for(let j=0;j<s;j++) box(a-(j*.8+2+r*1.5|0),b-3-(3-r)*s+j+r,(j*.8+2+r*1.5|0)*2+1,1,j===s-1?treeTop[0]:r?treeTop[1]:treeTop[2]); };
  for(const [a,b,s] of [[84,116,7],[130,122,6],[196,122,7],[322,118,8],[8,112,6]]) tree(a,b,s);
  tree(108,120,8); if(night) middle("owl",108,95,{b:"wood",y:"bulb",t:"paper"}); else middle("bird",108,96,{b:"b5",y:"bulb"});
  const house = (a,b,w,wall,roof) => { box(a-1,b-1,w+2,17,"line"); box(a,b,w,15,wall); for(let j=0;j<8;j++) box(a-3+j,b-1-j,w+6-j*2,1,j===7||j===0?"line":roof); box(a+3,b+4,5,5,"line"); box(a+4,b+5,3,3,night||time==="sunset"?"bulb":"screen"); box(a+w-8,b+6,5,9,"woodDk"); };
  house(262,104,28,"paper","b0"); house(300,110,20,"yellowP","b4"); house(158,112,22,"pinkP","b6"); picture(roofCat,271,86,{c:"coatRoof",C:"markRoof",x:"thirdRoof",w:"lightRoof"});
  for(let i=0;i<22;i++){ const a = 10+i*37%62, b = 120+i*13%24; box(a,b,1,4,nearHi); if(i%4) { box(a-1,b-2,3,2,night?"bulbDim":"bulb"); box(a,b-3,1,1,night?"bulbDim":"bulb"); } else { box(a-1,b-3,3,3,"white"); box(a,b-4,1,1,"white"); } }
  if(!calm.matches) for(let i=0;i<5;i++) box((30+i*47+t*.3)%SCENE_W,108-i*7+Math.sin(t/20+i)*4,1,1,"white");          // seeds drifting by
  for(let i=0;i<70;i++){                                                                                               // weather
   if(state.weather === "rain") box(i*47%SCENE_W,(i*29+t*2)%SCENE_H,1,4,night?"rain":"rainDay");
   if(state.weather === "snow") box((i*47+Math.sin(t/14+i)*4+SCENE_W)%SCENE_W,(i*29+t*.4)%SCENE_H,i%3?1:2,i%3?1:2,"cloud");
   if(state.weather === "petals" && i<40) box((i*47+t*.5)%SCENE_W,(i*29+t*.35)%SCENE_H,2,1,i%2?"petal":"petal2");
  }
  x.restore();
  // the round edge
  for(let b=0;b<VIEW;b++) for(let a=0;a<VIEW;a++){ const d = Math.hypot(a+.5-VIEW/2,b+.5-VIEW/2); if(d > VIEW/2-1) x.clearRect(a,b,1,1); else if(d > VIEW/2-4) box(a,b,1,1,d > VIEW/2-2 ? "line" : "woodDk"); }
  const cx = lookX+VIEW/2, cy = lookY+VIEW/2; let best = null, far = 26;
  for(const s of SCENERY) if(s.when.includes(time)){ const d = Math.hypot(s.x-cx,(s.y-cy)*.7); if(d < far){ far = d; best = s; } }
  const text = best ? best.roof && sneaky ? "Wait, is that "+petName(sneaky)+" on the roof?!" : best.text : "Drag the view to look around."; if(text !== said){ said = text; $("scopeText").textContent = text; }
  scopeFrame = requestAnimationFrame(draw);
 })();
}
const telescopePage = () => ["Through the telescope",`<div class="scope"><button type="button" data-look="-1,0" aria-label="Look left">&lt;</button><canvas id="scope" width="${VIEW}" height="${VIEW}" tabindex="0" aria-label="The view outside. Drag or use the arrow keys to look around."></canvas><button type="button" data-look="1,0" aria-label="Look right">&gt;</button></div><p id="scopeText" role="status"></p>`];
