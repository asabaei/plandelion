"use strict";
const themeKey=()=>["rosewood","loft","juniper"].includes(state.profile.roomTheme)?state.profile.roomTheme:"rosewood";
const reducedMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const seasonalNames={spring:"Spring",summer:"Summer",autumn:"Autumn",winter:"Winter"};
function activeSeason(){if(seasonalNames[state.profile.season])return state.profile.season;let m=new Date().getMonth();return m>=2&&m<=4?"spring":m>=5&&m<=7?"summer":m>=8&&m<=10?"autumn":"winter"}
function lightMode(){if(["day","golden","night"].includes(state.profile.lighting))return state.profile.lighting;let h=new Date().getHours();return h>=7&&h<16?"day":h>=16&&h<20?"golden":"night"}
function weatherMode(){if(["clear","rain","snow"].includes(state.profile.weather))return state.profile.weather;return activeSeason()==="winter"?"snow":activeSeason()==="spring"?"rain":"clear"}
function applyRoomTheme(){
 const selected=state.profile.tinyRoom?.theme;
 const key=["rose","sage","sky","lilac","butter","mint","mono"].includes(selected)?selected:"rose";
 document.body.dataset.room="tiny-"+key;
 document.documentElement.style.colorScheme="light";
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=getComputedStyle(document.body).getPropertyValue("--header").trim();
}
function selectEnvironment(key,label,options){return `<label class="env-field"><span>${label}</span><select data-environment="${key}" aria-label="${label}">${options.map(([v,t])=>`<option value="${v}" ${state.profile[key]===v?"selected":""}>${t}</option>`).join("")}</select></label>`}
function roomControls(){return `<div class="room-toolbar tiny-controls"><div class="room-toolbar-main"><div class="room-toolbar-buttons"><button class="small-control" data-tiny-spot="window">Window</button><button class="small-control" data-tiny-spot="lamp">Lamp</button><button class="small-control" data-tiny-spot="music">Music</button><button class="small-control tiny-customize" data-tiny-spot="me">Customize</button><button class="small-control" data-tiny-spot="tips">Tips</button></div></div></div>`}
function roomScene(){return `<div id="liveRoom" class="tiny-embedded-room"><iframe id="tinyRoomFrame" title="My little room — Plandelion" src="tiny/index.html?v=40" allow="autoplay" aria-label="Plandelion pixel room"></iframe></div>`}
function roomFooter(){return `<div class="room-footer"><span>Click a sign, the clock, the armchair, the mug, the toys, your pets or the corner by the bookshelf. Walk with the arrow keys, press Enter to use things. Tips shows you everything.</span><span class="phone-tip">Tap anything with an arrow. Swipe to look around.</span></div>`}
function rgb(hex){let n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function shade(hex,amount){return "#"+rgb(hex).map(v=>Math.max(0,Math.min(255,Math.round(v+amount))).toString(16).padStart(2,"0")).join("")}
function pixelPainter(canvas){let c=canvas.getContext("2d");c.imageSmoothingEnabled=false;c.clearRect(0,0,canvas.width,canvas.height);const r=(x,y,w,h,col)=>{if(typeof h==="string"&&col===undefined){col=h;h=1}c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};const rows=(x,y,lines,col)=>{lines.forEach((line,j)=>{line.split("").forEach((v,i)=>{if(v!=="."&&v!==" ")r(x+i,y+j,1,1,col)})})};return {c,r,rows}}

// Real room-window controls, with a CSS full-viewport fallback for embedded sites.
let roomWindowMode="normal",nativeRoomFullscreen=false;
function windowControls(){return `<div class="window-controls"><button class="window-dot close-dot" data-action="window-close" aria-label="Close room window" title="Close room / return to desk"><span>×</span></button><button class="window-dot min-dot" data-action="window-minimize" aria-label="Minimize or restore room" title="Minimize room"><span>−</span></button><button class="window-dot max-dot" data-action="window-expand" aria-label="Expand room" title="Expand room"><span>⤢</span></button></div>`}
function syncWindowMode(){const w=$("#roomWindow");if(!w)return;w.classList.toggle("expanded-room",roomWindowMode==="expanded");w.classList.toggle("minimized-room",roomWindowMode==="minimized");document.body.classList.toggle("room-expanded-body",roomWindowMode==="expanded");const btn=w.querySelector('[data-action="window-expand"]');if(btn){btn.setAttribute("aria-label",roomWindowMode==="expanded"?"Restore room size":"Expand room");btn.title=roomWindowMode==="expanded"?"Restore room size":"Expand room"}}
function setWindowMode(mode){let w=$("#roomWindow");if(!w)return;roomWindowMode=mode;syncWindowMode();if(mode==="expanded"){if(w.requestFullscreen){try{w.requestFullscreen().then(()=>{nativeRoomFullscreen=true}).catch(()=>{})}catch{}}}else if(document.fullscreenElement===w){document.exitFullscreen?.().catch(()=>{});nativeRoomFullscreen=false}}
document.addEventListener("fullscreenchange",()=>{if(nativeRoomFullscreen&&!document.fullscreenElement){nativeRoomFullscreen=false;roomWindowMode="normal";syncWindowMode()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&view==="home"&&roomWindowMode==="expanded"&&!document.fullscreenElement){setWindowMode("normal")}});
