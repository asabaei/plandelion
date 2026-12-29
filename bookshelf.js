"use strict";
// Original Tiny Elsewhere pixel book-spine renderer, isolated for the archive page.
const drawArchiveSpines = (() => {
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
const LETTERS = {A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",H:"101101111101101",I:"11111",K:"101101110101101",L:"100100100100111",M:"1000111011101011000110001",N:"10011101101110011001",O:"010101101101010",P:"110101110100100",R:"110101110101101",S:"011100010001110",U:"101101101101111",V:"101101101101010",W:"1000110001101011101110001",
 G:"011100101101011",J:"001001001101010",Q:"0110100110011010 0101".replace(" ",""),T:"111010010010010",X:"101101010101101",Y:"101101010010010",Z:"111001010100111"};
const wordWidth = t => [...t].reduce((w,ch) => w+(ch===" "?2:LETTERS[ch].length/5)+1,-1);
const toRgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const mix = (h,k,to) => "#"+toRgb(h).map(v => Math.round(v+(to-v)*k).toString(16).padStart(2,"0")).join("");

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const retroThemes = {mint:{retro:true,ui:["#23324a","#4f8a7a","#a5d3a0","#f1fbdc"]},mono:{retro:true,ui:["#232323","#6b6b6b","#b1b1ab","#f4f4ee"]}};
function drawSpine(c, theme){
 const x = c.getContext("2d"), i = Number(c.dataset.spine), [cover,trim,color,picture] = BOOKS[i];
 const ink = theme.retro ? theme.ui[0] : "#3a2436", use = (h,k) => theme.retro ? theme.ui[k] : h;
 const box = (a,b,w,h,col) => { x.fillStyle = col; x.fillRect(a,b,w,h); };
 const main = use(cover,1), gold = use(trim,2), light = use(mix(cover,.22,255),2), dark = use(mix(cover,.28,0),0), pic = use(color,3);
 box(1,0,22,66,ink); box(0,2,24,64,ink); box(2,1,20,64,main); box(1,3,22,62,main);
 box(3,3,2,62,light); box(20,3,3,62,dark);                                        // round spine: light on one side, shadow on the other
 const bands = [[5,6,58,59],[6,8,54,56],[5,7,56,60],[6,55],[4,6,8,56,58,60],[7,57]][i%6];
 for(const y of bands){ box(1,y,22,1,gold); }
 if(i%3===1) for(let y=36;y<53;y+=4) box(11,y,2,2,gold);
 if(i%3===2) for(let y=36;y<53;y+=3) box(8+(y%2?0:4),y,4,1,gold);
 if(i%3===0){ box(7,37,10,1,gold); box(7,50,10,1,gold); box(7,37,1,14,gold); box(16,37,1,14,gold); box(11,43,2,2,gold); }
 picture.forEach((row,y) => [...row].forEach((ch,j) => { if(ch==="X") box(8+j,12+y,1,1,pic); }));
 box(3,23,18,9,ink); box(4,24,16,7,use("#fff3dc",3));                                // paper label
 const word = MONTHS[i].slice(0,3).toUpperCase(); let px = 12-Math.floor(wordWidth(word)/2);
 for(const ch of word){ const bits = LETTERS[ch], n = bits.length/5; for(let k=0;k<bits.length;k++) if(bits[k]==="1") box(px+k%n,25+(k/n|0),1,1,ink); px += n+1; }
 if(c.dataset.wrote){ box(15,54,4,12,ink); box(16,54,2,11,use("#e2506a",3)); }
}

return function(themeKey){const theme=retroThemes[themeKey]||{retro:false};document.querySelectorAll(".tiny-bookshelf [data-spine]").forEach(c=>drawSpine(c,theme));};
})();
