// Every fur coat, and where its patches go. The room, the settings, the painting,
// the telescope and the Focus page all use this file.
//
// A coat is: name, main color, second color, extra colors, pattern.
//   c = main, C = second, x = third, w = light parts, e = eyes
const COATS = {
 cat:{
  orange:["Orange","#f0a052","#c86d2d",{w:"#ffe3b8"},"tabby"],
  grey:["Grey","#b1b7c4","#7f8798",{w:"#e6e9f0"},"tabby"],
  brown:["Brown","#b58763","#7c5338",{w:"#ecd3b4"},"tabby"],
  black:["Black","#57505f","#3f3947",{e:"#f2d04f"},"plain"],
  white:["White","#fff6ea","#e6d2bd",{e:"#4c8fd0"},"plain"],
  calico:["Calico","#fff6ea","#e58a3c",{x:"#4d424c",e:"#7bb35c"},"calico"],
  tuxedo:["Tuxedo","#4d4654","#39333f",{w:"#fff6ea",e:"#b4dc5c"},"tuxedo"],
  siamese:["Siamese","#f5e6cc","#78574a",{e:"#58a8e2"},"siamese"]
 },
 dog:{
  golden:["Golden","#e8b267","#b9793f",{w:"#f9dfae"},"golden"],
  brown:["Chocolate","#a8754d","#70452d",{},"plain"],
  black:["Black","#57505f","#39333f",{e:"#e8aa58"},"plain"],
  grey:["Grey","#b1b7c4","#767e90",{},"plain"],
  white:["Patches","#fff6ea","#8a5b3c",{},"patches"],
  corgi:["Corgi","#e9994a","#c4722d",{w:"#fff6ea"},"corgi"],
  dalmatian:["Dalmatian","#fbf6ee","#4a4450",{x:"#4a4450"},"dalmatian"],
  husky:["Husky","#8b95ab","#5b6478",{w:"#fbf6ee",e:"#6cc4f2"},"husky"]
 }
};
// "3:5-7" means row 3, pixels 5 to 7. "1-3:8,10" means rows 1 to 3, pixels 8 and 10.
// It only ever colors in fur, so a patch can go past the edge.
// stand, nap = in the room. legs = the feet mid-step. face = the painting. desk = the big one on Focus. roof = through the telescope
const PATTERNS = {
 cat:{
  tabby:{stand:{C:"1:2 3:3 2:11 5-6:5,7 5:9",w:"4:11,13 7:9-11"},nap:{w:"6:3,5 7:3-5"},face:{C:"3-4:4,7 4:5,6 7:1,10 9:1,10",w:"8:4,7 9:3,5,6,8 10:3,4,7,8 11-14:5-6"},desk:{w:"8:3,6 9:3-6"},roof:{C:"3:1 5:3,5 6:2,4,6"}},
  plain:{stand:{C:"7:5-9"},nap:{c:"1-3:8-14"},desk:{c:"1-4:9-22"},roof:{}},
  calico:{stand:{C:"1-2:12-13 3:12 1-2:2 5-7:3-6",x:"1:9 2:9-10 3:8-10 5:9-11 6:8-10 3-4:3"},nap:{c:"1-7:8-14",C:"2:6 3:6-7 4:5-7 1-3:8-10 6-7:9-12",x:"2:1 3-4:1-2 1-3:12-14 4-5:12-14"},
   face:{C:"1:9 2:8-10 3-4:7-10 5:8-10 12-14:7-9",x:"1:2 2-5:1-3 11-12:2-4"},desk:{c:"1-11:9-22",C:"5-6:6-8 1-4:11-15 10-11:12-22",x:"5-6:1-3 7:1 2-5:19-22 6-7:18-22 8-9:21-22"},roof:{C:"2-3:6-7 5-7:5-8",x:"2-3:1-2 4:1 6-7:2-3"}},
  tuxedo:{stand:{w:"4:11,13 5:11-12 6-7:10-11 8:4,10"},legs:{w:"0:3,10"},nap:{c:"1-3:8-14",w:"6:3,5 7:2-5 7:8-9"},face:{w:"4-5:5-6 8:4,7 9:3,5,6,8 10:2-4,7-9 11-14:5-6"},desk:{c:"1-4:9-22",w:"8:3,6 9:2-7 11:3-7"},roof:{w:"4:1,2,4 5:2-4 6-7:3-5 8:2-6"}},
  siamese:{stand:{C:"1-2:2,9,13 3:3 4:3 3:12 4:11,13 8:4,10"},legs:{C:"0:3,10"},nap:{c:"1-3:8-14",C:"2:1,6 3:1 6:3,5 7:3-5"},face:{C:"1:2,9 2:1-3,8-10 7:4-7 8:3-8 9:3-8 10:4,7"},desk:{c:"1-4:9-22",C:"7:5 8:2-7 9:3-6 11:3-7"},roof:{C:"2:1,6 3:1 4:1-4 6:7 8:2-6"}}
 },
 dog:{
  plain:{},
  golden:{stand:{w:"4:13 5:12-14 6:10-11 7:8-10"},nap:{w:"4:3-5 5:2,6 6:2-6"},face:{w:"8:3-4,7-8 9:2-4,7-9 10:2-9 11:3-8 12-14:4-7"},desk:{w:"7-8:3-11 9:4-10"}},
  patches:{stand:{C:"6:4-7 7:4-6 2:1"},nap:{C:"2-3:10-12"},face:{C:"2-6:7-8 7:8-9"},desk:{C:"1-3:17-23 4-5:18-22"}},
  corgi:{stand:{w:"2:1 3:13 4:12-13 5:11-14 6:9-11 7:7-10 8:3,9"},legs:{w:"0:2,9"},nap:{w:"1-3:4 4:3-5 5:2,6 6:2-6 5:8 6:10 1:14"},face:{w:"1-6:5-6 7:4-7 8-11:2-9 12-14:3-8"},desk:{w:"1-5:7 6:6-8 7-8:3-11 9:4-10 10:1-14"}},
  dalmatian:{stand:{x:"2:1 4:2 5:8 6:4 7:6 6:9 2:12"},nap:{x:"1:3 4:5 2:10 3:12 2:13 4:9"},face:{x:"1:4 3:7 7:8 8:3 11:3 13:4 14:7"},desk:{x:"3:6 6:9 2:17-18 3:23-24 4:16 5-6:20-21 6:26 8:17-18 8:24-25"}},
  husky:{stand:{w:"2:1 3:13 4:11-13 5:11-14 6:8-11 7:6-10 8:3,9"},legs:{w:"0:2,9"},nap:{w:"2:3,5 4:2-6 5:2,6 6:2-6 5:8 6:10 1:14"},face:{w:"4:3,8 7-11:2-9 12-14:4-7"},desk:{w:"4:5,9 6:5-9 7-8:3-11 9:4-10 10:1-14"}}
 }
};
const coated = {};           // finished drawings, so each one only gets colored in once
function coatRows(kind,coat,pose,rows){
 const key = [kind,coat,pose].join(); if(coated[key]) return coated[key];
 const spec = PATTERNS[kind][COATS[kind][coat][4]]?.[pose] || {}, out = rows.map(r => [...r]);
 const span = s => { const [a,b = a] = s.split("-").map(Number); return [a,b]; };
 for(const letter of ["c","C","x","w"]) for(const part of (spec[letter] || "").split(" ").filter(Boolean)){
  const [ys,xs] = part.split(":"), [y0,y1] = span(ys);
  for(const s of xs.split(",")) for(let [x,x1] = span(s); x<=x1; x++) for(let y=y0; y<=y1; y++) if(/[cCdm]/.test(rows[y]?.[x] || "")) out[y][x] = letter;
 }
 return coated[key] = out.map(r => r.join(""));
}
// the 5 colors of a coat, as [main, second, third, light, eyes]
function coatColors(kind,coat){ const [,c,C,more] = COATS[kind][coat]; return [c,C,more.x || C,more.w || c,more.e || "#3a2436"]; }
