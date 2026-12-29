// The useful part: to-dos, goals, vision board, journal and settings.
const KEY = "tiny-elsewhere", $ = id => document.getElementById(id);
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const START = {name:"",theme:"rose",time:"auto",weather:"clear",labels:"all",lights:true,rug:"flowers",corner:"guitar",drink:"tea",season:"auto",birthMonth:0,birthDay:0,met:false,lamp:true,pet:"cat",coat:"orange",petName:"Mochi",
 look:{hair:"long",hairColor:"#6b4130",skin:"#fbd6b5",outfit:"overalls",topColor:"#fff1d6",bottomColor:"#5d7fb0"},tasks:[],goals:[],pins:[],journal:{},draft:{}};
let state = structuredClone(START), canSave = true;
try{ load(JSON.parse(localStorage.getItem(KEY)) || {}); }catch{}
function load(saved){ state = {...structuredClone(START),...saved,look:{...START.look,...saved.look}}; for(const k of ["hairColor","skin","topColor","bottomColor"]) if(!/^#[0-9a-f]{6}$/i.test(state.look[k])) state.look[k] = START.look[k]; if(!HAIR[state.look.hair]) state.look.hair = "long"; if(!CLOTHES[state.look.outfit]) state.look.outfit = "overalls"; }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(state)); return true; }catch{ if(canSave) say("I can't save right now. Storage may be full or turned off."); canSave = false; return false; } }

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const newId = () => Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function dateText(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
const today = () => dateText(new Date());
const tasksOn = day => state.tasks.filter(t => t.day === day);

// ---- the talking box ----
let typing = 0, hideTalk = 0;
function say(text, then, top){             // top = show the box at the top, so it doesn't hide the floor
 const box = $("talk"); box.classList.toggle("high",!!top); clearInterval(typing); clearTimeout(hideTalk); box.classList.add("show");
 let n = calm.matches ? text.length : 0; box.textContent = text.slice(0,n);
 const done = () => { hideTalk = setTimeout(() => { box.classList.remove("show"); if(then) then(); }, then ? 350 : 2600); };
 if(n) return done();
 typing = setInterval(() => { box.textContent = text.slice(0,++n); if(n >= text.length){ clearInterval(typing); done(); } }, 28);
}

// ---- going places ----
function visit(name){
 closePanel(); mark(name);
 if(you.holding === "toy"){ you.holding = null; toy.by = null; [toy.x,toy.y] = openSpot(you.x+12,you.y,you); pet.wait = ticks+200; }   // put the toy down first
 if(name === "me") return openPanel("me");
 canvas.focus({preventScroll:true});
 if(name === "mug" && you.sitting) return drink();
 const [x,y] = SPOTS[name].stand;
 walkTo(x,y,() => {
  if(name === "mug"){ you.dir = "right"; return drink(); }
  if(name === "toy") return pickUpToy();
  if(name === "cake"){ you.dir = "right"; return blowCandles(); }
  you.dir = "back";
  if(name === "chair"){ you.sitting = true; you.dir = "front"; return say("Ahh. Comfy."); }
  if(name === "music"){ mark(null); const ok = toggleMusic(); return say(!ok ? "The record player won't start here." : playing ? "Now playing: a cozy little tune." : "Shh. Quiet time."); }
  if(name === "lamp"){ state.lamp = !state.lamp; save(); mark(null); return say(state.lamp ? "Click! The lamp is on." : "Click! The lamp is off."); }
  const lines = {desk:"Let's see what today looks like...",board:"All the things I'm dreaming about.",books:"Which month should I open?",window:"What's it like outside?",clock:"Time for a little focus."};
  say(lines[name], () => openPanel(name));
 });
}
function drink(){
 mark(null); you.holding = "mug"; you.sipUntil = ticks+520; if(!you.sitting) you.dir = "front";
}
function petThePet(){
 you.sitting = false; you.dir = pet.x > you.x ? "right" : "left"; pet.dir = you.dir === "right" ? "left" : "right"; pet.happy = ticks+160; pet.wait = ticks+240; pet.path = null; pet.after = null; if(toy.by === "pet"){ toy.by = null; toy.x = pet.x; toy.y = pet.y; } pet.moving = false;
 say((state.petName||"Your pet")+(state.pet === "cat" ? " is purring." : " is wagging like crazy."));
}
const mark = name => document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.spot === name));
const panelOpen = () => !$("panel").hidden;
let openName = null;
function openPanel(name){
 openName = name; $("panel").hidden = false; $("panel").dataset.page = name; $("talk").classList.remove("show"); clearTimeout(hideTalk); clearInterval(typing);
 mark(name); render(); $("closePanel").focus({preventScroll:true});
}
function closePanel(){
 if(!panelOpen()) return; $("panel").hidden = true;
 if(openName === "hello"){
  state.met = true; state.name = state.name.trim(); save(); checkHolidays();
  say(isOn("birthday") ? greeting() : state.name ? "Nice to meet you, "+state.name+"! Click a wooden sign to look around." : "Welcome home! Click a wooden sign to look around.");
 }
 openName = null; openBook = null; mark(null); you.dir = "front"; keys.clear(); canvas.focus({preventScroll:true}); }
$("closePanel").onclick = closePanel;
$("tabs").onclick = e => { const b = e.target.closest("button"); if(b) visit(b.dataset.spot); };

// ---- pages ----
let day = today(), year = new Date().getFullYear(), openBook = null;
const HAIR_COLORS = ["#2f2630","#6b4130","#a5673f","#e3b45f","#c2553b","#e58aa4","#8a68b0","#4f9a94","#b9b4bd"];
const SKIN = ["#ffe6d0","#fbd6b5","#eeb78a","#c98b60","#9a6242","#6b4230"];
const CLOTHES_COLORS = ["#fff1d6","#f2a0a8","#d65a5a","#ec9a4e","#f0cb62","#85b277","#5fa7a4","#5d7fb0","#a78bc9","#7a4b3a","#3f3a4d"];
const swatches = (key,list) => { const now = key.startsWith("look.") ? state.look[key.slice(5)] : state[key], own = !list.includes(now);
 return `<div class="row">${list.map((c,i) => `<button class="swatch" style="background:${c}" data-set="${key}" data-value="${c}" aria-pressed="${now===c}" aria-label="Color ${i+1}"></button>`).join("")}<label class="swatch own ${own?"on":""}" style="${own?"background:"+esc(now):""}" title="Any color">${own?"":"+"}<input type="color" data-color="${key}" value="${esc(now)}" aria-label="Pick any color"></label></div>`; };
const pick = (key,list,now) => `<div class="row">${list.map(([v,t]) => `<button type="button" data-set="${key}" data-value="${v}" aria-pressed="${String(now)===String(v)}">${t}</button>`).join("")}</div>`;
const listOf = (kind,items,empty) => items.length ? `<ul>${items.map(t => `<li><label><input type="checkbox" data-check="${kind}" data-id="${t.id}" ${t.done?"checked":""}><span class="${t.done?"done":""}">${esc(t.text)}</span></label><button data-remove="${kind}" data-id="${t.id}" aria-label="Delete ${esc(t.text)}">x</button></li>`).join("")}</ul>` : `<p>${empty}</p>`;
const addForm = (kind,hint) => `<form class="row tight" data-add="${kind}"><input type="text" id="new-${kind}" maxlength="160" placeholder="${hint}" aria-label="${hint}" value="${esc(state.draft[kind])}"><button>Add</button></form>`;

const birthdayPicker = () => `<div class="row"><select id="birth-month" data-birth="birthMonth" aria-label="Birthday month"><option value="0">Month</option>${MONTHS.map((m,i) => `<option value="${i+1}" ${state.birthMonth===i+1?"selected":""}>${m}</option>`).join("")}</select><select id="birth-day" data-birth="birthDay" aria-label="Birthday day"><option value="0">Day</option>${Array.from({length:new Date(2024,state.birthMonth||1,0).getDate()},(_,i) => `<option ${state.birthDay===i+1?"selected":""}>${i+1}</option>`).join("")}</select></div>`;
const PAGES = {
 // the card people see the first time they open the room
 hello(){
  return ["Welcome to your tiny room!",`<form id="helloForm"><div class="row meet"><canvas id="mirror" width="24" height="26" role="img" aria-label="Your character"></canvas><canvas id="petPicture" width="24" height="26" role="img" aria-label="Your pet"></canvas></div>
  <label>What's your name?<input type="text" id="my-name" data-text="name" maxlength="20" autocomplete="off" placeholder="Type your name" value="${esc(state.name)}"></label>
  <h3>Who lives with you?</h3>${pick("pet",[["cat","A cat"],["dog","A dog"],["none","Just me"]],state.pet)}
  ${state.pet==="none"?"":`<label>What's your ${state.pet}'s name?<input type="text" id="pet-name" data-text="petName" maxlength="20" autocomplete="off" value="${esc(state.petName)}"></label>`}
  <h3>When's your birthday?</h3>${birthdayPicker()}
  <button type="submit" class="go">Come on in</button></form>`];
 },
 desk(){
  const list = tasksOn(day), done = list.filter(t => t.done).length, late = day === today() ? state.tasks.filter(t => t.day < day && !t.done) : [];
  const name = day === today() ? "Today" : new Date(day+"T12:00").toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"});
  return ["My desk",`<div class="row spread"><button data-day="-1" aria-label="Day before">&lt;</button><h3>${name}</h3><button data-day="1" aria-label="Next day">&gt;</button></div>
  ${list.length?`<div class="bar" role="img" aria-label="${done} of ${list.length} done"><i style="width:${done/list.length*100}%"></i></div>`:""}
  ${listOf("tasks",list,"Nothing planned yet. Add one little thing.")}${addForm("tasks","Add a little task")}
  ${late.length?`<button data-late>Bring over ${late.length} unfinished from before</button>`:""}
  <h3>Big goals</h3>${listOf("goals",state.goals,"What do you want this year to be about?")}${addForm("goals","Add a goal")}`];
 },
 board(){
  return ["Vision board",`${state.pins.length?`<div class="pins">${state.pins.map(p => `<article class="pin">${p.photo?`<canvas data-photo="${p.id}" width="64" height="48" role="img" aria-label="${esc(p.text||"Pinned photo")}"></canvas>`:""}${p.text?`<p>${esc(p.text)}</p>`:""}<button data-remove="pins" data-id="${p.id}" aria-label="Remove pin">x</button></article>`).join("")}</div>`:`<p>It's empty for now. Pin a word, a wish or a photo.</p>`}
  <form class="row" data-add="pins"><input type="text" id="new-pins" maxlength="160" placeholder="Write a pin" aria-label="Write a pin" value="${esc(state.draft.pins)}"><button>Pin it</button><label class="file">Add photo<input type="file" id="photo" accept="image/*"></label></form>
  <p>Photos turn into little pixel art.</p>`];
 },
 books(){
  if(openBook){ const page = state.journal[openBook] || {}, [y,m] = openBook.split("-");
   return [MONTHS[m-1]+" "+y,`<button data-shelf>Back to the shelf</button><label>Title<input type="text" id="page-title" data-page="title" maxlength="80" value="${esc(page.title)}" placeholder="Give this month a name"></label><label>Dear diary<textarea id="page-text" data-page="text" rows="9" placeholder="Things to remember...">${esc(page.text)}</textarea></label><p>Saves as you type.</p>`]; }
  const book = i => { const key = year+"-"+String(i+1).padStart(2,"0"), p = state.journal[key], wrote = p&&(p.text||p.title); return `<button data-book="${key}" aria-label="${MONTHS[i]}${wrote?", written in":""}" title="${MONTHS[i]}"><canvas width="24" height="66" data-spine="${i}" data-wrote="${wrote?1:""}"></canvas></button>`; };
  return ["Bookshelf",`<div class="row spread"><button data-year="-1" aria-label="Year before">&lt;</button><h3>${year}</h3><button data-year="1" aria-label="Next year">&gt;</button></div><div class="case">${[0,6].map(a => `<div class="shelf">${[0,1,2,3,4,5].map(i => book(a+i)).join("")}</div>`).join("")}</div><p>Books you've written in get a ribbon.</p>`];
 },
 window(){ return ["Out the window",`<h3>Time</h3>${pick("time",[["auto","Real time"],["day","Day"],["sunset","Sunset"],["night","Night"]],state.time)}<h3>Weather</h3>${pick("weather",[["clear","Clear"],["rain","Rain"],["snow","Snow"],["petals","Petals"]],state.weather)}<p>It gets dark in here at night, so try the lamp.</p>`]; },
 me(){
  const l = state.look, coats = Object.entries(COATS[state.pet]||{}).map(([k,c]) => [k,c[0]]);
  return ["Make it mine",`<div class="look"><canvas id="mirror" width="24" height="26" role="img" aria-label="Your character"></canvas><div>
  <h3>Hair</h3>${pick("look.hair",[["long","Long"],["bob","Bob"],["buns","Buns"],["short","Short"]],l.hair)}${swatches("look.hairColor",HAIR_COLORS)}
  <h3>Skin</h3>${swatches("look.skin",SKIN)}</div></div>
  <h3>Outfit</h3>${pick("look.outfit",[["overalls","Overalls"],["dress","Dress"],["skirt","Skirt"],["pants","Pants"]],l.outfit)}
  <h3>${l.outfit==="dress"?"Dress":"Top"} color</h3>${swatches("look.topColor",CLOTHES_COLORS)}${l.outfit==="dress"?"":`<h3>${{overalls:"Overalls",skirt:"Skirt",pants:"Pants"}[l.outfit]} color</h3>${swatches("look.bottomColor",CLOTHES_COLORS)}`}
  <h3>Room colors</h3><div class="row pals">${Object.entries(THEMES).map(([k,t]) => `<button data-set="theme" data-value="${k}" aria-pressed="${state.theme===k}"><span class="chips">${(t.retro?t.ui:[t.wall,t.trim,t.rug,t.curtain]).map(c => `<i style="background:${c}"></i>`).join("")}</span>${t.name}</button>`).join("")}</div>
  <h3>Holidays</h3>${pick("season",HOLIDAYS,state.season)}<p>The calendar puts these up on the right days. Pick one to see it early. Fireworks look best with the window set to Night.</p>
  <h3>My birthday</h3>${birthdayPicker()}
  <h3>Rug</h3>${pick("rug",[["flowers","Flowers"],["hearts","Hearts"],["stripes","Stripes"],["checks","Checks"]],state.rug)}
  <h3>My corner</h3>${pick("corner",[["guitar","Guitar"],["easel","Easel"],["telescope","Telescope"],["none","Empty"]],state.corner)}
  <h3>In my mug</h3>${pick("drink",[["tea","Tea"],["coffee","Coffee"],["cocoa","Hot cocoa"]],state.drink)}
  <h3>String lights</h3>${pick("lights",[[true,"On"],[false,"Off"]],state.lights)}
  <h3>Signs</h3>${pick("labels",[["all","Always show"],["near","Only when close"]],state.labels)}
  <h3>Pet</h3>${pick("pet",[["cat","Cat"],["dog","Dog"],["none","None"]],state.pet)}${coats.length?pick("coat",coats,COATS[state.pet][state.coat]?state.coat:coats[0][0]):""}
  <label>Your name<input type="text" id="my-name" data-text="name" maxlength="20" value="${esc(state.name)}"></label>
  <label>Pet's name<input type="text" id="pet-name" data-text="petName" maxlength="20" value="${esc(state.petName)}"></label>
  <div class="row"><button data-hello>See the welcome card again</button></div>
  <details><summary>Back up or move my stuff</summary><p>Everything is saved only in this browser. Copy this text somewhere safe, or paste an old copy and press Load.</p><textarea id="backup" rows="4" aria-label="Backup text"></textarea><div class="row"><button data-backup="copy">Copy my backup</button><button data-backup="load">Load</button></div><p id="backupNote" role="status"></p></details>`];
 }
};
function render(){
 if(!openName) return;
 const body = $("panelBody"), top = body.scrollTop, [title,html] = PAGES[openName]();
 $("panelTitle").textContent = title; body.innerHTML = html; body.scrollTop = top;
 body.querySelectorAll("[data-photo]").forEach(c => pixelPhoto(c, state.pins.find(p => p.id === c.dataset.photo).photo));
 body.querySelectorAll("[data-spine]").forEach(drawSpine);
 drawMirror();
}
// a book spine: cover, gold trim, the month's picture and its name
function drawSpine(c){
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
function drawPetPicture(){
 const c = $("petPicture"); if(!c) return;
 const x = c.getContext("2d"), colors = {o:C.line,e:C.line,n:C.nose,c:C.fur,C:C.fur2,d:C.fur2}; x.clearRect(0,0,24,26); c.hidden = state.pet === "none";
 if(state.pet !== "none") PETS[state.pet].stand.forEach((row,y) => [...row].forEach((ch,i) => { if(colors[ch] !== undefined){ const [hex,shade] = COLORS[names[colors[ch]]]; x.fillStyle = theme.retro ? theme.ui[shade] : hex; x.fillRect(19-i,y+14,1,1); } }));
}
function drawMirror(){
 drawPetPicture();
 const c = $("mirror"); if(!c) return;
 const m = c.getContext("2d"), colors = personColors(); m.clearRect(0,0,24,26);
 personArt(state.look,"front",0).forEach((row,y) => [...row].forEach((ch,x) => { if(colors[ch] !== undefined){ const [hex,shade] = COLORS[names[colors[ch]]]; m.fillStyle = theme.retro ? theme.ui[shade] : hex; m.fillRect(x+2,y+2,1,1); } }));
}
// squash a photo down to chunky pixels with fewer colors, and a dot pattern in between
function pixelPhoto(c, src){
 const img = new Image(); img.onload = () => {
  const x = c.getContext("2d",{willReadFrequently:true}), s = Math.max(64/img.width,48/img.height), w = img.width*s, h = img.height*s; x.drawImage(img,(64-w)/2,(48-h)/2,w,h);
  const d = x.getImageData(0,0,64,48);
  for(let i=0;i<64*48;i++){
   const wiggle = DOTS[(i%4)+((i>>6)%4)*4]/16-.47, p = i*4;
   if(theme.retro){ const v = (d.data[p]*.3+d.data[p+1]*.59+d.data[p+2]*.11)/255*3+wiggle; ui[Math.max(0,Math.min(3,Math.round(v)))].forEach((n,k) => d.data[p+k] = n); }
   else for(let k=0;k<3;k++) d.data[p+k] = Math.round(d.data[p+k]/255*6+wiggle)*255/6;
  }
  x.putImageData(d,0,0);
 }; img.src = src;
}

// ---- buttons inside the pages ----
function choose(key,value){ if(key.startsWith("look.")) state.look[key.slice(5)] = value; else state[key] = value === "true" ? true : value === "false" ? false : value; useColors(); }
$("panelBody").addEventListener("click", e => {
 const b = e.target.closest("button"); if(!b) return; const d = b.dataset;
 if(d.set) choose(d.set,d.value);
 else if(d.remove) state[d.remove] = state[d.remove].filter(t => t.id !== d.id);
 else if(d.day){ const x = new Date(day+"T12:00"); x.setDate(x.getDate()+Number(d.day)); day = dateText(x); }
 else if("late" in d) state.tasks.forEach(t => { if(t.day < day && !t.done) t.day = day; });
 else if(d.year) year += Number(d.year);
 else if(d.book) openBook = d.book;
 else if("shelf" in d) openBook = null;
 else if("hello" in d) return openPanel("hello");
 else if(d.backup) return backup(d.backup);
 else return;
 save(); const again = d.set && `[data-set="${d.set}"][data-value="${d.value}"]`; render(); if(again) $("panelBody").querySelector(again)?.focus({preventScroll:true});
});
$("panelBody").addEventListener("submit", e => {
 e.preventDefault(); if(e.target.id === "helloForm") return closePanel();
 const kind = e.target.dataset.add, box = $("new-"+kind), text = box.value.trim(); if(!text) return box.focus();
 state[kind].push({id:newId(),text,...(kind==="tasks"?{day,done:false}:kind==="goals"?{done:false}:{})}); state.draft[kind] = ""; save(); render(); $("new-"+kind).focus();
});
$("panelBody").addEventListener("input", e => {
 const t = e.target;
 if(t.dataset.page){ (state.journal[openBook] ??= {})[t.dataset.page] = t.value; save(); }
 else if(t.dataset.text){ state[t.dataset.text] = t.value; save(); }
 else if(t.id.startsWith("new-")){ state.draft[t.id.slice(4)] = t.value; save(); }
});
$("panelBody").addEventListener("change", e => {
 const t = e.target;
 if(t.dataset.check){ const item = state[t.dataset.check].find(x => x.id === t.dataset.id); item.done = t.checked; save(); render(); $("panelBody").querySelector(`[data-id="${item.id}"]`)?.focus({preventScroll:true}); }
 if(t.dataset.birth){
  state[t.dataset.birth] = Number(t.value);
  if(state.birthMonth) state.birthDay = Math.min(state.birthDay,new Date(2024,state.birthMonth,0).getDate());
  save(); render(); $(t.id).focus({preventScroll:true});
 }
 if(t.dataset.color){ choose(t.dataset.color,t.value); save(); render(); }
 if(t.id === "photo" && t.files[0]) addPhoto(t.files[0]);
});
function addPhoto(file){
 const url = URL.createObjectURL(file), img = new Image();
 img.onerror = () => { URL.revokeObjectURL(url); closePanel(); say("I couldn't open that picture. Try a JPG or PNG."); };
 img.onload = () => {
  const s = Math.min(1,240/Math.max(img.width,img.height)), c = document.createElement("canvas"); c.width = img.width*s; c.height = img.height*s; c.getContext("2d").drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
  state.pins.push({id:newId(),text:$("new-pins").value.trim(),photo:c.toDataURL("image/jpeg",.8)}); state.draft.pins = ""; if(!save()) state.pins.pop(); render();
 }; img.src = url;
}
async function backup(what){
 const box = $("backup"), note = $("backupNote");
 if(what === "copy"){ box.value = JSON.stringify(state); box.select(); try{ await navigator.clipboard.writeText(box.value); note.textContent = "Copied!"; }catch{ note.textContent = "It's selected. Press Cmd+C to copy."; } return; }
 try{ const saved = JSON.parse(box.value); if(!Array.isArray(saved.tasks)||!Array.isArray(saved.pins)||!Array.isArray(saved.goals)) throw 0; load(saved); save(); useColors(); render(); $("panelBody").scrollTop = 0; }catch{ note.textContent = "That doesn't look like a backup from here."; }
}

useColors(); fit(); document.fonts?.ready.then(fit); drawRoom(); requestAnimationFrame(loop); canvas.focus({preventScroll:true});
function welcomeRoom(){
 if(state.met) say(greeting() || (state.name ? "Welcome home, "+state.name+"!" : "Welcome home!"));
 else{openPanel("hello"); if(matchMedia("(pointer:fine)").matches) $("my-name")?.focus({preventScroll:true});}
}
if(window.parent===window || !window.parent.LittleRoomBridge) welcomeRoom();
