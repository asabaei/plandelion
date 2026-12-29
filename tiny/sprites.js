// All the art lives here as text. Every letter is one pixel.
//   .  see-through      o  outline       s  skin        e  eye
//   h  hair             H  shiny hair    b  blush       m  mouth
//   t  top              p  bottoms       f  shoes
//   c  pet fur          C  pet markings  d  dog ear     n  nose
// People are drawn as a left half only. The code mirrors it, so both sides
// (and both eyes!) always match.

const FACE = [
"","","","",
"..osssss",
".ossssss",
".ossssss",
".osssess",
".osssess",
".ossbssm",
"..osssss",
"...ooooo"];

// hair on top of the face, seen from the front
const HAIR = {
 long: ["","....oooo","..oohhhh",".ohhHHhh",".ohHhhhh","ohhhhhhh","ohhhh.hh","ohhh....","ohhh....","ohh.....","ohh....."],
 bob:  ["","....oooo","..oohhhh",".ohhHHhh",".ohHhhhh","ohhhhhhh","ohhhhh.h","ohhh....","ohhh....","ohh.....","ohhh....",".ooo...."],
 buns: [".ooo....","ohHhoooo","ohhhhhhh",".ohhHHhh",".ohHhhhh",".ohhhhhh",".ohhhh.h",".ohh....",".oh.....","..o....."],
 short:["","...ooooo","..ohhhhh",".ohhHHhh",".ohHhhhh",".ohhhhhh",".ohhh.hh",".oh.....","..o....."]
};
// long hair falls behind the shoulders, so it never covers the arms (starts at row 9, two pixels wider)
const HAIR_BEHIND = {long:[".ohhh",".ohhhh","ohhhhh","ohhhhh","ohhhhh","ohhhhh","ohhhh","ohhhh",".ohh","..o"]};
// what you see from the back (starts at row 11)
const HAIR_BACK = {
 long:["..ohhhhhhh","..ohhhhhhh","...ohhhhhh","....ohhhhh","....ohhhhh","....ohhhhh",".....ooooo"], bob:["....oooooo"], buns:[], short:[]
};
// clothes, starting at the neck (row 12). arms are separate so they can move
const CLOTHES = {
 dress:   ["...otttt","...otttt","...otttt","...otttt","..ottttt",".otttttt",".ooooooo","....osso","....offo","....oooo"],
 skirt:   ["...otttt","...otttt","...otttt","...otttt","...opppp","..oppppp","..oooooo","....osso","....offo","....oooo"],
 overalls:["...otptt","...otptt","...otptt","...opppp","...opppp","...opppp","...opppo","...opppo","...offfo","...ooooo"],
 pants:   ["...otttt","...otttt","...otttt","...otttt","...opppp","...opppp","...opppo","...opppo","...offfo","...ooooo"]
};
// arms start at row 13: hanging down, or holding something with two hands
const ARMS = ["..oto",".otto",".otto",".osso","..oo"], HOLDING = ["..otto","..ottto","...ottss","....oooo"];

// the side view faces right and is drawn whole
const SIDE_HEAD = ["",
"....ooooooo",
"...ohhhhhhhoo",
"..ohhhHHhhhhho",
".ohhhHhhhhhhho",
".ohhhhhhhhhhho",
".ohhhhhhhhhsso",
".ohhhhhhssseso",
".ohhhhhsssseso",
".ohhhhhssbbsso",
"..ohhhhssssso",
"...oooooooooo"];
const SIDE_HAIR = {
 long:["","","","","","","","","","","ohhhhho","ohhhhho","ohhhhho","ohhhho","ohhhho",".ohho","..oo"],
 bob: ["","","","","","","","","","","ohhhhho",".oooooo"],
 buns:["ooo","ohhooo","ohhho",".ooo"],
 short:[]
};
const SIDE_CLOTHES = {
 dress:   ["....ottttto","....ottttto","....ottttto","....ottttto","...otttttto","...ottttttto","...ooooooooo"],
 skirt:   ["....ottttto","....ottttto","....ottttto","....ottttto","....opppppo","...opppppppo","...ooooooooo"],
 overalls:["....ottppto","....ottppto","....ottpppo","....opppppo","....opppppo","....opppppo","....opppppo"],
 pants:   ["....ottttto","....ottttto","....ottttto","....ottttto","....opppppo","....opppppo","....opppppo"]
};
// the near arm: still, swinging forward, swinging back
const SIDE_ARM = [["......tto","......tto","......tto","......sso","......oo"],["......tto",".......tto","........tto",".........sso",".........oo"],["......tto",".....otto","....otto","...osso","....oo"]];
const SIDE_HOLD = ["......otoo",".......ottss","........oooo"];
// l = leg, which is skin or trousers
const SIDE_LEGS = [["......ollo","......offfo","......ooooo"],["....ollollo","...offo.offo","...ooo..oooo"]];

const PETS = {
 cat:{stand:["..o......o...o",".oco....oco.oco",".oco....occccco","..oco..occceceo","..ocooooccccnco","..occcccccccco","...occCccCccco","...occcccccco","...ocoo..ocoo","...oooo..oooo"],
      legs:["..oco.oo.oco.oo","..oo..oo.oo..oo"]},
 dog:{stand:["",".o.......ooooo","oco.....oddccco","oco....ooddceco",".oco..occddcccoo",".ocooooccoocccco","..occcccccccoo","..occcccccco","..ocoo..ocoo","..oooo..oooo"],
      legs:[".oco.oo.oco.oo",".oo..oo.oo..oo"]},
 // naps: the cat curls up with its tail around it, the dog flops down with its chin on its paws
 catNap:[
".......oooooo...",
".o....oocCcCcoo.",
"oco..ocoCccCccCo",
"occooocccCccCcco",
"occccccccccccCCo",
"ocoocooccccccCCo",
"occcnccoccCCCCCo",
"occccccoCCCCCCo.",
".oooooooooooooo."],
 dogNap:[
"..ooooo.......o.",
".occccco.oooooco",
"odcccccdocccccco",
"odoocoodoccccco.",
"odcccccdocccooco",
".ocooococoooccco",
".occocco.ococco.",
"..ooooooooooooo."]
};

// put finished art together: people are 20 pixels wide and 22 tall
const wide = rows => rows.map(r => ".." + r);
const mirror = rows => rows.map(r => { const half = r.padEnd(10,"."); return half + [...half].reverse().join(""); });
function stack(...layers){           // later layers cover earlier ones
 const out = Array.from({length:22}, () => Array(20).fill("."));
 for(const [rows, startRow] of layers) rows.forEach((row, y) => [...row].forEach((ch, x) => { if(ch !== "." && out[y+startRow]) out[y+startRow][x] = ch; }));
 return out.map(r => r.join(""));
}
// pose can have: hold (two hands up front), up (how many rows higher the hands are), blink
function personArt(look, dir, frame, pose = {}){
 const trousers = look.outfit === "pants" || look.outfit === "overalls", up = pose.up || 0;
 if(dir === "left" || dir === "right"){
  const legs = SIDE_LEGS[frame % 2].map(r => r.replaceAll("l", trousers ? "p" : "s"));
  const arm = pose.hold ? [wide(SIDE_HOLD),13-up] : [wide(SIDE_ARM[[0,1,0,2][frame]]),13];
  return stack([wide(legs),19],[wide(SIDE_CLOTHES[look.outfit]),12],[wide(SIDE_HEAD),0],[wide(SIDE_HAIR[look.hair]),0],arm);
 }
 const face = FACE.map((r,y) => pose.blink && y === 7 ? r.replace("e","s") : r), arms = mirror(wide(ARMS));
 // swing one arm up a little with each step
 if(frame % 2){ const from = frame === 1 ? 0 : 10; for(let y = 0; y < 5; y++) arms[y] = arms[y].slice(0,from) + (arms[y+1] || ".".repeat(20)).slice(from,from+10) + arms[y].slice(from+10); }
 let art;
 if(dir === "back"){
  const head = face.map(r => r.replace(/[sebm]/g, "h"));
  art = stack([mirror(wide(CLOTHES[look.outfit])),12],[mirror(wide(head)),0],[mirror(wide(HAIR[look.hair].map((r,y) => y > 5 && y < 11 ? r.replace(/o.*/, m => m.replace(/\./g,"h")) : r))),0],[mirror(HAIR_BACK[look.hair]),11],[arms,13]);
 }else art = stack([mirror(HAIR_BEHIND[look.hair] || []),9],[mirror(wide(CLOTHES[look.outfit])),12],[mirror(wide(face)),0],[mirror(wide(HAIR[look.hair])),0],pose.hold ? [mirror(wide(HOLDING)),13-up] : [arms,13]);
 // walking: lift one foot at a time
 if(frame % 2){
  const from = frame === 1 ? 0 : 10;
  for(let y = 18; y < 22; y++) art[y] = art[y].slice(0,from) + (y < 21 ? art[y+1] : ".".repeat(20)).slice(from,from+10) + art[y].slice(from+10);
 }
 return art;
}
// pet coats: [name, fur, markings]
const COATS = {
 cat:{orange:["Orange","#f0a052","#c86d2d"],grey:["Grey","#b1b7c4","#7f8798"],black:["Black","#57505f","#3f3947"],white:["White","#fff6ea","#e6d2bd"],calico:["Calico","#fff6ea","#df8742"],brown:["Brown","#b58763","#7c5338"]},
 dog:{golden:["Golden","#e8b267","#b9793f"],brown:["Brown","#a8754d","#70452d"],black:["Black","#57505f","#39333f"],white:["Spotted ear","#fff6ea","#80563a"],grey:["Grey","#b1b7c4","#767e90"]}
};

// one design per month for the journal books: [cover, trim, picture color, 7 x 7 picture]
const BOOKS = [
 ["#5a84b8","#dcebf7","#ffffff",["...X...",".X.X.X.","..XXX..","XXXXXXX","..XXX..",".X.X.X.","...X..."]],   // snowflake
 ["#c9566b","#ffd3cf","#ffe3dd",[".......",".XX.XX.","XXXXXXX","XXXXXXX",".XXXXX.","..XXX..","...X..."]],   // heart
 ["#5f9560","#f2dd9a","#d5efb4",["..XXX..","..XXX..","XX.X.XX","XXXXXXX","XX.X.XX","...X...","..XX..."]],   // clover
 ["#7d74b5","#f6d98c","#cfe3ff",["...X...","..XXX..",".XXXXX.","XXXXXXX","X..X..X","...X...","..XX..."]],   // umbrella
 ["#e58fa5","#fff0d6","#fff6e6",["..XXX..",".X.X.X.","XXXXXXX","X.XXX.X","XXXXXXX",".X.X.X.","..XXX.."]],   // flower
 ["#e2a13f","#fff1c9","#fff3b8",["X..X..X",".X...X.","..XXX..","X.XXX.X","..XXX..",".X...X.","X..X..X"]],   // sun
 ["#3f8f9b","#ffe2b0","#d6f5f2",["...XX..","..X..X.",".X..X..","XX...X.","XXX....","XXXXXXX","XXXXXXX"]],   // wave
 ["#d9614f","#bfe0a0","#ffd9c9",["..XXX..",".XXXXX.",".XXXXX.",".......",".XXXXX.","..XXX..","...X..."]],   // ice cream
 ["#8a5a3f","#f1cf8d","#f0a35c",["...X...","..XXX..",".XXXXX.","XXXXXXX",".XXXXX.","...X...","...X..."]],   // leaf
 ["#4a3f63","#f0a24e","#ffcf70",["..XXX..",".XXX...","XXX....","XXX....","XXX...X",".XXXXX.","..XXX.."]],   // moon
 ["#a8653a","#ffe4b5","#ffd08a",["...X...",".XXXXX.","XXXXXXX","XXXXXXX",".XXXXX.",".XXXXX.","..XXX.."]],   // acorn
 ["#3f7358","#f2c14e","#ffe58a",["...X...","...X...","XXXXXXX",".XXXXX.","..XXX..",".XX.XX.",".X...X."]]    // star
];
