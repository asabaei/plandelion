"use strict";
/* Integration adapter; original Tiny Elsewhere room.js and sprites.js are unchanged.
   Navigate only productivity destinations to the outer app; the original room's
   customization, scenery, music and all other interactions stay in this frame. */
(() => {
 const bridge=window.parent!==window?window.parent.LittleRoomBridge:null;
 if(!bridge)return;
 const fields=["name","theme","time","weather","labels","lights","rug","corner","drink","season","birthMonth","birthDay","met","lamp","pet","coat","petName","pets","artwork","portrait","tried","look"];
 const originalSave=save, originalPanel=openPanel;
 // the wall clock opens the focus timer
 SPOTS.clock={hit:[116,6,17,17],stand:[112,86],arrow:[124,1]};
 ORDER_OF_CLICKS.unshift("clock");
 // Compact settings categories. The original room, sprite assets, options and
 // controls are unchanged; only their presentation is reorganized.
 let settingsTab="room";
 const group=(name,content)=>`<section class="settings-group"><h3>${name}</h3>${content}</section>`;
 const settingName=(id,label,value)=>`<label class="settings-name">${label}<input type="text" id="${id}" data-text="name" maxlength="20" value="${esc(value)}"></label>`;
 PAGES.me=function(){
   const l=state.look;
   const tabs=`<nav class="settings-tabs" aria-label="Customize sections">${[["room","Room"],["character","Character"],["pet","Pets"],["events","Events"]].map(([key,label])=>`<button type="button" data-settings-tab="${key}" aria-pressed="${settingsTab===key}">${label}</button>`).join("")}</nav>`;
   const room=()=>group("Room colors",`<div class="row pals compact-palettes">${Object.entries(THEMES).map(([k,t])=>`<button data-set="theme" data-value="${k}" aria-pressed="${state.theme===k}"><span class="chips">${(t.retro?t.ui:[t.wall,t.trim,t.rug,t.curtain]).map(c=>`<i style="background:${c}"></i>`).join("")}</span><span>${t.name}</span></button>`).join("")}</div>`)
     +group("Rug",pick("rug",[["flowers","Flowers"],["hearts","Hearts"],["stripes","Stripes"],["checks","Checks"]],state.rug))
     +group("My corner",pick("corner",[["guitar","Guitar"],["easel","Easel"],["telescope","Telescope"],["none","Empty"]],state.corner)+(state.corner==="none"?"":`<p class="event-note">Click it in your room to ${({guitar:"play a song",easel:"paint something new",telescope:"look outside"})[state.corner]}.</p>`))
     +group("In my mug",pick("drink",[["tea","Tea"],["coffee","Coffee"],["cocoa","Hot cocoa"]],state.drink))
     +`<div class="settings-pair">${group("String lights",pick("lights",[[true,"On"],[false,"Off"]],state.lights))}${group("Signs",pick("labels",[["all","Always show"],["near","Only when close"]],state.labels))}</div>`;
   const character=()=>`<div class="compact-look"><canvas id="mirror" width="24" height="26" role="img" aria-label="Your character"></canvas><div>${settingName("my-name","Your name",state.name)}${group("Hair",pick("look.hair",[["long","Long"],["bob","Bob"],["buns","Buns"],["short","Short"]],l.hair))}</div></div>`
     +group("Hair color",swatches("look.hairColor",HAIR_COLORS))
     +group("Skin",swatches("look.skin",SKIN))
     +group("Outfit",pick("look.outfit",[["overalls","Overalls"],["dress","Dress"],["skirt","Skirt"],["pants","Pants"]],l.outfit))
     +group(l.outfit==="dress"?"Dress color":"Top color",swatches("look.topColor",CLOTHES_COLORS))
     +(l.outfit==="dress"?"":group(({overalls:"Overalls",skirt:"Skirt",pants:"Pants"})[l.outfit]+" color",swatches("look.bottomColor",CLOTHES_COLORS)));
   const events=()=>group("Holiday decorations",pick("season",HOLIDAYS,state.season)+`<p class="event-note">By the calendar decorates your room on the right dates. Choose an event to preview it. Fireworks look best at night.</p>`)
     +group("My birthday",birthdayPicker()+`<p class="event-note">Only the month and day are saved.</p>`)
     +`<div class="row"><button type="button" data-hello>See the welcome card again</button></div>`;
   return ["Customize",tabs+`<div class="settings-content">${({room,character,pet:petSettings,events})[settingsTab]()}</div>`];
 };
 PAGES.window=()=>["Window settings",`<div class="compact-window-settings">${group("Time of day",pick("time",[["auto","Real time"],["day","Day"],["sunset","Sunset"],["night","Night"]],state.time))}${group("Weather",pick("weather",[["clear","Clear"],["rain","Rain"],["snow","Snow"],["petals","Petals"]],state.weather))}</div>`];
 $("panelBody").addEventListener("click",e=>{
   const tab=e.target.closest("[data-settings-tab]");if(!tab)return;
   const next=tab.dataset.settingsTab;if(!["room","character","pet","events"].includes(next))return;
   settingsTab=next;render();$("panelBody").scrollTop=0;
   $("panelBody").querySelector(`[data-settings-tab="${next}"]`)?.focus({preventScroll:true});
 });

 const readSettings=()=>Object.fromEntries(fields.map(k=>[k,structuredClone(state[k])]));
 const applySettings=(value)=>{
   if(!value || typeof value!=="object")return;
   const incoming={};for(const k of fields)if(Object.hasOwn(value,k))incoming[k]=value[k];
   if(!Array.isArray(incoming.pets)&&"pet" in incoming)incoming.pets=null;     // saved before you could have more than one
   load({...state,...incoming});
   state.season=HOLIDAYS.some(([key])=>key===state.season)?state.season:"auto";
   state.birthMonth=Number.isInteger(+state.birthMonth)&&+state.birthMonth>=1&&+state.birthMonth<=12?+state.birthMonth:0;
   state.birthDay=state.birthMonth&&Number.isInteger(+state.birthDay)?Math.max(0,Math.min(+state.birthDay,new Date(2024,state.birthMonth,0).getDate())):0;
   state.met=state.met===true;useColors();checkHolidays();
 };
 const portrait=()=>{
   const c=document.createElement("canvas");c.width=24;c.height=26;
   const ctx=c.getContext("2d"), colors=personColors();
   personArt(state.look,"front",0).forEach((row,y)=>[...row].forEach((ch,x)=>{
     if(colors[ch]!==undefined){const [hex,shade]=COLORS[names[colors[ch]]];ctx.fillStyle=theme.retro?theme.ui[shade]:hex;ctx.fillRect(x+2,y+2,1,1);}
   }));
   return c.toDataURL("image/png");
 };
 const sendSettings=()=>bridge.update(readSettings(),portrait());
 // Keep a single source of truth for planner information; these are just the
 // original drawing's counts for papers on the desk and pins on the corkboard.
 const initialTasks=state.tasks,initialPins=state.pins;
 const refresh=(model=bridge.model())=>{
    if(model.config&&JSON.stringify(readSettings())!==JSON.stringify(model.config)){
      applySettings(model.config);if(panelOpen())render();
    }
    state.tasks=Array.from({length:Math.min(6,Math.max(0,model.tasksLeft||0))},()=>({day:today(),done:false}));
    state.pins=Array.from({length:Math.min(6,Math.max(0,model.pins||0))},()=>({}));
    drawRoom();
 };
 save=function(){
   const projectedTasks=state.tasks,projectedPins=state.pins;
   state.tasks=initialTasks;state.pins=initialPins;
   let result;try{result=originalSave()}finally{state.tasks=projectedTasks;state.pins=projectedPins}
   sendSettings();return result;
 };
 openPanel=function(name){
   const target={desk:"desk",board:"vision",books:"books",clock:"focus"}[name];
   if(target){clearTimeout(hideTalk);clearInterval(typing);$("talk").classList.remove("show");bridge.navigate(target);return}
   originalPanel(name);placePanel();
 };
 function fitEmbedded(){
   const avail=Math.min(innerWidth/W,innerHeight/H);
   if(!Number.isFinite(avail)||avail<=0)return;
   const px=avail;   // fill the whole window, so there's never a frame around the room
   canvas.style.width=W*px+"px";canvas.style.height=H*px+"px";
   $("stage").style.setProperty("--px",px+"px");placePanel();
 }
 addEventListener("resize",fitEmbedded);
 document.fonts?.ready.then(fitEmbedded);
 // ---- drag the little windows around by their top bar ----
 // bridge.panelSpots remembers where you left each one. without a spot, it opens in its usual place
 const panel=$("panel"),bar=panel.querySelector(".top");
 let drag=null;
 function placePanel(){
   const spot=bridge.panelSpots[openName];
   if(!spot||panel.hidden){panel.removeAttribute("style");return}
   const stage=$("stage"),peek=document.body.classList.contains("peek"),edge=4;       // phones only see part of the room
   const from=peek?parseFloat(stage.style.getPropertyValue("--seen-left")):0,wide=peek?parseFloat(stage.style.getPropertyValue("--seen-width")):stage.clientWidth;
   const x=Math.max(edge,Math.min(spot.x,wide-panel.offsetWidth-edge)),y=Math.max(edge,Math.min(spot.y,stage.clientHeight-panel.offsetHeight-edge));
   Object.assign(panel.style,{left:from+x+"px",top:y+"px",right:"auto",bottom:"auto",transform:"none"});
   return {x,y};
 }
 bar.addEventListener("pointerdown",e=>{
   if(e.button||openName==="hello"||e.target.closest("button"))return;
   const peek=document.body.classList.contains("peek"),from=peek?parseFloat($("stage").style.getPropertyValue("--seen-left")):0;
   const box=panel.getBoundingClientRect(),stage=$("stage").getBoundingClientRect();
   drag={name:openName,x:box.left-stage.left-from-e.clientX,y:box.top-stage.top-e.clientY};
   bar.setPointerCapture(e.pointerId);panel.classList.add("dragging");e.preventDefault();
 });
 bar.addEventListener("pointermove",e=>{
   if(!drag||drag.name!==openName)return;
   bridge.panelSpots[openName]={x:drag.x+e.clientX,y:drag.y+e.clientY};
   bridge.panelSpots[openName]=placePanel();
 });
 for(const done of ["pointerup","pointercancel"])bar.addEventListener(done,()=>{drag=null;panel.classList.remove("dragging")});
 new ResizeObserver(()=>{if(!panel.hidden)placePanel()}).observe(panel);              // some pages are taller, so keep it inside the room
 const snapshot=()=>({you:{x:you.x,y:you.y,dir:you.dir,sitting:you.sitting},pets:pets.map(p=>({id:p.id,x:p.x,y:p.y,dir:p.dir,sleeping:p.sleeping,nap:NAP_SPOTS.indexOf(p.nap)})),toys:Object.fromEntries(Object.entries(toys).map(([n,t])=>[n,{x:t.x,y:t.y}]))});
 const restore=memory=>{
   if(!memory)return;
   for(const [obj,stored] of [[you,memory.you],...Object.keys(toys).map(n=>[toys[n],memory.toys?.[n]]),...pets.map(p=>[p,memory.pets?.find(q=>q.id===p.id)])]){
      if(!stored||!Number.isFinite(stored.x)||!Number.isFinite(stored.y))continue;
      obj.x=Math.max(0,Math.min(W,stored.x));obj.y=Math.max(0,Math.min(H,stored.y));
      if(!obj.word)obj.dir=stored.dir;
      if(obj.isPet){obj.sleeping=!!stored.sleeping;obj.nap=obj.sleeping?NAP_SPOTS[stored.nap]||null:null;obj.wait=ticks+(obj.sleeping?1000:120)+obj.n*60}
   }
   you.sitting=!!memory.you?.sitting;you.dir="front";
   clearTimeout(hideTalk);clearInterval(typing);$("talk").classList.remove("show");
 };
 const model=bridge.model();
 if(model.config)applySettings(model.config);
 else applySettings(Object.fromEntries(fields.map(k=>[k,structuredClone(START[k])])));
 restore(model.memory);refresh(model);fitEmbedded();
 // the outer app plays the music, so it doesn't stop when you leave the room
 toggleMusic=function(){const ok=bridge.toggleMusic();playing=bridge.musicOn();return ok};
 playing=bridge.musicOn();
 const setMusic=on=>{playing=on;if(openName==="music")render()};
 // walking up to the record player starts the last record and shows all of them
 useRecordPlayer=function(){
   if(!bridge.musicOn()&&!bridge.toggleMusic())return say("The record player won't start here.");
   openPanel("music");
 };
 const recordPicture=color=>`<svg viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true"><path fill="${theme.retro?theme.ui[0]:"#3a2436"}" d="M3 0h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1v-5h1v-2h2z"/><path fill="${theme.retro?theme.ui[2]:color}" d="M4 3h3v1h1v3h-1v1h-3v-1h-1v-3h1z"/><path fill="${theme.retro?theme.ui[3]:"#fff6ea"}" d="M5 5h1v1h-1z"/><path fill="${theme.retro?theme.ui[1]:"#9b8496"}" d="M2 2h1v1h-1zM1 4h1v1h-1zM8 8h1v1h-1zM9 6h1v1h-1z"/></svg>`;
 PAGES.music=()=>["Record player",`<div class="record-list">${bridge.songs().map(s=>`<button type="button" data-song="${s.key}" aria-pressed="${playing&&s.picked}">${recordPicture(s.color)}<span>${s.name}</span></button>`).join("")}<button type="button" class="record-off" data-song="${playing?"off":"on"}">${playing?"Turn it off":"Turn it on"}</button></div>`];
 $("panelBody").addEventListener("click",e=>{
   const b=e.target.closest("[data-song]");if(!b)return;
   const key=b.dataset.song;
   if(key==="on"||key==="off")bridge.toggleMusic();else bridge.playSong(key);
   const same=["on","off"].includes(key)?".record-off":`[data-song="${key}"]`;       // it was redrawn, so put the keyboard focus back
   $("panelBody").querySelector(same)?.focus({preventScroll:true});
 });
 for(const what of ["click","keydown"])addEventListener(what,e=>{if(e.key==="Enter")bridge.wakeAudio();bridge.wakeSound()},true);      // clicks in the room count too
 canvas.addEventListener("click",e=>{if(["music","corner"].includes(spotAt(...toRoom(e))))bridge.wakeAudio()},true);
 // on phones only part of the room fits on the screen. this keeps the cards inside that part
 const where=()=>({x:you.x,moving:you.moving,panel:panelOpen()});
 const look=(left,width,all)=>{
   document.body.classList.toggle("peek",width<all-2);
   $("stage").style.setProperty("--seen-left",left+"px");$("stage").style.setProperty("--seen-width",width+"px");placePanel();
 };
 window.TinyElsewhereRoom={visit,openPanel,refresh,snapshot,setMusic,where,look,showTips};
 sendSettings();if(!state.met || !model.memory) welcomeRoom();bridge.ready();
})();
