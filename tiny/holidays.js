// Holiday decorations. They go up by themselves on the right dates.
const HOLIDAYS = [["auto","By the calendar"],["christmas","Christmas"],["newyear","New Year's"],["valentine","Valentine's"],["july4","4th of July"],["halloween","Halloween"],["birthday","Birthday"],["none","None"]];
let festive = [];                                  // what is happening right now
const isOn = name => festive.includes(name);

function checkHolidays(){
 if(state.season !== "auto") return festive = state.season === "none" ? [] : [state.season];
 const d = new Date(), m = d.getMonth()+1, n = d.getDate(), list = [];
 if(m === 12 || m === 1 && n === 1) list.push("christmas");
 if(m === 12 && n === 31 || m === 1 && n === 1) list.push("newyear");
 if(m === 2) list.push("valentine");
 if(m === 7 && n === 4) list.push("july4");
 if(m === 10) list.push("halloween");
 const leap = new Date(d.getFullYear(),1,29).getMonth() === 1;      // Feb 29 birthdays get Feb 28 in other years
 const day = state.birthMonth === 2 && state.birthDay === 29 && !leap ? 28 : state.birthDay;
 if(m === state.birthMonth && n === day) list.push("birthday");
 return festive = list;
}
function greeting(){
 checkHolidays();
 const who = state.name ? ", "+state.name : "", d = new Date(), m = d.getMonth()+1, n = d.getDate();
 if(isOn("birthday")) return "Happy birthday"+who+"! There's cake!";
 if(isOn("newyear")) return "Happy New Year"+who+"! Look out the window!";
 if(isOn("july4")) return "Happy 4th of July"+who+"! Look out the window!";
 if(isOn("christmas") && m === 12 && (n === 24 || n === 25)) return "Merry Christmas"+who+"!";
 if(isOn("halloween") && n === 31) return "Happy Halloween"+who+"!";
 if(isOn("valentine") && n === 14) return "Happy Valentine's Day"+who+"!";
 return "";
}

// ---- string lights change with the season ----
function drawBulb(x,y,i,lit){
 if(isOn("valentine")) return art(["o.o","ooo",".o."],x-1,y,{o:lit?C.lightPink:C.lightRed});
 const colors = isOn("christmas") ? [C.lightRed,C.bulb,C.lightGreen,C.lightBlue] : isOn("halloween") ? [C.lightOrange,C.lightPurple] : isOn("july4") ? [C.lightRed,C.moon,C.lightBlue] : null;
 rect(x,y,2,2,colors ? (lit ? colors[i%colors.length] : C.bulbDim) : lit ? C.bulb : C.bulbDim);
}

// ---- Christmas: the tree takes the plant's corner ----
function drawTree(){
 rect(9,137,6,6,C.line); rect(10,137,4,5,C.woodDk);
 for(const [top,tall,wide] of [[121,17,12],[111,15,10],[103,13,8],[96,11,6]])
  for(let j=0;j<=tall;j++){
   const half = Math.round(1+(wide-1)*j/tall);
   for(let i=-half;i<=half;i++) dot(12+i,top+j,Math.abs(i)===half || j===tall ? C.line : j>tall-3 ? C.pineDk : i<-half*.35 ? C.pineHi : C.pine);
  }
 // gold garland and ornaments
 for(const [y,half] of [[106,3],[115,5],[124,5],[133,8]]) for(let i=-half;i<=half;i++) dot(12+i,y+Math.round(i*.25+1),C.bulbDim);
 [[10,110,"lightRed"],[14,112,"lightBlue"],[8,119,"bulb"],[14,120,"lightPink"],[18,122,"lightRed"],[6,129,"lightBlue"],[12,128,"lightRed"],[17,131,"bulb"],[4,135,"lightPink"],[13,135,"lightBlue"],[20,136,"lightRed"]].forEach(([x,y,c],i) => {
  rect(x,y,2,2,C[c]); dot(x,y,C.white); if(!calm.matches && ((ticks>>4)+i)%5 === 0) dot(x+1,y-1,C.bulb);
 });
 art(["...o...","..oso..","ooosooo",".ossso.","..oso..",".oo.oo."],9,91,{o:C.line,s:C.bulb});
 // presents
 for(const [x,y,w,h,c,r] of [[0,138,10,9,"b0","bulb"],[14,140,11,7,"b4","white"]]){ frame(x,y,w,h,C.line,C[c]); rect(x+(w>>1)-1,y+1,2,h-2,C[r]); rect(x+1,y+2,w-2,1,C[r]); rect(x+(w>>1)-3,y-2,2,2,C[r]); rect(x+(w>>1)+1,y-2,2,2,C[r]); }
}

// ---- Halloween ----
function drawPumpkin(cx,base,r,face){
 for(let y=-r+1;y<=r-1;y++) for(let x=-r-1;x<=r+1;x++){
  const d = x*x/((r+1)*(r+1)+1)+y*y/((r-1)*(r-1)+1); if(d>1) continue;
  dot(cx+x,base-r+y,d>.8 ? C.line : Math.abs(x)===(face?r-1:Math.round(r*.45)) ? C.pumpDk : x<-r*.5 ? C.pumpHi : C.pump);
 }
 rect(cx-1,base-r*2-1,3,3,C.line); dot(cx,base-r*2,C.leaf); dot(cx,base-r*2+1,C.leaf);
 if(!face) return;
 const glow = !calm.matches && (ticks>>3)%6 === 0 ? C.bulbDim : C.bulb;                      // flickering candle inside
 for(const s of [-1,1]){ dot(cx+s*3,base-r-2,glow); rect(cx+s*3-1,base-r-1,3,1,glow); }
 rect(cx-4,base-r+2,9,1,glow); rect(cx-3,base-r+3,7,1,glow); dot(cx-2,base-r+2,C.pumpDk); dot(cx+2,base-r+2,C.pumpDk); dot(cx,base-r+3,C.pumpDk);
}
function drawWeb(){
 for(let i=0;i<13;i++){ dot(i,2+i*.9,C.white); dot(i*.35,2+i,C.white); dot(i,2+i*.35,C.white); }
 for(const r of [5,9]) for(let a=0;a<=8;a++) dot(Math.cos(a*Math.PI/16)*r,2+Math.sin(a*Math.PI/16)*r,C.white);
}
function drawBats(){                                // they fly past outside the window
 const t = calm.matches ? 60 : ticks, flap = (t>>3)%2;
 for(const [k,y] of [[0,15],[70,20],[120,12]]){ const x = 8+(t*.22+k*.5)%44; art(flap ? ["o...o","ooooo","..o.."] : ["..o..","ooooo","o...o"],x,y+Math.sin(t/14+k)*2,{o:timeOfDay()==="night"?C.lightPurple:C.line}); }
}

// ---- Valentine's Day ----
const BEAR = [".ooo.....ooo.","obBbooooobBbo","obbbbbbbbbbbo",".obbebbbebbo.",".obbbBoBbbbo.",".obbbBBBbbbo.","..oobbbbboo..",".obbHHbHHbbo.","obbHHHHHHHbbo","obbbHHHHHbbbo",".oobbHHHbboo.",".obbbbHbbbbo.","obBBobbboBBbo",".ooo.ooo.ooo."];
const drawBear = () => art(BEAR,6,79,{o:C.line,e:C.line,b:C.b1,B:C.paper,H:C.heart});
function drawBalloons(){
 const hearts = !isOn("birthday"), colors = hearts ? [C.heart,C.b7,C.b0] : [C.b4,C.b2,C.b7];
 [[62,29],[58,40],[63,50]].forEach(([x,y],i) => {
  y += calm.matches ? 0 : Math.round(Math.sin(ticks/40+i*2));
  for(let k=y+9;k<80;k++) dot(x+(61-x)*(k-y-9)/(71-y),k,C.string);
  if(hearts) art([".oo...oo.","ohho.ohho","ohwhohhho","ohhhhhhho",".ohhhhho.","..ohhho..","...oho...","....o...."],x-4,y,{o:C.line,h:colors[i],w:C.white});
  else{ circle(x-4,y,9,C.line,colors[i]); rect(x-2,y+2,2,2,C.white); dot(x,y+9,C.line); }
 });
 frame(59,79,6,5,C.line,C.b2); rect(61,80,2,3,C.white);
}

// ---- birthday ----
const cake = {out:0,confetti:0};
function drawCake(){
 // little party table
 rect(141,141,2,5,C.line); rect(156,141,2,5,C.line);
 frame(138,131,23,11,C.line,C.white); for(let x=139;x<160;x+=4){ rect(x,132,2,9,C.pinkP); } rect(138,141,23,1,C.line);
 for(let x=139;x<160;x+=3) dot(x,142,C.line);
 // two layers with frosting drips
 frame(141,123,17,9,C.line,C.paper); rect(142,124,15,3,C.b7); for(const x of [143,147,152,155]) rect(x,127,1,1+x%2,C.b7); for(let x=143;x<157;x+=3) dot(x,130,C.b4);
 frame(144,116,11,8,C.line,C.paper); rect(145,117,9,3,C.b7); for(const x of [146,150,152]) rect(x,120,1,1,C.b7); for(let x=146;x<154;x+=3) dot(x,122,C.b2);
 [[146,C.b4],[149,C.b2],[152,C.b5]].forEach(([x,c],i) => {
  rect(x,112,1,4,c);
  if(cake.out > ticks){ if(!calm.matches && cake.out-ticks > 500) dot(x+((ticks>>4)+i)%2,109-((ticks>>4)%3),C.ink); }        // smoke
  else{ dot(x,110+(calm.matches?0:((ticks>>3)+i)%2),C.bulb); dot(x,111,C.bulbDim); }
 });
}
function blowCandles(){
 cake.out = ticks+900; cake.confetti = ticks+300; pets.forEach(p => p.happy = ticks+170);
 say("Happy birthday"+(state.name?", "+state.name:"")+"! I made a wish.",null,true);
}
function drawConfetti(){
 const t = 300-(cake.confetti-ticks); if(t<0 || t>300 || calm.matches) return;
 for(let i=0;i<70;i++){ const y = -20-(i*37)%70+t*(.8+(i%5)*.14); if(y>0 && y<H) rect((i*53)%W+Math.sin(t/14+i)*4,y,1+(i+(t>>3))%2,1+i%2,[C.b7,C.b2,C.b4,C.b6,C.b0][i%5]); }
}
function drawHat(x,y){                              // x = middle of the head, y = top of the head
 for(let j=0;j<8;j++){ const half = Math.round(j*.55); for(let i=-half-1;i<=half+1;i++) dot(x+i,y-7+j,Math.abs(i)===half+1 || j===7 ? C.line : (i+j+20)%4<2 ? C.b4 : C.bulb); }
 rect(x-1,y-10,3,3,C.b7); dot(x,y-11,C.b7); dot(x-1,y-10,C.white);
}

// ---- fireworks outside the window (New Year's and the 4th of July) ----
function drawFireworks(){
 const colors = isOn("july4") ? [C.lightRed,C.star,C.lightBlue] : [C.lightPink,C.bulb,C.lightGreen,C.lightPurple];
 const put = (x,y,c) => { x = Math.round(x); y = Math.round(y); if(x>=14 && x<44 && y>=10 && y<33) dot(x,y,c); };
 for(let k=0;k<4;k++){
  const clock = (calm.matches ? 40 : ticks)+k*27, turn = Math.floor(clock/108), t = clock%108, c = colors[(turn+k)%colors.length], c2 = colors[(turn+k+1)%colors.length];
  const x = [21,37,23,35][(turn+k)%4]+turn%2, y = [15,16,26,14][(turn*3+k)%4];                // the middle of a window pane
  if(t < 22){ for(let i=0;i<3;i++) put(x,33-(33-y)*t/22+i,i?C.bulbDim:C.bulb); continue; }           // rocket going up
  const age = t-22; if(age > 60) continue;
  const far = 9*(1-(1-age/60)**3), drop = age*age*.0014, tail = age < 14 ? far : Math.max(1,3.4-age*.04);
  for(let a=0;a<14;a++){
   if(age > 36 && (a+(clock>>2))%3) continue;                                        // twinkle out
   const cos = Math.cos(a*Math.PI/7+turn), sin = Math.sin(a*Math.PI/7+turn);
   for(let r=Math.max(0,far-tail);r<=far;r+=.7) put(x+cos*r,y+sin*r+drop,r > far-1 && age > 8 ? c2 : c);     // streaks from the middle
  }
  if(age < 7) for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++) put(x+i,y+j,C.moon);
 }
}
