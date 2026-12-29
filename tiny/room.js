// Draws the room one pixel at a time into a 192 x 148 grid of color numbers,
// then turns the numbers into real colors at the very end.
const W = 192, H = 148, FLOOR = 60, LAMP = [124,50];

// Room themes. ui = text, accent, soft and paper colors for the buttons and pages.
// The retro ones only use their four ui colors for everything.
const THEMES = {
 rose:  {name:"Rose",  chair:"#e2867a",wall:"#efb0a7",dots:"#f9cfc2",trim:"#a65c5c",trimHi:"#d68b81",rug:"#ab8ac0",rugEdge:"#7a5a94",rugLine:"#f3dff0",curtain:"#fff0da",curtainLine:"#eec9a5",ui:["#3a2436","#a8506a","#f3b9b0","#fff4e4"]},
 sage:  {name:"Sage",  chair:"#e6a35c",wall:"#b7cda2",dots:"#d5e3c1",trim:"#67855a",trimHi:"#94b080",rug:"#e9b56d",rugEdge:"#b5763d",rugLine:"#fff0cf",curtain:"#fff5dd",curtainLine:"#e6cfa2",ui:["#2b3530","#5c7f52","#bdd5a8","#fbf7e6"]},
 sky:   {name:"Sky",   chair:"#f0c063",wall:"#a6cde2",dots:"#cbe5f0",trim:"#5680a5",trimHi:"#86aecb",rug:"#f1a690",rugEdge:"#bd675f",rugLine:"#ffe9dc",curtain:"#ffffff",curtainLine:"#d5e4ee",ui:["#26304a","#4a76a1","#b3d6ea","#fbf8ee"]},
 lilac: {name:"Lilac", chair:"#e79bb8",wall:"#cab4e4",dots:"#e3d5f4",trim:"#8064a7",trimHi:"#a98fcc",rug:"#8fc3aa",rugEdge:"#558b77",rugLine:"#e5f7ea",curtain:"#fff4e8",curtainLine:"#ecd2d8",ui:["#32264d","#7a5cab","#d3bfee","#fdf5ff"]},
 butter:{name:"Butter",chair:"#6fa7a3",wall:"#f5d78c",dots:"#fdebc0",trim:"#bb8441",trimHi:"#dda95d",rug:"#da7a6e",rugEdge:"#9c4949",rugLine:"#ffe3cf",curtain:"#fffaf0",curtainLine:"#f0cfa6",ui:["#40291f","#a8622c","#f5cf83","#fff8e3"]},
 mint:  {name:"Retro green",retro:true,ui:["#23324a","#4f8a7a","#a5d3a0","#f1fbdc"]},
 mono:  {name:"Retro grey", retro:true,ui:["#232323","#6b6b6b","#b1b1ab","#f4f4ee"]}
};
// name: [color, which of the 4 retro shades it becomes (0 dark - 3 light), 1 if it glows at night]
const COLORS = {
 line:["#3a2436",0], white:["#fffaf0",3], paper:["#fff3dc",3], ink:["#a98f8a",1], shadow:["#a8694a",1],
 floor:["#e3a972",3], floor2:["#dca068",3], gap:["#c4834f",2],
 woodHi:["#e8b277",3], wood:["#c07c48",2], woodDk:["#8a4f34",1], back:["#643a2c",1],
 plastic:["#e4d5c0",1], screen:["#c5eee8",3,1], code1:["#4a86a8",1,1], code2:["#7fc2cc",2,1],
 mug:["#e9806c",3], mugHi:["#f7a891",3],
 day:["#a5dcf3",3,1], cloud:["#ffffff",2,1], dusk1:["#e5798a",2,1], dusk2:["#f6a27a",2,1], dusk3:["#fccf8e",2,1], sun:["#fff3b8",3,1],
 night:["#232c5a",0,1], moon:["#fff3c4",3,1], star:["#cfd9ff",2,1], hillDay:["#74b277",1,1], hillDusk:["#7a4a72",1,1], hillNight:["#3a4a7a",1,1],
 rain:["#e2f1ff",3,1], rainDay:["#5a93c4",1,1], snowDay:["#ffffff",2,1], petal:["#f58fb0",1,1], petal2:["#ffc4d4",3,1],
 cork:["#dda56b",2], corkDot:["#c08a53",1], pin:["#d5484f",0], bulb:["#ffe27c",3,1], bulbDim:["#ffb95e",2,1],
 pinkP:["#f7b4b9",3], yellowP:["#ffe08c",3], blueP:["#b0daee",3],
 shadeOn:["#ffdf94",3,1], shadeOnLine:["#f2ae5a",2,1], shadeOff:["#dcbb8c",2], shadeOffLine:["#b58e62",1], pole:["#7a5140",1],
 b0:["#c84f52",3], b1:["#e48c48",1], b2:["#eec45a",2], b3:["#6ea268",3], b4:["#489797",2], b5:["#5a7abb",1], b6:["#916db3",3], b7:["#e893a8",2],
 leaf:["#4c8d58",1], leafHi:["#8bc67d",2], pot:["#d57b51",2], potHi:["#f0aa80",3],
 bed:["#b2625c",1], bedHi:["#d58b7c",2], cushion:["#ffe9d0",3], cushionLow:["#efcba6",2],
 lightRed:["#ff6b64",2,1], lightGreen:["#7fdc84",3,1], lightBlue:["#6fb2ff",2,1], lightPink:["#ff9dc0",3,1], lightOrange:["#ff9a3d",3,1], lightPurple:["#b58cf0",2,1],
 pine:["#3f8058",1], pineHi:["#62a86e",2], pineDk:["#2f6349",0], pump:["#e8873a",2], pumpHi:["#f7ab5c",3], pumpDk:["#bd6128",1],
 sign:["#9a5c3c",1], signHi:["#c98d5b",2], signText:["#fff0cf",3,1], tea:["#c9793f",1], vinyl:["#2e2734",0], string:["#cbb39a",2],
 blush:["#f29a8c",2], mouth:["#b04e4c",1], heart:["#e2506a",1], nose:["#e78088",1],
 // these ones change with your theme and your look
 wall:["#fff",2], dots:["#fff",3], trim:["#fff",1], trimHi:["#fff",3], rug:["#fff",2], rugEdge:["#fff",1], rugLine:["#fff",3], curtain:["#fff",3], curtainLine:["#fff",2], chair:["#fff",2], chairHi:["#fff",3], chairDk:["#fff",1],
 skin:["#fff",3], hair:["#fff",1], hairHi:["#fff",2], topC:["#fff",3], bottomC:["#fff",1], fur:["#fff",3], fur2:["#fff",1]
};
const C = {}, names = Object.keys(COLORS); names.forEach((n,i) => C[n] = i);   // C.wall is the number for the wall color
const canvas = document.getElementById("room"), ctx = canvas.getContext("2d");
const grid = new Uint8Array(W*H), picture = ctx.createImageData(W,H);

const toRgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const mix = (h,k,to) => "#"+toRgb(h).map(v => Math.round(v+(to-v)*k).toString(16).padStart(2,"0")).join("");
const bright = h => { const [r,g,b] = toRgb(h); return (r*.3+g*.59+b*.11)/255; };
const shadeOf = (h,low,high) => Math.max(low,Math.min(high,Math.round(bright(h)*3.4-.3)));
let theme = THEMES.rose, paint = [], ui = [];
function useColors(){
 theme = THEMES[state.theme] || THEMES.rose;
 if(!theme.retro) for(const k of ["wall","dots","trim","trimHi","rug","rugEdge","rugLine","curtain","curtainLine"]) COLORS[k][0] = theme[k];
 if(!theme.retro){ COLORS.chair[0] = theme.chair; COLORS.chairHi[0] = mix(theme.chair,.28,255); COLORS.chairDk[0] = mix(theme.chair,.3,0); }
 const l = state.look, coat = (COATS[state.pet]||COATS.cat)[state.coat] || Object.values(COATS[state.pet]||COATS.cat)[0];
 const set = (k,hex,low,high) => { COLORS[k][0] = hex; COLORS[k][1] = shadeOf(hex,low,high); };
 set("skin",l.skin,3,3); set("hair",l.hairColor,0,2); COLORS.hairHi = [mix(l.hairColor,.32,255),COLORS.hair[1]+1];
 set("topC",l.topColor,1,3); set("bottomC",l.bottomColor,0,3); set("fur",coat[1],1,3); set("fur2",coat[2],0,2);
 const [r,g,b] = toRgb(l.skin); COLORS.blush[0] = "#"+[Math.min(255,r+4),g*.77,b*.76].map(v => Math.round(v).toString(16).padStart(2,"0")).join("");   // blush = pinker skin
 paint = names.map(n => toRgb(COLORS[n][0])); ui = theme.ui.map(toRgb);
 theme.ui.forEach((c,i) => document.documentElement.style.setProperty("--c"+i,c));
}

// ---- tiny drawing tools ----
let moveX = 0, moveY = 0;
function at(x,y,draw){ moveX = x; moveY = y; draw(); moveX = moveY = 0; }     // draw something shifted over
function dot(x,y,c){ x = (x+moveX)|0; y = (y+moveY)|0; if(x>=0 && y>=0 && x<W && y<H) grid[y*W+x] = c; }
function rect(x,y,w,h,c){ for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(x+i,y+j,c); }
function frame(x,y,w,h,line,fill){ rect(x,y,w,h,line); rect(x+1,y+1,w-2,h-2,fill); }
function round(x,y,w,h,line,fill){ rect(x+1,y,w-2,h,line); rect(x,y+1,w,h-2,line); rect(x+1,y+1,w-2,h-2,fill); }
const whole = new Uint8Array(W*H);   // 1 = fully lit, 2 = fully dark, so the dotted light edge never cuts through a face
function circle(x,y,size,line,fill){
 const r = size/2; for(let j=0;j<size;j++) for(let i=0;i<size;i++){ const d = Math.hypot(i+.5-r,j+.5-r); if(d<=r+.1) dot(x+i,y+j,d>r-1?line:fill); }
}
function art(rows,x,y,colors,flip){
 const mark = Math.hypot(x+rows[0].length/2-LAMP[0],(y+10-LAMP[1])*.95) < 60 ? 1 : 2;
 rows.forEach((row,j) => { for(let i=0;i<row.length;i++){ const c = colors[row[i]], px = x+(flip?row.length-1-i:i); if(c === undefined) continue; dot(px,y+j,c); if(px>=0 && px<W && y+j<H) whole[(y+j)*W+px] = mark; } });
}

// ---- where things are. "stand" is where you walk to, "hit" is what you can click,
// "sign" is its words, the middle, the top, and how wide the wood is ----
const SPOTS = {
 window:{hit:[10,3,46,41],  stand:[62,84], sign:["WINDOW",32.5,3,48]},
 desk:  {hit:[10,44,48,34], stand:[34,94], sign:["DESK",38,65]},
 board: {hit:[64,4,51,38],  stand:[78,86], sign:["VISION BOARD",89.5,3,51]},
 music: {hit:[66,42,46,34], stand:[100,86],sign:["MUSIC",89.5,58]},
 lamp:  {hit:[112,21,24,53],stand:[124,86],sign:["LAMP",124.5,44]},
 books: {hit:[135,3,43,73], stand:[148,86],sign:["BOOKSHELF",156,3,42]},
 chair: {hit:[151,88,36,34],stand:[169,125],arrow:[169,81]},
 mug:   {hit:[135,97,16,14],stand:[129,117],arrow:[141,90]},
 cake:  {hit:[97,108,23,36],stand:[88,143],arrow:[108,100],when:"birthday"},
 toy:   {hit:[0,0,14,14],   stand:[74,136], arrow:[74,128]}
};
// furniture you can't walk through: [left, top, wide, tall]
const SOLID = {chair:[151,88,37,33],table:[135,103,16,18],bed:[19,119,39,22],plant:[0,114,21,30],stack:[165,130,22,14],
 pumpkins:[4,80,28,14,"halloween"], bear:[6,79,13,14,"valentine"], party:[97,117,23,28,"birthday"]};      // the last word = only for that holiday
const you = {x:92,y:112,dir:"front",sitting:false,holding:null,sipUntil:0,moving:false,path:null,after:null};
const pet = {x:122,y:124,dir:"left",moving:false,path:null,after:null,wait:0,fast:false,sleeping:false,happy:0};
const toy = {x:74,y:142,z:0,fly:null,by:null};   // the yarn or the ball. by = who has it
const keys = new Set();
let hover = null, ticks = 0;
// Reduce Motion turns off the sparkles, steam and confetti. walking stays, so nobody teleports
const calm = matchMedia("(prefers-reduced-motion:reduce)");

function timeOfDay(){
 if(state.time !== "auto") return state.time;
 const h = new Date().getHours();
 return h >= 7 && h < 17 ? "day" : h >= 17 && h < 19 ? "sunset" : "night";
}

function drawWalls(){
 rect(0,0,W,FLOOR,C.wall);
 for(let y=6;y<FLOOR-6;y+=8) for(let x=(y%16===6?4:8);x<W;x+=8){ dot(x,y,C.dots); dot(x-1,y+1,C.dots); dot(x+1,y+1,C.dots); }   // tiny flower wallpaper
 rect(0,0,W,2,C.trim); rect(0,FLOOR-6,W,5,C.trim); rect(0,FLOOR-6,W,1,C.trimHi); rect(0,FLOOR-1,W,1,C.line);
 // floorboards
 rect(0,FLOOR,W,H-FLOOR,C.floor);
 for(let y=FLOOR+7,r=0;y<H+8;y+=8,r++){
  const shift = (r%3)*17; for(let x=12+shift-46,k=r;x<W;x+=46,k++){ if(k%2) rect(x,y-7,46,7,C.floor2); rect(x,y-7,1,7,C.gap); }
  rect(0,y,W,1,C.gap);
 }
}
function drawWindow(){
 const time = timeOfDay(), day = time === "day";
 frame(12,8,34,29,C.line,C.white); rect(14,10,30,25,{day:C.day,sunset:C.dusk2,night:C.night}[time]);
 if(day){ const cx = 14 + (ticks/14 % 44) - 10; for(const [a,b,w] of [[2,2,6],[0,3,10],[1,4,8],[16,7,4],[14,8,8]]) for(let i=0;i<w;i++){ const x=cx+a+i; if(x>=14&&x<44) dot(x,10+b,C.cloud); } }
 if(time === "sunset"){ rect(14,10,30,8,C.dusk1); for(let x=14;x<44;x+=2) dot(x,18,C.dusk1); rect(14,25,30,6,C.dusk3); round(24,21,10,10,C.sun,C.sun); }
 const fireworks = isOn("newyear") || isOn("july4");
 if(time === "night"){ if(!fireworks) round(33,12,7,7,C.moon,C.moon); if(!fireworks) rect(32,12,5,4,C.night); for(const [x,y] of [[18,13],[24,17],[28,12],[41,23],[20,23],[26,26],[37,25]]) if((ticks>>4)+x & 3) dot(x,y,C.star); }
 if(fireworks) drawFireworks();
 if(isOn("halloween")) drawBats();
 const hill = {day:C.hillDay,sunset:C.hillDusk,night:C.hillNight}[time];
 for(let x=14;x<44;x++){ const h = 4+Math.round(2*Math.sin(x*.35)); rect(x,35-h,1,h,hill); }
 for(let i=0;i<14;i++){                                     // weather
  const t = calm.matches ? 0 : ticks, sx = 14+(i*11)%30;
  if(state.weather === "rain") rect(sx,10+(i*7+t*1.5)%23,1,2,day?C.rainDay:C.rain);
  if(state.weather === "snow") dot(14+(sx+Math.sin(t/9+i)*2)%30,10+(i*5+t*.3)%25,day?C.snowDay:C.rain);
  if(state.weather === "petals" && i<8){ const px=14+(i*9+t*.35)%29, py=10+(i*6+t*.25)%24; dot(px,py,C.petal); dot(px+1,py,C.petal2); }
 }
 rect(28,10,2,25,C.white); rect(14,21,30,2,C.white); rect(28,10,1,25,C.line); rect(14,22,30,1,C.line);  // window bars
 rect(9,5,40,2,C.woodDk); dot(8,5,C.line); dot(49,5,C.line);                                          // curtains
 for(let y=7;y<37;y++){ const w = y<24?8-(y-7>>2):4+(y-24>>2); for(let i=0;i<w;i++){ const c = i===w-1?C.line:i%3===1?C.curtainLine:C.curtain; dot(10+i,y,c); dot(47-i,y,c); } }
 rect(10,24,4,1,C.trim); rect(44,24,4,1,C.trim);
 rect(9,37,40,3,C.line); rect(10,37,38,1,C.woodHi); rect(10,38,38,1,C.wood);
}
function drawDesk(){
 rect(8,52,44,8,C.line); rect(9,52,42,4,C.woodHi); rect(9,56,42,2,C.wood);     // top
 for(const x of [9,46]){ const w = x===9?14:5; frame(x,59,w,14,C.line,C.wood); }
 rect(11,61,10,4,C.woodHi); rect(11,67,10,4,C.woodHi); rect(11,64,10,1,C.woodDk); rect(11,70,10,1,C.woodDk); rect(15,62,2,1,C.line); rect(15,68,2,1,C.line); // drawers
 rect(23,60,23,3,C.woodDk);
 frame(24,40,17,12,C.line,C.plastic); rect(26,42,13,8,C.screen); rect(28,44,6,1,C.code1); rect(28,46,9,1,C.code2); rect(28,48,4,1,C.heart); // computer
 rect(30,52,5,1,C.line); rect(25,54,15,1,C.plastic); rect(25,55,15,1,C.ink);
 frame(12,47,6,6,C.line,C.mug); rect(13,48,1,4,C.mugHi); rect(18,48,2,3,C.line); dot(18,49,C.woodHi);  // mug
 if(!calm.matches){ const s = ticks>>4&1; dot(14+s,45,C.white); dot(15-s,43,C.white); }
 const left = tasksOn(today()).filter(t => !t.done).length;                                          // paper pile = tasks left
 for(let i=0;i<Math.min(left,5)+1;i++) frame(42,51-i,8,3,C.ink,C.paper);
}
function drawBoard(){
 frame(66,10,47,32,C.line,C.wood); frame(68,12,43,28,C.woodDk,C.cork);
 for(let y=15;y<39;y+=3) for(let x=70+(y%2);x<110;x+=5) dot(x,y,C.corkDot);
 // a few papers to start, then one more for each pin you add
 const papers = [[70,20,10,8,C.paper],[84,18,8,10,C.pinkP],[96,20,12,9,C.paper],[72,30,8,8,C.yellowP],[84,31,10,7,C.blueP],[98,31,8,8,C.pinkP]];
 papers.slice(0,Math.max(4,Math.min(6,state.pins.length))).forEach(([x,y,w,h,c],i) => {
  frame(x,y,w,h,C.line,c);
  if(c === C.paper){ rect(x+1,y+1,w-2,h-3,i?C.dusk3:C.day); rect(x+1,y+h-4,w-2,2,i?C.dusk1:C.leafHi); dot(x+w-4,y+2,C.sun); }
  else if(c === C.yellowP) art([".o.o.","ooooo",".ooo.","..o.."],x+2,y+3,{o:C.heart});
  else{ rect(x+2,y+3,w-4,1,C.ink); rect(x+2,y+5,w-5,1,C.ink); }
  dot(x+(w>>1),y,C.pin); dot(x+(w>>1),y-1,C.pin);
 });
 if(state.lights) for(let x=66;x<113;x++){                     // string lights
  const y = 12+Math.round(2.6*Math.sin((x-66)%15.6/15.6*Math.PI)); dot(x,y,C.line);
  if((x-66)%5===3){ const on = calm.matches || ((ticks>>5)+x)%3; drawBulb(x,y+1,(x-66)/5|0,on); }
 }
}
function drawCabinet(){
 rect(67,50,44,4,C.line); rect(68,50,42,2,C.woodHi); rect(68,52,42,1,C.wood);
 frame(68,53,42,20,C.line,C.wood); rect(89,54,1,18,C.woodDk);
 for(const x of [70,91]){ frame(x,55,17,16,C.woodDk,C.wood); rect(x+1,56,15,1,C.woodHi); }
 rect(85,68,2,1,C.line); rect(92,68,2,1,C.line); rect(70,73,3,2,C.line); rect(105,73,3,2,C.line);
 // record player
 frame(70,46,19,5,C.line,C.mug); rect(71,46,17,1,C.mugHi); dot(86,48,C.bulb);
 for(let i=0;i<13;i++){ const h = i===0||i===12?1:i<3||i>9?2:3; rect(72+i,45-(h>>1),1,h,C.vinyl); }
 rect(77,44,3,1,C.bulb); if(playing && !calm.matches){ const p = (ticks>>3)%4; dot([73,78,83,78][p],[44,45,44,43][p],C.ink); }
 rect(86,42,1,4,C.ink); rect(82,42,5,1,C.ink);
 if(playing && !calm.matches) for(let i=0;i<3;i++){ const t = (ticks+i*40)%120, x = 74+i*6+Math.sin(t/12)*2, y = 41-t/6; rect(x+2,y-4,1,4,C.line); rect(x,y-1,2,2,C.line); rect(x+2,y-4,2,1,C.line); }
 // vase and a candle
 frame(100,44,6,7,C.line,C.white); rect(101,47,4,1,C.day);
 const roses = isOn("valentine");
 for(const [x,y,c] of [[99,38,roses?C.heart:C.b7],[103,36,roses?C.b0:C.bulb],[106,39,roses?C.heart:C.b7],[102,40,roses?C.b0:C.white]]){ rect(x,y,2,2,c); dot(x-1,y+1,C.leaf); dot(x+1,y+3,C.leaf); }
 frame(92,47,5,4,C.line,C.white); rect(94,45,1,2,(ticks>>3)%5&&!calm.matches?C.bulb:C.bulbDim);
}
function drawClock(){
 circle(117,7,15,C.line,C.woodHi); circle(119,9,11,C.woodDk,C.white); for(const [x,y] of [[124,10],[124,18],[120,14],[128,14]]) dot(x,y,C.ink);
 const d = new Date(), hand = (turn,long,c) => { for(let i=0;i<=long;i++) dot(124+Math.round(Math.sin(turn*Math.PI*2)*i),14-Math.round(Math.cos(turn*Math.PI*2)*i),c); };
 hand(d.getMinutes()/60,4,C.ink); hand((d.getHours()%12+d.getMinutes()/60)/12,2,C.line);
}
function drawHangingPlant(){
 rect(184,2,1,8,C.string); round(180,9,9,6,C.line,C.white); rect(181,12,7,1,C.mug);
 for(const [x,y,n] of [[179,8,7],[182,14,5],[186,14,8],[189,8,5]]) for(let i=0;i<n;i++){ dot(x+(i%4===1?-1:0),y+i*2,C.leaf); dot(x+(i%2),y+i*2+1,i%2?C.leafHi:C.leaf); dot(x+1-(i%2)*2,y+i*2,C.leafHi); }
 rect(180,7,8,2,C.leaf); rect(181,6,3,1,C.leafHi); rect(185,7,2,1,C.leafHi);
}
// the corner by the bookshelf is yours: guitar, easel or telescope
function drawCorner(){
 if(state.corner === "guitar"){
  rect(183,36,3,24,C.line); rect(184,38,1,22,C.wood); rect(182,33,5,5,C.line); rect(183,34,3,3,C.woodDk); dot(182,34,C.bulb); dot(186,36,C.bulb);
  round(180,57,9,9,C.line,C.woodHi); round(178,63,13,12,C.line,C.woodHi); rect(181,60,7,6,C.woodHi); round(182,61,5,5,C.line,C.back); rect(182,70,5,1,C.line); rect(184,46,1,24,C.paper);
 }
 if(state.corner === "easel"){
  for(let i=0;i<34;i++){ dot(184-i*.16,42+i,C.woodDk); dot(185+i*.16,42+i,C.woodDk); } rect(184,38,2,36,C.wood);
  frame(177,44,14,17,C.line,C.white); rect(178,45,12,7,C.dusk3); rect(178,52,12,4,C.dusk1); rect(178,56,12,4,C.b4); round(182,48,5,5,C.sun,C.sun); rect(176,61,16,2,C.line);
 }
 if(state.corner === "telescope"){
  for(let i=0;i<22;i++){ dot(184-i*.28,54+i,C.line); dot(185+i*.28,54+i,C.line); dot(184,54+i,C.woodDk); }
  for(let i=0;i<14;i++) rect(176+i,58-i,3,5,C.line); for(let i=0;i<13;i++) rect(177+i,58-i,1,3,i>9?C.bulb:C.b5); rect(188,43,3,5,C.line);
 }
}
function drawLamp(){
 const on = state.lamp;
 rect(108,32,1,34,C.line); rect(109,32,1,34,C.pole); round(103,64,11,4,C.line,C.pole);
 for(let j=0;j<11;j++){ const w = 7+j; rect(108-(w>>1),20+j,w+1,1,j===0||j===10?C.line:on?C.shadeOn:C.shadeOff); dot(108-(w>>1),20+j,C.line); dot(108+(w-(w>>1)),20+j,C.line); }
 const l = on?C.shadeOnLine:C.shadeOffLine; rect(105,23,1,7,l); rect(108,21,1,9,l); rect(111,23,1,7,l);
 rect(113,31,1,5,C.line); dot(113,36,C.bulbDim);
}
function drawBooks(){
 frame(118,8,36,60,C.line,C.wood); rect(119,9,34,1,C.woodHi); rect(120,10,32,56,C.line);
 // same height for every book, but each one gets its own spine
 [10,24,38,52].forEach((y,r) => {
  rect(120,y,32,12,C.back); rect(120,y+12,32,2,C.woodHi); rect(120,y+13,32,1,C.line);
  for(let i=0;i<8;i++){
   if(r===1 && i>4 || r===2 && i<3) continue;             // leave room for the plant and the photo
   const x = 120+i*4, n = (i*3+r*5)%8, top = y+2, c = C["b"+n], trim = n===2||n===7?C.b0:C.paper;
   rect(x,top,3,10,c); rect(x+3,top,1,10,C.line); rect(x,top-1,3,1,C.line);
   const look = (i+r*3)%5;
   if(look===0){ rect(x,top+1,3,1,trim); rect(x,top+8,3,1,trim); }
   if(look===1){ rect(x,top+3,3,3,trim); dot(x+1,top+4,c); }
   if(look===2){ dot(x+1,top+2,trim); dot(x+1,top+4,trim); dot(x+1,top+6,trim); rect(x,top+8,3,1,trim); }
   if(look===3){ rect(x,top+1,3,2,trim); }
   if(look===4){ rect(x,top+7,3,1,trim); rect(x+1,top+2,1,3,trim); }
  }
 });
 // plant and a little photo
 frame(142,31,7,5,C.line,C.pot); rect(143,32,5,1,C.potHi); for(const [x,y] of [[144,29],[146,27],[142,28],[147,29],[144,26]]){ rect(x,y,2,2,C.leafHi); dot(x,y+1,C.leaf); }
 frame(121,41,9,9,C.line,C.yellowP); rect(123,43,5,5,C.day); rect(123,46,5,2,C.leafHi); dot(126,44,C.sun);
}
function drawRug(){
 for(let y=0;y<37;y++) for(let x=0;x<82;x++){
  const dx=(x-40.5)/41, dy=(y-18)/18.5, d=dx*dx+dy*dy;
  if(d>1) continue;
  let c = d>.9?C.line:d>.79?C.rugEdge:d>.72?C.rugLine:C.rug;
  if(d<.68){
   const fx = Math.abs(x%14-7), fy = Math.abs((y+3)%10-5);
   if(state.rug === "flowers" && fx+fy<2) c = fx+fy<1?C.rugEdge:C.rugLine;
   if(state.rug === "stripes" && (y>>1)%4===0) c = C.rugLine;
   if(state.rug === "checks" && ((x>>2)+(y>>2))%2) c = C.rugEdge;
   if(state.rug === "hearts" && [".X.X.","XXXXX",".XXX.","..X.."][(y+2)%10]?.[(x+((y+2)/10|0)%2*7)%14] === "X") c = C.rugLine;
  }
  dot(55+x,100+y,c);
 }
}
// a fluffy round pet bed with a name on the front
function oval(cx,cy,rx,ry,c,from=-99){ for(let y=-ry;y<=ry;y++) if(cy+y>=from) for(let x=-rx;x<=rx;x++) if((x*x)/(rx*rx+rx*.6)+(y*y)/(ry*ry+ry*.6)<=1) dot(cx+x,cy+y,c); }
function drawBed(){
 oval(38,129,19,11,C.line); oval(38,129,18,10,C.bedHi);
 for(let i=0;i<16;i++){ const t = i/16*Math.PI*2; dot(38+Math.round(Math.cos(t)*16),128+Math.round(Math.sin(t)*7.5),C.cushionLow); }   // fluff
 oval(38,126,15,6,C.line); oval(38,127,14,5,C.cushion); oval(38,129,12,3,C.cushionLow);
 if(pet.sleeping) drawPet();
 // the front edge goes over the sleeping pet
 for(let y=132;y<=139;y++) for(let x=20;x<=56;x++){ const dx = x-38, dy = y-129; if(dx*dx/334.8+dy*dy/106 <= 1) dot(x,y,y===132 ? C.bedHi : C.bed); }
 const name = (state.petName||"").toUpperCase(), fits = name && [...name].every(ch => LETTERS[ch]) && wordWidth(name) <= 25;
 if(state.pet !== "none" && fits) drawWord(name,38.5,133,C.cushion);
 else for(const [x,y,w,h] of [[36,136,5,2],[35,134,1,1],[37,133,1,2],[39,133,1,2],[41,134,1,1]]) rect(x,y,w,h,C.cushion);      // paw print
}
function drawChair(){                       // three layers, so you can sit in the middle
 round(155,88,28,24,C.line,C.chair); rect(157,89,24,2,C.chairHi); for(const [x,y] of [[163,95],[169,98],[175,95]]) dot(x,y,C.chairDk);
 if(!you.sitting && isOn("valentine")) art([".oo....oo..","ohho..ohho.","ohhhoohhhho".slice(0,11),"ohwhhhhhhho",".ohhhhhhho.","..ohhhhho..","...ohhho...","....oho....",".....o....."],158,97,{o:C.line,h:C.heart,w:C.white});
 else if(!you.sitting){ round(158,97,11,10,C.line,C.bulb); dot(161,101,C.white); dot(164,103,C.white); dot(165,100,C.white); }
 round(157,105,24,8,C.line,C.chairHi);
 if(you.sitting) drawYou();
 frame(157,111,24,9,C.line,C.chair); rect(158,112,22,1,C.chairHi); rect(158,118,22,1,C.chairDk);
 for(const x of [151,179]){ round(x,99,8,21,C.line,C.chair); rect(x+1,100,6,2,C.chairHi); rect(x+5,103,2,16,C.chairDk); }
 rect(153,120,3,2,C.line); rect(182,120,3,2,C.line);
 rect(178,97,10,1,C.line); frame(178,98,10,14,C.line,C.white); for(let y=100;y<111;y+=3) rect(179,y,8,1,C.b4); for(let x=179;x<188;x+=2) dot(x,112,C.white);   // blanket
}
function drawTable(){
 for(const x of [139,146]) rect(x,110,1,10,C.line); rect(142,110,2,11,C.line);
 round(135,105,16,6,C.line,C.woodHi); rect(137,109,12,1,C.wood);
 if(you.holding !== "mug") drawMug(137,100);
 rect(144,105,6,2,C.b7); rect(144,107,6,1,C.line);
}
function drawBookStack(){ [[C.b4,166,138,18],[C.b2,168,134,15],[C.b0,167,130,16]].forEach(([c,x,y,w]) => { frame(x,y,w,5,C.line,c); rect(x+w-4,y+1,3,3,C.paper); }); }
function drawToy(x = toy.x, y = toy.y-toy.z){
 if(state.pet === "none") return;
 x = Math.round(x)-4; y = Math.round(y)-8;
 if(toy.fly || !toy.by) rect(x+2,Math.round(toy.y)+1,5,1,C.shadow);
 const spin = toy.fly ? (ticks>>2)%2 : 0;
 if(state.pet === "cat"){ circle(x,y,9,C.line,C.b7); for(let i=0;i<4;i++){ dot(x+(spin?6-i:3+i),y+3+i,C.white); dot(x+5+i%2,y+2+i,C.pinkP); } if(!toy.by){ rect(x+8,y+8,6,1,C.b7); rect(x+14,y+7,2,1,C.b7); } }
 else{ circle(x,y,9,C.line,C.b0); if(spin) rect(x+4,y+1,1,7,C.white); else rect(x+1,y+4,7,1,C.white); dot(x+2,y+2,C.b7); }
}
function drawMug(x,y){
 frame(x,y,6,6,C.line,C.mug); rect(x+1,y+1,4,1,state.drink === "coffee" ? C.woodDk : state.drink === "cocoa" ? C.pinkP : C.tea); dot(x+6,y+2,C.line); dot(x+6,y+3,C.line);
 if(!calm.matches){ const s = ticks>>4&1; dot(x+2+s,y-2,C.white); dot(x+3-s,y-4,C.white); }
}
function drawPlant(){
 round(5,122,15,14,C.line,C.pot); rect(6,124,2,10,C.potHi); rect(4,121,17,4,C.line); rect(5,122,15,2,C.potHi);
 // each leaf is a curve that gets fat in the middle
 for(const [dx,dy,fat] of [[-9,-9,2.4],[9,-10,2.4],[-6,-18,2.6],[7,-19,2.6],[0,-23,2.8]])
  for(const layer of [0,1]) for(let t=0;t<=1;t+=.04){
   const w = fat*Math.sin(t*Math.PI)+(layer?0:1), x = 12+dx*t, y = 121+dy*t-4*Math.sin(t*Math.PI);
   for(let j=-w;j<=w;j++) for(let i=-w;i<=w;i++) if(i*i+j*j<=w*w) dot(Math.round(x+i),Math.round(y+j),layer?(Math.abs(i)<.6&&t>.25&&t<.85?C.leafHi:C.leaf):C.line);
  }
}
const personColors = () => ({o:C.line,e:C.line,f:C.woodDk,s:C.skin,b:C.blush,m:C.mouth,h:C.hair,H:C.hairHi,t:C.topC,p:C.bottomC});
function drawYou(){
 const f = you.moving ? (ticks>>3)%4 : 0, sipping = you.holding === "mug" && ticks%130 < 60;
 const pose = {hold:!!you.holding,up:sipping?4:0,blink:sipping || !calm.matches && ticks%260 < 9};
 const dir = you.sitting ? "front" : you.dir, x = you.sitting ? 159 : Math.round(you.x)-10, y = you.sitting ? 91 : Math.round(you.y)-22-(you.moving&&f%2?1:0);
 if(!you.sitting) rect(x+5,Math.round(you.y)-1,10,2,C.shadow);
 if(you.holding && dir === "back") carry();
 art(personArt(state.look,dir,f,pose),x,y,personColors(),dir==="left");
 if(isOn("birthday")) drawHat(x+(dir==="right"?9:10),y+2);
 if(you.holding && dir !== "back") carry();
 function carry(){
  const cx = x+10+(dir==="right"?7:dir==="left"?-7:0), cy = y+16-pose.up;
  if(you.holding === "mug") drawMug(cx-3,cy-4); else drawToy(cx,cy+4);
 }
}
function drawPet(){
 if(state.pet === "none") return;
 const kind = PETS[state.pet], x = Math.round(pet.x)-8, y = Math.round(pet.y)-10;
 const colors = {o:C.line,e:C.line,n:C.nose,c:C.fur,C:C.fur2,d:C.fur2};
 let rows = kind.stand;                      // 16 wide
 if(pet.sleeping) rows = PETS[state.pet+"Nap"];
 else if(pet.moving && (ticks>>3)%2) rows = [...rows.slice(0,8),...kind.legs];
 art(rows.map(r => r.padEnd(16,".")),x,pet.sleeping?y+11-rows.length:y,colors,!pet.sleeping && pet.dir==="left");
 if(pet.sleeping && !calm.matches){                   // a small z, then a bigger one, floating up
  const z = (ticks>>5)%4;
  if(z > 0) art(["oooo","..o.",".o..","oooo"],x+16,y-9,{o:C.line});
  if(z > 1) art(["ooooo","...o.","..o..",".o...","ooooo"],x+21,y-16-(z>2?1:0),{o:C.line});
 }
 if(pet.happy > ticks) art([".o.o.","ooooo","ooooo",".ooo.","..o.."],x+5,y-8-((ticks>>3)%2),{o:C.heart});
}
const DOTS = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// a little bouncing arrow for things that don't have a wooden sign
function drawArrow(){
 const name = you.holding || you.path || panelOpen() ? null : hover;      // only when you point at it, so it never covers her face
 if(!name || !SPOTS[name].arrow || name === "toy" && state.pet === "none") return;
 const [x,y] = SPOTS[name].arrow, b = calm.matches?0:(ticks>>4)%2;
 for(let j=0;j<4;j++){ rect(x-4+j,y+b+j,9-j*2,1,C.line); if(j<3) rect(x-3+j,y+b+j,7-j*2,1,j?C.bulb:C.line); }
}
// Turn color numbers into real pixels. Nights are blue and dim, except where the lamp reaches.
function show(){
 const time = timeOfDay(), out = picture.data;
 for(let y=0;y<H;y++) for(let x=0;x<W;x++){
  const i = y*W+x, n = grid[i], [,shade,glows] = COLORS[names[n]], far = Math.hypot(x-LAMP[0],(y-LAMP[1])*.95), check = (x+y)%2===0;
  const lit = state.lamp && (whole[i] ? whole[i]===1 : far<54 || far<64&&check);
  const near = state.lamp && y<54 && check && Math.hypot(x-LAMP[0],y-31)<19;
  let r, g, b;
  if(theme.retro){
   let k = shade; if(time==="night" && !lit && !glows && k) k--; else if(time!=="night" && near && k===2) k = 3;
   [r,g,b] = ui[k];
  }else{
   [r,g,b] = paint[n];
   if(!glows){
    if(time==="night"){                         // the lamp makes a hard circle with a brighter middle
     if(lit){ const k = far<30 ? 1.06 : 1; r*=1.04*k; g*=.93*k; b*=.78; }else{ r*=.48; g*=.46; b*=.72; }
    }
    else{ if(time==="sunset"){ r*=1.03; g*=.92; b*=.86; } if(near){ r+=26; g+=20; b+=4; } }
   }
  }
  out[i*4] = r; out[i*4+1] = g; out[i*4+2] = b; out[i*4+3] = 255;
 }
 ctx.putImageData(picture,0,0);
}
function nearest(){
 let best = null, far = 17;
 for(const name in SPOTS){ if(name === "toy" && (state.pet === "none" || toy.by) || SPOTS[name].when && !isOn(SPOTS[name].when)) continue; const [x,y] = SPOTS[name].stand, d = Math.hypot(you.x-x,(you.y-y)*.8); if(d<far){ far = d; best = name; } }
 return best;
}
function drawRoom(){
 whole.fill(0); checkHolidays();
 drawWalls(); if(isOn("halloween")) drawWeb();
 at(4,4,drawWindow); drawBoard(); drawClock(); drawHangingPlant(); drawCorner();
 at(20,4,drawBooks); drawCabinet(); at(16,4,drawLamp); drawRug(); at(4,4,drawDesk);
 for(const n in SPOTS) if(SPOTS[n].sign) drawSign(n);
 if(isOn("valentine") || isOn("birthday")) drawBalloons();
 if(isOn("valentine")) drawBear();
 if(isOn("halloween")){ drawPumpkin(27,94,4,false); drawPumpkin(12,93,7,true); }
 // things lower on the screen are closer, so draw them last
 const items = [[137,drawBed],[143,isOn("christmas") ? drawTree : () => at(-1,7,drawPlant)],[121,drawChair],[120,drawTable],[142,drawBookStack]];
 if(isOn("halloween")) items.push([142.5,() => drawPumpkin(175,131,5,true)]);
 if(isOn("birthday")) items.push([145,() => at(-41,0,drawCake)]);
 if(!pet.sleeping) items.push([pet.y,drawPet]);
 if(!toy.by) items.push([toy.y+(toy.fly?8:0),() => drawToy()]); else if(toy.by === "pet") items.push([pet.y+.5,() => drawToy(pet.x+(pet.dir==="left"?-8:8),pet.y-1)]);
 if(!you.sitting) items.push([you.y,drawYou]);
 items.sort((a,b) => a[0]-b[0]).forEach(i => i[1]());
 if(isOn("birthday")) drawConfetti();
 drawArrow(); show();
}

// ---- wooden signs, with letters that are 5 pixels tall ----
const LETTERS = {A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",H:"101101111101101",I:"11111",K:"101101110101101",L:"100100100100111",M:"1000111011101011000110001",N:"10011101101110011001",O:"010101101101010",P:"110101110100100",R:"110101110101101",S:"011100010001110",U:"101101101101111",V:"101101101101010",W:"1000110001101011101110001",
 G:"011100101101011",J:"001001001101010",Q:"0110100110011010 0101".replace(" ",""),T:"111010010010010",X:"101101010101101",Y:"101101010010010",Z:"111001010100111"};
const wordWidth = t => [...t].reduce((w,ch) => w+(ch===" "?2:LETTERS[ch].length/5)+1,-1);
function drawSign(name){
 const [text,mid,top,wood] = SPOTS[name].sign, on = name === (hover || (you.path || panelOpen() ? null : nearest()));
 if(state.labels === "near" && !on && !wood) return;
 const w = Math.max(wood||0,wordWidth(text)+6), x = Math.round(mid-w/2), y = top-(on && !wood && !calm.matches ? (ticks>>4)%2 : 0);
 const mark = Math.hypot(mid-LAMP[0],(top+4-LAMP[1])*.95) < 58 ? 1 : 2;      // keep the words easy to read at the edge of the light
 for(let j=0;j<9;j++) for(let i=0;i<w;i++) whole[(y+j)*W+x+i] = mark;
 if(!wood && name !== "music"){ rect(x+3,y-2,1,2,C.string); rect(x+w-4,y-2,1,2,C.string); }
 round(x,y,w,9,C.line,on?C.bulb:C.sign); rect(x+1,y+1,w-2,1,on?C.white:C.signHi);
 if(wood){ dot(x+2,y+4,on?C.line:C.signHi); dot(x+w-3,y+4,on?C.line:C.signHi); }
 if(state.labels === "near" && !on) return;
 drawWord(text,mid,y+2,on?C.line:C.signText);
}
function drawWord(text,mid,top,color){
 let px = Math.round(mid-wordWidth(text)/2);
 for(const ch of text){
  if(ch === " "){ px += 3; continue; }
  const bits = LETTERS[ch], n = bits.length/5;
  for(let i=0;i<bits.length;i++) if(bits[i]==="1") dot(px+i%n,top+(i/n|0),color);
  px += n+1;
 }
}

// ---- moving around ----
const LEFT = 10, RIGHT = W-10, TOP = 80, BOTTOM = 144;
function blocked(x,y,who){
 if(x<LEFT || x>RIGHT || y<TOP || y>BOTTOM) return true;
 for(const n in SOLID){ if(who === pet && n === "bed") continue; const [a,b,w,h,when] = SOLID[n]; if(when && !isOn(when)) continue; if(x>a-6 && x<a+w+6 && y>=b && y<b+h) return true; }
 return false;
}
// closest open spot to a point, in case you click on furniture
function openSpot(x,y,who){
 x = Math.max(LEFT,Math.min(RIGHT,x)); y = Math.max(TOP,Math.min(BOTTOM,y));
 for(let r=0;r<60;r+=2) for(let a=0;a<16;a++){ const nx = x+Math.cos(a*Math.PI/8)*r, ny = y+Math.sin(a*Math.PI/8)*r; if(!blocked(nx,ny,who)) return [nx,ny]; }
 return [x,y];
}
function clearLine(a,b,who){ const n = Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2); for(let i=1;i<=n;i++) if(blocked(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,who)) return false; return true; }
// breadth-first search on a 4 pixel grid, then cut the corners that aren't needed
function findPath(who,x,y){
 const end = openSpot(x,y,who), start = blocked(who.x,who.y,who) ? openSpot(who.x,who.y,who) : [who.x,who.y];
 if(clearLine(start,end,who)) return [end];
 const S = 4, key = (cx,cy) => cy*100+cx, sx = Math.round(start[0]/S), sy = Math.round(start[1]/S), ex = Math.round(end[0]/S), ey = Math.round(end[1]/S);
 const from = new Map([[key(sx,sy),null]]), line = [[sx,sy]];
 for(let i=0;i<line.length;i++){
  const [cx,cy] = line[i]; if(cx===ex && cy===ey) break;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = cx+dx, ny = cy+dy, k = key(nx,ny); if(from.has(k) || blocked(nx*S,ny*S,who) && !(nx===ex&&ny===ey)) continue; from.set(k,[cx,cy]); line.push([nx,ny]); }
 }
 if(!from.has(key(ex,ey))) return [end];
 const path = [end]; for(let c = from.get(key(ex,ey)); c; c = from.get(key(c[0],c[1]))) path.unshift([c[0]*S,c[1]*S]);
 const short = []; let here = start;
 while(path.length){ let i = path.length-1; while(i>0 && !clearLine(here,path[i],who)) i--; here = path[i]; short.push(here); path.splice(0,i+1); }
 return short;
}
function step(who,x,y,speed){
 const dx = x-who.x, dy = y-who.y, d = Math.hypot(dx,dy);
 if(d <= speed){ who.x = x; who.y = y; return true; }
 who.x += dx/d*speed; who.y += dy/d*speed;
 if(who === pet){ if(Math.abs(dx) > .5) who.dir = dx>0 ? "right" : "left"; }
 else who.dir = Math.abs(dx) > Math.abs(dy) ? (dx>0?"right":"left") : (dy>0?"front":"back");
 return false;
}
function standUp(){ if(you.sitting){ you.sitting = false; [you.x,you.y] = SPOTS.chair.stand; } if(you.holding === "mug") you.holding = null; }
function walkTo(x,y,after){
 standUp(); you.path = findPath(you,x,y); you.after = after || null;
}
function follow(who,speed){                    // walk along the path, true when you get there
 if(step(who,who.path[0][0],who.path[0][1],speed)) who.path.shift();
 if(who.path.length) return false;
 who.path = null; return true;
}
function moveYou(){
 let dx = 0, dy = 0;
 if(!panelOpen()){ if(keys.has("left")) dx--; if(keys.has("right")) dx++; if(keys.has("up")) dy--; if(keys.has("down")) dy++; }
 if(dx || dy){
  standUp(); you.path = null; you.after = null; you.moving = true;
  you.dir = dx ? (dx>0?"right":"left") : (dy>0?"front":"back");
  const s = dx && dy ? .85 : 1.2;
  if(blocked(you.x,you.y,you)) [you.x,you.y] = openSpot(you.x,you.y,you);       // a decoration just appeared on top of you
  if(!blocked(you.x+dx*s,you.y,you)) you.x += dx*s; if(!blocked(you.x,you.y+dy*s,you)) you.y += dy*s;
 }else if(you.path){
  you.moving = true;
  if(follow(you,1.25)){ you.moving = false; const f = you.after; you.after = null; if(f) f(); else you.dir = "front"; }
 }else you.moving = false;
 if(you.holding === "mug" && ticks > you.sipUntil){ you.holding = null; say(state.drink === "coffee" ? "Mmm. Okay, I'm awake." : state.drink === "cocoa" ? "Mmm. Extra marshmallows." : "Mmm. So warm."); }
}
function movePet(){
 if(state.pet === "none") return;
 if(pet.path){
  pet.moving = true;
  if(follow(pet,pet.fast?1.5:.55)){ pet.moving = false; pet.fast = false; pet.wait = ticks+260+Math.random()*300; const f = pet.after; pet.after = null; if(f) f(); }
 }else if(ticks > pet.wait && !toy.fly){
  if(Math.random() < .35) sendPet(38,130,() => { pet.x = 38; pet.y = 132; pet.sleeping = true; pet.wait = ticks+1300; });
  else sendPet(30+Math.random()*130,88+Math.random()*52);
 }
}
function sendPet(x,y,after,fast){
 if(pet.sleeping){ pet.sleeping = false; }
 pet.path = findPath(pet,x,y); pet.after = after || null; pet.fast = !!fast;
}

// ---- playing with the yarn or the ball ----
function pickUpToy(){
 toy.by = "you"; you.holding = "toy"; you.dir = "front"; pet.sleeping = false; pet.path = null; pet.moving = false; pet.wait = ticks+99999; pet.dir = you.x > pet.x ? "right" : "left";
 say("Click where you want to throw it!",null,true);
}
function throwToy(x,y){
 const [tx,ty] = openSpot(x,Math.max(TOP,y),you); you.holding = null; toy.by = null;
 you.dir = Math.abs(tx-you.x) > 12 ? (tx>you.x?"right":"left") : ty>you.y ? "front" : "back";
 toy.fly = {x:you.x,y:you.y,tx,ty,t:0,time:34,high:22,next:chase}; toy.hops = 0;
 setTimeout(() => { if(!toy.by) sendPet(tx,ty,null,true); },120);                       // the pet starts running right away
}
function moveToy(){
 const f = toy.fly; if(!f) return;
 const k = Math.min(1,++f.t/f.time); toy.x = f.x+(f.tx-f.x)*k; toy.y = f.y+(f.ty-f.y)*k; toy.z = Math.sin(k*Math.PI)*f.high+(f.from||0)*(1-k);
 if(k === 1){ toy.fly = null; toy.z = 0; f.next?.(); }
}
function bump(x,y,next){ const [tx,ty] = openSpot(x,y,you); toy.fly = {x:toy.x,y:toy.y,tx,ty,t:0,time:22,high:7,next}; }
function chase(){
 const name = state.petName || "Your pet";
 sendPet(toy.x+(pet.x<toy.x?-7:7),toy.y,() => {
  if(state.pet === "dog"){                      // dogs bring it back
   toy.by = "pet"; const side = pet.x > you.x ? 16 : -16;
   return sendPet(you.x+side,you.y,() => { toy.by = null; [toy.x,toy.y] = openSpot(pet.x-Math.sign(side)*9,Math.min(BOTTOM,pet.y+2),you); pet.dir = side>0?"left":"right"; pet.happy = ticks+170; pet.wait = ticks+300; say(name+" brought it back!",null,true); },true);
  }
  if(toy.hops++ < 3) return bump(toy.x+(Math.random()<.5?-1:1)*(14+Math.random()*16),toy.y+(Math.random()-.5)*20,chase);   // cats bat it around
  pet.happy = ticks+170; pet.wait = ticks+300; say(name+" caught the yarn!",null,true);
 },true);
}
// 60 steps a second on every screen, even when a phone is saving battery and draws slower
let last = 0, owed = 0, drawn = 0;
function loop(now){
 owed = Math.min(owed+now-last,100); last = now;
 while(owed > 15){
  owed -= 1000/60; ticks++; moveYou(); movePet(); moveToy();
  SPOTS.toy.hit = toy.by||toy.fly ? [-9,-9,0,0] : [toy.x-7,toy.y-11,15,14]; SPOTS.toy.arrow = [toy.x,toy.y-18]; SPOTS.toy.stand = [toy.x+(toy.x>you.x?-9:9),toy.y];
 }
 if(ticks-drawn >= 2){ drawn = ticks; drawRoom(); }
 requestAnimationFrame(loop);
}

// ---- mouse, touch and keyboard ----
function toRoom(e){ const r = canvas.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]; }
const ORDER_OF_CLICKS = ["toy","cake","mug","window","desk","board","music","lamp","books","chair"];
function spotAt(x,y){ for(const n of ORDER_OF_CLICKS){ const [a,b,w,h] = SPOTS[n].hit; if(n==="toy" && state.pet==="none" || SPOTS[n].when && !isOn(SPOTS[n].when)) continue; if(x>=a&&x<a+w&&y>=b&&y<b+h) return n; } return null; }
const onPet = (x,y) => state.pet !== "none" && Math.abs(x-pet.x)<9 && y>pet.y-12 && y<pet.y+3;
canvas.addEventListener("pointermove", e => { const [x,y] = toRoom(e); hover = you.holding==="toy" ? null : spotAt(x,y); canvas.style.cursor = you.holding==="toy" ? "crosshair" : hover || onPet(x,y) ? "pointer" : "default"; });
canvas.addEventListener("pointerleave", () => hover = null);
canvas.addEventListener("click", e => {
 const [x,y] = toRoom(e), name = spotAt(x,y); canvas.focus({preventScroll:true}); hover = null;
 if(you.holding === "toy") return throwToy(x,y);
 if(onPet(x,y) && name !== "toy") return walkTo(pet.x+(pet.x>96?-15:15), pet.y, petThePet);
 if(name) return visit(name);
 if(y > 74) walkTo(x,y);
});
// arrow keys or W A S D. they work everywhere except while you type
const MOVES = {arrowleft:"left",arrowright:"right",arrowup:"up",arrowdown:"down",a:"left",d:"right",w:"up",s:"down"};
addEventListener("keydown", e => {
 const key = e.key.toLowerCase();
 if(key === "escape"){ if(you.holding === "toy") throwToy(you.x+10,you.y); return closePanel(); }
 if(panelOpen() || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input,textarea,select")) return;
 if(MOVES[key]){ keys.add(MOVES[key]); e.preventDefault(); if(document.activeElement !== canvas) canvas.focus({preventScroll:true}); }
 else if((key === "enter" || key === "z" || key === " ") && !e.repeat && !e.target.closest?.("button")){
  e.preventDefault();
  if(you.holding === "toy") return throwToy(you.x+({left:-55,right:55}[you.dir]||0),you.y+({front:30,back:-40}[you.dir]||0));
  const n = you.sitting ? "mug" : nearest(); if(n) visit(n);
 }
});
addEventListener("keyup", e => keys.delete(MOVES[e.key.toLowerCase()]));
addEventListener("blur", () => keys.clear());

// keep every pixel the same size, whatever the window size
function fit(){
 const dpr = devicePixelRatio||1, small = innerWidth<=640;
 const wide = innerWidth-(small?0:32), tall = innerHeight-document.querySelector("header").offsetHeight-document.querySelector("footer").offsetHeight-(small?60:56);
 const px = Math.max(1, Math.floor(Math.min(wide/W, Math.max(tall,small?290:360)/H)*dpr)/dpr);
 canvas.style.width = W*px+"px"; canvas.style.height = H*px+"px";
 document.getElementById("stage").style.setProperty("--px", px+"px");
}
addEventListener("resize", fit);

// ---- the record player makes its own music, one soft note at a time ----
let playing = false, sound = null, beat = 0, nextNote = 0;
const CHORDS = [[48,64,67,71,76],[45,60,64,67,72],[41,57,60,64,69],[43,59,62,64,71]], ORDER = [1,2,3,4,3,2,4,3];
function note(n,when,long,loud,shape){
 const o = sound.createOscillator(), v = sound.createGain(), soft = sound.createBiquadFilter();
 o.type = shape; o.frequency.value = 440*2**((n-69)/12); soft.type = "lowpass"; soft.frequency.value = 1500;
 v.gain.setValueAtTime(0,when); v.gain.linearRampToValueAtTime(loud,when+.03); v.gain.exponentialRampToValueAtTime(.0005,when+long);
 o.connect(soft); soft.connect(v); v.connect(sound.destination); o.start(when); o.stop(when+long+.05);
}
function toggleMusic(){
 playing = !playing;
 try{ sound ??= new (window.AudioContext||window.webkitAudioContext)(); }catch{ playing = false; return false; }
 if(!playing){ clearTimeout(nextNote); return true; }
 sound.resume(); let when = sound.currentTime+.1;
 (function play(){
  while(when < sound.currentTime+.5){
   const chord = CHORDS[(beat>>3)%4], i = beat%8;
   if(i===0){ note(chord[0],when,2.6,.09,"triangle"); note(chord[0]+12,when,2.2,.03,"sine"); }
   if(i!==5 || (beat>>5)%2) note(chord[ORDER[i]],when,1.1,.045,"triangle");
   beat++; when += i%2 ? .30 : .36;             // a little swing
  }
  nextNote = setTimeout(play,120);
 })();
 return true;
}
