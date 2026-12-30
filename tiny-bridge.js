"use strict";
let tinyRoomMemory=null, tinyPendingSpot=null, tinyPortraitImage=null;
function tinyFrame(){return document.getElementById("tinyRoomFrame")}
function tinyRoomAPI(){try{return tinyFrame()?.contentWindow?.TinyElsewhereRoom||null}catch{return null}}
function drawTinyProfile(){
 const c=document.getElementById("profileSprite");
 if(!c||!tinyPortraitImage?.complete||!tinyPortraitImage.naturalWidth)return;
 const ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(tinyPortraitImage,0,0,c.width,c.height);c.style.visibility="visible";
}
function tinyPortrait(src){
 if(typeof src!=="string"||!src.startsWith("data:image/png;base64,"))return;
 if(tinyPortraitImage?.src===src){drawTinyProfile();return}
 const image=new Image();tinyPortraitImage=image;image.onload=drawTinyProfile;image.src=src;
}
function tinyRoomVisit(spot){
 const api=tinyRoomAPI();
 if(!api){tinyPendingSpot=spot;return}
 tinyPendingSpot=null;
 if(spot==="me")api.openPanel("me");else if(spot==="tips")api.showTips();else api.visit(spot);
}
function rememberTinyRoom(){const api=tinyRoomAPI();if(api)tinyRoomMemory=api.snapshot()}
const LittleRoomBridge={
 model(){return {config:state.profile.tinyRoom||null,memory:tinyRoomMemory,tasksLeft:tasksFor(now).filter(t=>!t.done).length,pins:getMonth(period.slice(0,4)).vision.length}},
 update(config,portrait){
   if(!config||typeof config!=="object")return;
   const changed=JSON.stringify(state.profile.tinyRoom)!==JSON.stringify(config);
   if(changed){state.profile.tinyRoom=config;if(config.name?.trim())state.profile.name=config.name.trim();save()}
   applyRoomTheme();
   const profile=document.getElementById("profileName");if(profile)profile.textContent=state.profile.name||"Me";
   if(view==="home"){const heading=document.querySelector("#main h1");if(heading)heading.textContent=homeTitle()}
   tinyPortrait(portrait);
 },
 musicOn:()=>musicOn,
 panelSpots:{},                                                   // where you dragged the little windows in the room
 songs:()=>SONGS.map(([key,name,color])=>({key,name,color,picked:key===pickedSong()})),
 playSong:key=>playSong(key),
 recordAhead(){recordAhead()},
 toggleMusic(){if(musicOn){stopMusic();return true}return startMusic()},
 wakeSound(){wakeSound()},
 playGuitar:()=>playGuitar(),
 stopGuitar(){stopGuitar()},
 ready(){startCamera();if(tinyPendingSpot)tinyRoomVisit(tinyPendingSpot);else drawTinyProfile()},
 navigate(target){if(["desk","vision","books","focus"].includes(target))go(target)}
};
window.LittleRoomBridge=LittleRoomBridge;
document.addEventListener("click",e=>{const b=e.target.closest("button[data-tiny-spot]");if(b)tinyRoomVisit(b.dataset.tinySpot)});

// ---- the camera on phones: the room is wider than the screen, so the view follows your character ----
let cameraFrame=0, cameraX=null, cameraSeen="";
function startCamera(){
 cancelAnimationFrame(cameraFrame);cameraX=null;cameraSeen="";
 cameraFrame=requestAnimationFrame(moveCamera);
}
function moveCamera(){
 const box=document.getElementById("liveRoom"), api=tinyRoomAPI();
 if(view!=="home"||!box||!api)return;
 const all=box.scrollWidth, seen=box.clientWidth, me=api.where();
 const middle=Math.max(0,Math.min(all-seen,me.x/192*all-seen/2));
 if(cameraX===null)box.scrollLeft=cameraX=middle;                 // start on your character
 else if(me.moving){cameraX+=(middle-cameraX)*.08;box.scrollLeft=cameraX}
 else cameraX=box.scrollLeft;                                     // you swiped, so stay there
 box.classList.toggle("hold",me.panel);
 const now=[box.scrollLeft,seen,all].join();
 if(now!==cameraSeen){cameraSeen=now;api.look(box.scrollLeft,seen,all)}
 cameraFrame=requestAnimationFrame(moveCamera);
}
