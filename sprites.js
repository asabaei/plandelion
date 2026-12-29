"use strict";
const P=(r,col)=>(x,y,w,h)=>r(x,y,w,h,col);
function ellipse(r,x,y,w,h,color){let cx=(w-1)/2,cy=(h-1)/2;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(((i-cx)/(w/2))**2+((j-cy)/(h/2))**2<=1){r(x+i,y+j,1,1,typeof color==="function"?color(x+i,y+j):color)}}
function pxLine(r,x0,y0,x1,y1,col,thick=1){let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;while(true){r(x0,y0,thick,thick,col);if(x0===x1&&y0===y1)break;let e2=2*err;if(e2>=dy){err+=dy;x0+=sx}if(e2<=dx){err+=dx;y0+=sy}}}
function shapedEllipse(r,x,y,w,h,fill,out,shadow){ellipse(r,x,y,w,h,out);ellipse(r,x+1,y+1,w-2,h-2,(xx,yy)=>shadow&&yy>=y+h-4?shadow:fill)}
function pixelIcon(name){return `<span class="symbol pixel-symbol"><canvas width="28" height="28" data-pixel-icon="${name}" aria-hidden="true"></canvas></span>`}
function drawIcon(canvas,type){const {r}=pixelPainter(canvas),o="#564b48",paper="#f1dfb7",sage="#859b77",rust="#c48169",blue="#7792a3";if(type==="books"){for(const [x,y,w,h,col]of [[4,15,20,8,rust],[6,8,17,7,sage],[8,3,15,6,blue]]){r(x,y,w,h,o);r(x+1,y+1,w-2,h-2,col);r(x+3,y+2,w-4,h-4,paper);r(x+1,y+1,2,h-2,col);r(x+w-3,y+2,1,h-4,"#a99372")}}else if(type==="focus"){r(3,3,22,19,o);r(4,4,20,17,blue);r(5,5,18,9,"#9db4c0");ellipse(r,17,6,5,5,"#ffe3a0");r(5,14,6,6,"#7b8580");r(12,12,7,8,"#677c83");r(19,15,4,5,"#948e79");r(13,4,1,17,o);r(4,12,20,1,o);r(2,21,24,3,o);r(3,21,22,1,"#c8a277")}else if(type==="custom"){
 const gold="#ae7756",cream="#f5dfaa",rose="#bb6e72",shadeRose="#9d545b",glass="#b9d1cf";
 shapedEllipse(r,6,1,16,19,gold,o,"#8c5f48");ellipse(r,8,3,12,15,cream);ellipse(r,10,5,8,11,glass);r(11,6,1,4,"#eaf3dc");r(12,5,3,1,"#eaf3dc");r(16,13,1,2,"#89b3b6");
 r(13,19,3,5,o);r(14,19,1,4,gold);r(10,23,9,3,o);r(11,23,7,2,cream);
 r(5,3,3,2,shadeRose);r(4,4,5,4,shadeRose);r(5,5,3,2,rose);r(9,4,5,4,shadeRose);r(10,5,3,2,rose);r(8,5,2,3,cream);r(6,8,2,3,rose);r(10,8,2,2,shadeRose);
 r(3,20,6,3,o);r(4,20,4,2,rose);r(2,23,2,3,o);r(23,8,1,5,"#e4bd75");r(21,10,5,1,"#f5dfaa");r(24,17,1,3,"#ad8170");r(23,18,3,1,"#e4bd75")
 }else if(type==="pin"){r(5,5,18,19,o);r(6,6,16,17,paper);r(8,9,12,9,blue);r(8,15,12,3,sage);ellipse(r,14,10,4,4,"#f9d99a");r(13,3,3,5,rust);r(11,3,7,2,rust)}else if(type==="goals"){r(6,3,17,23,o);r(7,4,15,21,paper);r(9,7,11,2,sage);for(let y of [12,17,22]){r(9,y,3,2,rust);r(14,y,6,1,o)}}else{r(5,4,19,21,o);r(6,5,17,19,rust);r(8,7,13,15,paper);r(10,10,9,1,o);r(10,14,9,1,o);r(10,18,9,1,o)}}
function drawSprites(){
 if(typeof drawTinyProfile==="function")drawTinyProfile();
 document.querySelectorAll("[data-pixel-icon]").forEach(c=>drawIcon(c,c.dataset.pixelIcon));
}
