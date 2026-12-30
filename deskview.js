"use strict";
/* The desk view, drawn in code one pixel at a time (no picture files).
   It works like the room: a 192 x 128 grid of color names gets turned into real
   colors at the end, so it can follow your room colors, the time of day and the lamp. */
const DeskView = (() => {
  const W = 192, H = 128, LAMP = [150, 92];
  const GLASS = { left: 36, top: 8, right: 156, bottom: 64 };
  const PLANT_X = 66, SILL = 69;

  // the same themes as the room
  const THEMES = {
    rose: { wall: "#efb0a7", dots: "#f9cfc2", trim: "#a65c5c", trimHi: "#d68b81", curtain: "#fff0da", curtainLine: "#eec9a5", soft: "#ab8ac0" },
    sage: { wall: "#b7cda2", dots: "#d5e3c1", trim: "#67855a", trimHi: "#94b080", curtain: "#fff5dd", curtainLine: "#e6cfa2", soft: "#e9b56d" },
    sky: { wall: "#a6cde2", dots: "#cbe5f0", trim: "#5680a5", trimHi: "#86aecb", curtain: "#ffffff", curtainLine: "#d5e4ee", soft: "#f1a690" },
    lilac: { wall: "#cab4e4", dots: "#e3d5f4", trim: "#8064a7", trimHi: "#a98fcc", curtain: "#fff4e8", curtainLine: "#ecd2d8", soft: "#8fc3aa" },
    butter: { wall: "#f5d78c", dots: "#fdebc0", trim: "#bb8441", trimHi: "#dda95d", curtain: "#fffaf0", curtainLine: "#f0cfa6", soft: "#da7a6e" },
    mint: { retro: ["#23324a", "#4f8a7a", "#a5d3a0", "#f1fbdc"] },
    mono: { retro: ["#232323", "#6b6b6b", "#b1b1ab", "#f4f4ee"] }
  };
  // name: [color, which of the 4 retro shades it becomes, 1 if it glows at night]
  const COLORS = {
    line: ["#3a2436", 0], white: ["#fffaf0", 3], paper: ["#fff3dc", 3], ink: ["#a98f8a", 1],
    woodHi: ["#e8b277", 3], wood: ["#c07c48", 2], woodDk: ["#8a4f34", 1], grain: ["#d99f64", 2], shadow: ["#bd7d4b", 2],
    plastic: ["#e4d5c0", 2], plasticHi: ["#f6ebd9", 3], plasticDk: ["#bda58f", 1],
    screen: ["#c5eee8", 3, 1], code1: ["#4a86a8", 1, 1], code2: ["#7fc2cc", 2, 1], code3: ["#e2506a", 1, 1],
    mug: ["#e9806c", 2], mugHi: ["#f7a891", 3], mugDk: ["#bd5b50", 1], tea: ["#c9793f", 1], coffee: ["#6d4433", 0], cocoa: ["#97604a", 1], steam: ["#fffaf0", 3],
    day: ["#a5dcf3", 3, 1], cloud: ["#ffffff", 2, 1], dusk1: ["#e5798a", 2, 1], dusk2: ["#f6a27a", 2, 1], dusk3: ["#fccf8e", 2, 1], sun: ["#fff3b8", 3, 1],
    night: ["#232c5a", 0, 1], moon: ["#fff3c4", 3, 1], star: ["#cfd9ff", 2, 1],
    farDay: ["#a3d7a4", 2, 1], farDusk: ["#ad5f7d", 1, 1], farNight: ["#2e3a6b", 1, 1], hillDay: ["#74b277", 1, 1], hillDusk: ["#7a4a72", 1, 1], hillNight: ["#3a4a7a", 1, 1],
    treeDay: ["#4c8d58", 1, 1], treeDusk: ["#5b3a63", 0, 1], treeNight: ["#2a3560", 0, 1], house: ["#fff0dc", 3, 1], houseDusk: ["#e9a58f", 2, 1], houseNight: ["#54609a", 2, 1], roof: ["#c8605a", 1, 1], roofNight: ["#39315f", 0, 1], glow: ["#ffd977", 3, 1],
    rain: ["#e2f1ff", 3, 1], rainDay: ["#5a93c4", 1, 1], snowDay: ["#ffffff", 2, 1], petal: ["#f58fb0", 1, 1], petal2: ["#ffc4d4", 3, 1],
    shadeOn: ["#ffdf94", 3, 1], shadeOnLine: ["#f2ae5a", 2, 1], shadeOff: ["#dcbb8c", 2], shadeOffLine: ["#b58e62", 1], brass: ["#d9a441", 2], brassDk: ["#a06f2c", 1],
    b0: ["#c84f52", 1], b1: ["#eec45a", 3], b2: ["#489797", 2], b3: ["#916db3", 1], stripe: ["#ffeccb", 3], pencil: ["#ffd04f", 3], eraser: ["#f08d95", 2],
    leaf: ["#6fae55", 2], leafDk: ["#4a8448", 1], stem: ["#8cc063", 2], bud: ["#94c565", 2],
    yellow: ["#ffd63f", 3], gold: ["#f3a72c", 2], pale: ["#fff2a0", 3], fluff: ["#ffffff", 3], fluffDk: ["#d9d6ee", 2], seed: ["#8a6a55", 1],
    pot: ["#d57b51", 2], potHi: ["#f0aa80", 3], potDk: ["#a9573d", 1], soil: ["#5a3838", 0],
    lightRed: ["#ff6b64", 2, 1], lightGreen: ["#7fdc84", 3, 1], lightBlue: ["#6fb2ff", 2, 1], bulb: ["#ffe27c", 3, 1],
    // these change with your room colors and your pet
    wall: ["#fff", 2], dots: ["#fff", 3], trim: ["#fff", 1], trimHi: ["#fff", 3], curtain: ["#fff", 3], curtainLine: ["#fff", 2], soft: ["#fff", 1],
    fur: ["#fff", 3], fur2: ["#fff", 1], fur3: ["#fff", 1], furLight: ["#fff", 3], ear: ["#f2a0a0", 2], nose: ["#e78088", 1], dogNose: ["#3a2436", 0]
  };
  const names = Object.keys(COLORS), C = {};
  names.forEach((n, i) => C[n] = i);
  const CLEAR = 255;      // a see-through pixel
  const grid = new Uint8Array(W * H), light = new Uint8Array(W * H);   // light: 1 = lit by the lamp, 2 = in the dark, 3 = a little moonlight
  const small = document.createElement("canvas");
  small.width = W; small.height = H;
  const smallCtx = small.getContext("2d"), picture = smallCtx.createImageData(W, H);
  const toRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  // ---- tiny drawing tools ----
  let marking = 0;
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) { grid[y * W + x] = c; light[y * W + x] = marking; } }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c); }
  function frame(x, y, w, h, line, fill) { rect(x, y, w, h, line); rect(x + 1, y + 1, w - 2, h - 2, fill); }
  function round(x, y, w, h, line, fill) { rect(x + 1, y, w - 2, h, line); rect(x, y + 1, w, h - 2, line); rect(x + 1, y + 1, w - 2, h - 2, fill); }
  function ball(x, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r + .3) dot(x + i, y + j, c); }
  function art(rows, x, y, colors, flip) { rows.forEach((row, j) => [...row].forEach((ch, i) => { const c = colors[ch]; if (c !== undefined) dot(x + (flip ? row.length - 1 - i : i), y + j, c); })); }

  // ---- sprites: one letter = one pixel ----
  const CAT = [
    "............oooooo......",
    ".........ooocCccCcoo....",
    "........occccCccCcccoo..",
    ".oo....oooccccCccCcccco.",
    "oppoooopcoccccccccccccCo",
    "occccccccoccccccccccccco",
    "occccccccoccccccccccccCo",
    "ocooccoocooccccccccccCCo",
    "occcnncccocccccccooooCCo",
    ".occccccooccccooocCcCcCo",
    "..oooooooooooocCcCcCccoo",
    "..ocCcCcCcCccccCccooo...",
    "...ooooooooooooooo......"];
  const DOG = [
    ".................ooooooo......",
    "....ooooooo....oocccccccoo....",
    "..oocccccccoo..ccccccccccco...",
    ".odocccccccodo.ccccccccccccoo.",
    "oddocccccccoddoccccccccccccoco",
    "oddocoocoocoddoccccccccccccoco",
    "oddocccccccoddoccccccccccccoco",
    ".oocccnnncccoo.cccccccccccccoo",
    "..occccnccccoo.cccccccccccco..",
    ".ooocccccccoooccccoooooccccco.",
    "occcooooooocccoccccoccccoccco.",
    ".ooooooooooooooooooooooooooo.."];
  const LEAF_BIG = ["..oo.......", ".oggoo.oo..", "oggggooggo.", ".oogGgggGgo", "...ooGoGggg", "......o.ooo"];
  const LEAF_SMALL = [".oo....", "oggooo.", ".ogGggo", "..oooGg"];
  const SPROUT = [".ooo..ooo.", "ogggooggGo", ".oggggGGo.", "..oogGoo.."];
  const BUD = ["...oo...", "..obbo..", ".obbGbo.", ".obGbbo.", "oobbGboo", "oGobboGo", ".oooooo."];
  const BUD_OPEN = ["..oyyo..", ".oypyyo.", "oyyyygyo", "obyybgbo", "obGbbGbo", ".obbGbo.", "oGoooooG"];

  // ---- outside ----
  function drawOutside(o, t, box = GLASS) {
    const { left, top, right, bottom } = box, w = right - left, h = bottom - top, night = o.light === "night", dusk = o.light === "golden";
    rect(left, top, w, h, night ? C.night : dusk ? C.dusk2 : C.day);
    const inside = (x, y, c) => { if (x >= left && x < right && y >= top && y < bottom) dot(x, y, c); };
    if (dusk) {
      rect(left, top, w, 16, C.dusk1);
      for (let x = left; x < right; x++) { if (x % 2) dot(x, top + 16, C.dusk1); if (x % 2 === 0) dot(x, top + 33, C.dusk3); }
      rect(left, top + 34, w, 22, C.dusk3);
      ball(116, 45, 8, C.sun);
    }
    if (night) {
      ball(138, 19, 5, C.moon); ball(135, 17, 5, C.night);
      for (let i = 0; i < 26; i++) if ((Math.floor(t / 420) + i * 3) % 7) inside(left + (i * 37) % w, top + 1 + (i * 13) % 34, C.star);
    }
    // clouds drift by
    if (!night) for (const [cx, cy, big] of [[0, 14, 1], [58, 21, 0], [104, 12, 1]]) {
      const x = left - 20 + (cx + t / 900) % (w + 34);
      for (const [a, b, long] of big ? [[6, 0, 7], [3, 1, 14], [1, 2, 20], [0, 3, 23], [2, 4, 18]] : [[4, 0, 5], [1, 1, 12], [0, 2, 15]]) for (let i = 0; i < long; i++) inside(Math.round(x) + a + i, cy + b, dusk ? C.dusk3 : C.cloud);
    }
    const pick = (a, b, c) => night ? c : dusk ? b : a;
    const far = pick(C.farDay, C.farDusk, C.farNight), hill = pick(C.hillDay, C.hillDusk, C.hillNight), tree = pick(C.treeDay, C.treeDusk, C.treeNight);
    const roll = box.roll || 0;    // a different bit of hill for each goal
    const farTop = x => Math.round(51 - 5 * Math.sin((x + roll - 20) * .045) - 2 * Math.sin((x + roll) * .13)), hillTop = x => Math.round(Math.min(bottom - 3, 57 - 3 * Math.sin((x + roll) * .06 + 2)));
    for (let x = left; x < right; x++) rect(x, farTop(x), 1, bottom - farTop(x), far);
    // little houses on the far hill
    for (const [x, big] of box.houses || [[42, 0], [80, 1]]) {
      const y = farTop(x + 3) + 2, hw = big ? 9 : 7, hh = big ? 6 : 5;
      rect(x, y - hh, hw, hh, pick(C.house, C.houseDusk, C.houseNight));
      for (let j = 0; j < 4; j++) rect(x - 1 + j, y - hh - 1 - j, hw + 2 - j * 2, 1, night ? C.roofNight : C.roof);
      rect(x + 2, y - hh + 2, 2, 2, night || dusk ? C.glow : C.code1);
      if (big) rect(x + 5, y - hh + 2, 2, 4, night ? C.roofNight : C.woodDk);
    }
    for (let x = left; x < right; x++) rect(x, hillTop(x), 1, bottom - hillTop(x), hill);
    for (const [x, r] of [[40, 3], [87, 3], [92, 4], [147, 4], [152, 3], [118, 2]]) { const y = hillTop(x); rect(x, y - r, 1, r + 1, tree); ball(x, y - r - 1, r, tree); }
    // weather
    const move = o.still ? 0 : t / 1000;
    for (let i = 0; i < (o.weather === "rain" ? 46 : 30); i++) {
      const x = left + (i * 29) % w, y0 = i * 17;
      if (o.weather === "rain") { const y = top + (y0 + move * 46) % h; inside(x, y, night ? C.rain : C.rainDay); inside(x, y + 1, night ? C.rain : C.rainDay); }
      if (o.weather === "snow") inside(left + (x - left + Math.sin(move * 1.4 + i) * 3 + w) % w, top + (y0 + move * 7) % h, night ? C.rain : C.snowDay);
      if (o.weather === "petals" && i < 16) { const px = left + (x - left + move * 6) % w, py = top + (y0 + move * 5) % h; inside(px, py, C.petal); inside(px + 1, py, C.petal2); }
    }
  }

  // ---- the window, curtains and wall ----
  function drawWall(o, t) {
    rect(0, 0, W, 86, C.wall);
    for (let y = 6; y < 80; y += 8) for (let x = y % 16 === 6 ? 4 : 8; x < W; x += 8) { dot(x, y, C.dots); dot(x - 1, y + 1, C.dots); dot(x + 1, y + 1, C.dots); }
    rect(0, 0, W, 2, C.trim);
    const { left, top, right, bottom } = GLASS;
    frame(left - 4, top - 4, right - left + 8, bottom - top + 8, C.line, C.white);
    drawOutside(o, t);
    const mid = (left + right) / 2;
    rect(mid - 2, top, 3, bottom - top, C.white); rect(mid + 1, top, 1, bottom - top, C.line);
    rect(left, 25, right - left, 3, C.white); rect(left, 28, right - left, 1, C.line);
    // curtains
    rect(16, 3, 160, 2, C.woodDk); rect(16, 5, 160, 1, C.line); round(13, 1, 5, 6, C.line, C.wood); round(174, 1, 5, 6, C.line, C.wood);
    for (let y = 6; y < 66; y++) {
      const wide = Math.round(y < 44 ? 25 - ((y - 6) / 38) ** 2 * 14 : 11 + (y - 44) * .28);
      for (let i = 0; i < wide; i++) { const c = i === wide - 1 || i === 0 ? C.line : (i + (y >> 4)) % 5 === 2 ? C.curtainLine : C.curtain; dot(18 + i, y, c); dot(173 - i, y, c); }
    }
    rect(18, 43, 12, 3, C.trim); rect(162, 43, 12, 3, C.trim); rect(18, 43, 12, 1, C.trimHi); rect(162, 43, 12, 1, C.trimHi);
    // string lights along the top
    if (o.strings) for (let x = 20; x < 172; x++) {
      const y = 7 + Math.round(4 * Math.sin((x - 20) % 38 / 38 * Math.PI)); dot(x, y, C.line);
      if ((x - 20) % 9 === 5) { const on = o.still || (Math.floor(t / 700) + x) % 4; rect(x, y + 1, 2, 2, on ? [C.lightRed, C.bulb, C.lightGreen, C.lightBlue][((x - 20) / 9 | 0) % 4] : C.gold); }
    }
    // window sill
    rect(14, 66, 164, 7, C.line); rect(15, 67, 162, 3, C.woodHi); rect(15, 70, 162, 2, C.wood);
  }

  // ---- everything on the desk ----
  function drawMug(o, t) {
    rect(129, 108, 14, 2, C.shadow);
    round(138, 97, 6, 8, C.line, C.woodHi); round(128, 94, 12, 14, C.line, C.mug); rect(129, 96, 1, 10, C.mugHi); rect(138, 97, 1, 9, C.mugDk); rect(129, 95, 10, 1, C[o.drink] ?? C.tea);
    art(["h.h", "hhh", ".h."], 132, 100, { h: C.stripe });
    if (!o.still) { const s = Math.floor(t / 500) % 2; for (const [x, y] of [[131 + s, 91], [131 - s, 89], [132 + s, 87], [136 - s, 91], [136 + s, 89]]) dot(x, y, C.steam); }
  }
  function drawBooks() {
    [[146, 107, 34, C.b2], [149, 101, 30, C.b1], [147, 95, 31, C.b3]].forEach(([x, y, long, c]) => { round(x, y, long, 7, C.line, c); rect(x + 3, y + 1, 2, 5, C.stripe); rect(x + long - 6, y + 1, 1, 5, C.stripe); });
  }
  function drawDesk(o, t) {
    rect(0, 86, W, 1, C.line); rect(0, 87, W, 32, C.woodHi);
    for (const [y, shift] of [[94, 20], [102, 70], [110, 0]]) { for (let x = 0; x < W; x++) if ((x + shift) % 64 > 6) dot(x, y, C.grain); }
    for (const [x, y] of [[30, 98], [120, 106], [64, 114], [172, 90]]) rect(x, y, 7, 1, C.grain);
    rect(0, 119, W, 1, C.line); rect(0, 120, W, 8, C.wood); rect(0, 120, W, 1, C.woodHi);
    // computer. a new line of code shows up as you go
    rect(9, 93, 43, 2, C.shadow);
    round(20, 86, 20, 8, C.line, C.plasticDk);
    round(9, 54, 42, 34, C.line, C.plastic); rect(10, 55, 40, 1, C.plasticHi); rect(10, 84, 40, 3, C.plasticDk); dot(46, 85, C.lightGreen); dot(47, 85, C.lightGreen);
    frame(13, 58, 34, 24, C.line, C.screen);
    const lines = [[0, 9, 1], [3, 15, 2], [3, 11, 3], [6, 17, 2], [6, 9, 1], [3, 13, 2], [0, 6, 3]], shown = 2 + Math.floor(o.progress * 5.4);
    lines.slice(0, shown).forEach(([a, long, c], i) => rect(16 + a, 60 + i * 3, long, 1, C["code" + c]));
    if (!o.still && Math.floor(t / 600) % 2) rect(16 + (lines[shown]?.[0] || 0), 59 + shown * 3, 2, 2, C.code1);
    // keyboard
    round(6, 98, 48, 12, C.line, C.plastic); rect(7, 108, 46, 1, C.plasticDk);
    for (let r = 0; r < 3; r++) for (let x = 9 + r; x < 50; x += 4) { rect(x, 100 + r * 3, 3, 2, C.plasticHi); }
    rect(20, 106, 18, 2, C.plasticHi);
    // pencil cup
    rect(59, 77, 2, 12, C.line); rect(60, 76, 2, 12, C.pencil); rect(63, 74, 2, 14, C.b2); rect(65, 78, 2, 10, C.eraser); rect(63, 73, 2, 1, C.line); rect(60, 75, 2, 1, C.line); rect(65, 77, 2, 1, C.line);
    round(57, 84, 12, 13, C.line, C.soft); rect(58, 88, 10, 2, C.stripe);
    // notebook. the page fills up while you study
    rect(77, 116, 46, 1, C.shadow);
    round(74, 95, 50, 21, C.line, C.b0); rect(76, 96, 22, 18, C.paper); rect(100, 96, 22, 18, C.paper); rect(98, 95, 2, 20, C.ink); rect(99, 95, 1, 20, C.line);
    rect(76, 113, 22, 1, C.ink); rect(100, 113, 22, 1, C.ink);
    const written = o.progress * 10;
    for (let i = 0; i < 10; i++) { const x = i < 5 ? 78 : 102, y = 98 + (i % 5) * 3, long = [17, 14, 17, 11, 15][i % 5], part = Math.max(0, Math.min(1, written - i)); rect(x, y, long, 1, C.curtainLine); rect(x, y, Math.round(long * part), 1, C.ink); }
    // the pencil writes when the timer is running
    const at = Math.min(9, Math.floor(written)), wiggle = o.running && !o.still ? Math.floor(t / 180) % 2 : 0;
    const px = o.running ? (at < 5 ? 78 : 102) + Math.round([17, 14, 17, 11, 15][at % 5] * (written - at)) : 112, py = o.running ? 98 + (at % 5) * 3 - wiggle : 110;
    for (let i = 0; i < 10; i++) { const x = px + i, y = py - i; rect(x, y - 1, 3, 1, C.line); rect(x, y, 2, 1, i < 2 ? C.line : i > 7 ? C.eraser : C.pencil); dot(x + 2, y, C.line); }
    drawMug(o, t);
    // books and the lamp
    drawBooks();
    rect(156, 93, 20, 3, C.line); rect(157, 93, 18, 1, C.brass); rect(157, 94, 18, 1, C.brassDk);
    rect(164, 68, 4, 26, C.line); rect(165, 68, 1, 25, C.brass); rect(166, 68, 1, 25, C.brassDk);
    for (let j = 0; j < 17; j++) { const w = 9 + Math.round(j * .62), x = 166 - w; rect(x - 1, 52 + j, w * 2 + 2, 1, C.line); if (j && j < 16) { rect(x, 52 + j, w * 2, 1, o.lamp ? C.shadeOn : C.shadeOff); for (let i = 4; i < w * 2; i += 7) dot(x + i, 52 + j, o.lamp ? C.shadeOnLine : C.shadeOffLine); } }
    if (o.lamp) rect(161, 69, 10, 1, C.bulb);
  }
  function drawPet(o, t) {
    if (!o.pet) return;
    const cat = o.pet.kind === "cat", rows = coatRows(o.pet.kind, o.pet.coat, "desk", cat ? CAT : DOG), x = cat ? 112 : 106, breath = !o.still && Math.floor(t / 1300) % 2;
    marking = Math.hypot(x + 12 - LAMP[0], 62 - LAMP[1]) < 52 && o.lamp ? 1 : 3;
    const colors = { o: C.line, c: C.fur, C: C.fur2, d: C.fur2, x: C.fur3, w: C.furLight, p: C.ear, n: cat ? C.nose : C.dogNose }, y = SILL - rows.length;
    // breathing: the back goes up one pixel, the face stays still
    if (breath) art(rows.slice(0, 4).map(r => ".".repeat(16) + r.slice(16)), x, y - 1, colors);
    art(rows, x, y, colors);
    if (breath) art([".".repeat(16) + rows[1].slice(16).replace(/o/g, "c")], x, y, colors);
    if (!o.still) {
      const k = Math.floor(t / 90) % 60, z = (zx, zy) => { art(["wwww", "..w.", ".w..", "wwww"], zx, zy, { w: o.light === "night" ? C.white : C.line }); };
      if (k < 40) z(x + 1 - (k >> 4), y - 5 - (k >> 3));
    }
    marking = 0;
  }

  // ---- the dandelion. grown: 0 is a sprout, 1 is a puffball ----
  const greens = () => ({ o: C.line, g: C.leaf, G: C.leafDk, b: C.bud, y: C.yellow, p: C.pale });
  function drawFlower(cx, cy, size) {
    for (let j = -size - 1; j <= size + 1; j++) for (let i = -size - 1; i <= size + 1; i++) {
      const far = Math.hypot(i, j * 1.1), edge = size + (Math.round(Math.atan2(j, i) * 12 / Math.PI) % 2 ? -1 : .3);
      if (far > edge + 1) continue;
      // layers of thin petals: a dark gap between some of them, lighter in the middle
      const slice = Math.round(Math.atan2(j, i) * 10 / Math.PI), ring = far / size;
      const c = ring > .62 ? (slice % 2 ? "gold" : "yellow") : ring > .36 ? (slice % 2 ? "yellow" : "pale") : (i + j + 40) % 2 ? "gold" : "yellow";
      dot(cx + i, cy + j, far > edge ? C.line : C[c]);
    }
  }
  function drawPuff(cx, cy) {
    for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) {
      const far = Math.hypot(i, j), even = (i + j + 40) % 2 === 0;
      if (far > 9.2) continue;
      if (far > 7.7) { if (even) dot(cx + i, cy + j, C.fluff); }
      else if (far > 6.6) dot(cx + i, cy + j, even ? C.fluff : C.fluffDk);
      else if (far < 1.6) dot(cx + i, cy + j, C.seed);
      else dot(cx + i, cy + j, i === 0 || j === 0 || Math.abs(i) === Math.abs(j) ? C.fluffDk : C.fluff);
    }
  }
  function drawPlant(x, floor, grown, wind) {
    marking = 3;
    const empty = grown === null, base = floor - 13, tall = empty ? 0 : Math.round(3 + 27 * (1 - (1 - Math.min(1, grown / .8)) ** 1.6)), bend = j => Math.round(wind * (j / 30) ** 2 + (tall > 14 ? Math.sin(j / 9) * .8 : 0));
    for (let j = 0; j < tall; j++) { dot(x + bend(j) - 1, base - j, C.stem); dot(x + bend(j), base - j, C.leafDk); }
    const cx = x + bend(tall), cy = base - tall, g = greens();
    if (empty) { /* only soil */ }
    else {
    if (grown > .3) { art(LEAF_BIG, x - 12, base - 5, g); art(LEAF_BIG, x + 1, base - 5, g, true); }
    else if (grown > .12) { art(LEAF_SMALL, x - 8, base - 3, g); art(LEAF_SMALL, x + 1, base - 3, g, true); }
    if (grown < .3) art(SPROUT, cx - 5, cy - 3, g);
    else if (grown < .55) art(BUD, cx - 4, cy - 5, g);
    else if (grown < .7) art(BUD_OPEN, cx - 4, cy - 5, g);
    else if (grown < 1) { rect(cx - 3, cy + (grown < .8 ? 2 : 4), 6, 2, C.leafDk); drawFlower(cx, cy - 3, grown < .8 ? 5 : 7); }
    else drawPuff(cx, cy - 5);
    }
    // pot
    rect(x - 8, floor - 9, 16, 9, C.line); rect(x - 7, floor - 9, 14, 8, C.pot); rect(x + 4, floor - 9, 3, 8, C.potDk); rect(x - 6, floor - 8, 1, 6, C.potHi); rect(x - 7, floor - 5, 14, 2, C.stripe);
    round(x - 10, floor - 14, 20, 6, C.line, C.pot); rect(x - 9, floor - 13, 18, 1, C.potHi); rect(x + 5, floor - 12, 4, 3, C.potDk); rect(x - 7, floor - 14, 14, 1, C.soil);
    marking = 0;
    return [cx, cy - 5];
  }
  // seeds blow away: a big puff at first, then one now and then
  function drawSeeds(x, y, t, since) {
    marking = 3;
    const seed = (life, i, speed) => {
      const sx = Math.round(x + life * speed + Math.sin(life * 3 + i) * 2), sy = Math.round(y - life * (1.5 + i % 5) + Math.sin(life * 2 + i * 2) * 3 + (i % 7) - 3);
      if (sx > 188 || sy < 1) return;
      dot(sx - 1, sy, C.fluff); dot(sx + 1, sy, C.fluff); dot(sx, sy - 1, C.fluff); dot(sx, sy + 1, C.fluffDk); dot(sx, sy + 2, C.seed);
    };
    if (since > 300 && since < 12000) for (let i = 0; i < 22; i++) { const life = (since - 300 - i * 90) / 1000; if (life > 0) seed(life, i, 9 + i % 6 * 4); }
    if (since > 7000) for (let i = 0; i < 2; i++) seed((t / 1000 + i * 5) % 10, i * 3, 12);
    marking = 0;
  }

  // ---- turn color names into real pixels, with the same hard lamp light as the room ----
  function show(canvas, o, wide = W, tall = H) {
    const theme = THEMES[o.theme] || THEMES.rose, out = picture.data;
    if (!theme.retro) for (const k in theme) COLORS[k][0] = theme[k];
    if (o.pet) {
      const [main, second, third, light] = coatColors(o.pet.kind, o.pet.coat);
      COLORS.fur[0] = main; COLORS.fur2[0] = second; COLORS.fur3[0] = third; COLORS.furLight[0] = light;
    }
    const paint = names.map(n => toRgb(COLORS[n][0])), retro = theme.retro?.map(toRgb), night = o.light === "night", dusk = o.light === "golden";
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, n = grid[i];
      if (n === CLEAR) { out[i * 4 + 3] = 0; continue; }
      const [, shade, glows] = COLORS[names[n]], far = Math.hypot(x - LAMP[0], (y - LAMP[1]) * 1.05), check = (x + y) % 2 === 0;
      const lit = o.lamp && (light[i] ? light[i] === 1 : far < 50 || far < 58 && check);
      let r, g, b;
      if (retro) { let k = shade; if (night && !lit && !glows && k && light[i] !== 3) k--; [r, g, b] = retro[k]; }
      else {
        [r, g, b] = paint[n];
        if (!glows && night) { if (lit) { const k = far < 28 ? 1.06 : 1; r *= 1.04 * k; g *= .93 * k; b *= .78; } else if (light[i] === 3) { r *= .8; g *= .83; b *= .96; } else { r *= .48; g *= .46; b *= .72; } }
        else if (!glows && dusk) { r *= 1.03; g *= .92; b *= .86; }
      }
      out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = 255;
    }
    const c = canvas.getContext("2d"), left = o.left || 0, top = o.top || 0;
    // same size, so paint straight onto it. (goals have lots of little canvases, and Safari
    // mixes them up if they all get copied from the same hidden one)
    if (canvas.width === wide && canvas.height === tall) return c.putImageData(picture, -left, -top, left, top, wide, tall);
    smallCtx.putImageData(picture, 0, 0);
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(small, left, top, wide, tall, 0, 0, canvas.width, canvas.height);
  }
  /* options: theme, light (day, golden, night), weather, lamp, strings, drink, pet {kind, coat},
     grown (0 to 1), progress (0 to 1), running, puff, since (ms since the timer ended), wind, still */
  function draw(canvas, t, options) {
    const o = { theme: "rose", light: "day", weather: "clear", lamp: true, strings: true, drink: "tea", pet: null, grown: 0, progress: 0, running: false, puff: false, since: 99999, still: false, ...options };
    if (o.still) t = 0;
    light.fill(0);
    drawWall(o, t);
    drawPet(o, t);
    const gust = o.puff && o.since < 2600 ? 4 * Math.sin(o.since / 2600 * Math.PI) : 0;
    const [x, y] = drawPlant(PLANT_X, SILL + 1, o.grown, o.still ? 0 : Math.sin(t / 1300) * 1.2 + gust);
    drawDesk(o, t);
    if (o.puff && !o.still) drawSeeds(x, y, t, o.since);
    show(canvas, o);
  }
  // one plant on a sill, for the Goals page. grown: null is a pot with only soil in it
  function drawPlot(canvas, t, options) {
    const o = { theme: "rose", light: "day", weather: "clear", lamp: false, since: 99999, ...options, lamp: false }, wide = canvas.width, x = Math.round(wide / 2);
    if (o.still) t = 0;
    light.fill(0);
    drawOutside(o, t + o.shift * 40000, { left: 0, top: 0, right: wide, bottom: 60, roll: o.shift * 47, houses: [[[18, 0], [84, 1]], [[92, 0]], [[14, 1], [30, 0]]][o.shift % 3] });
    rect(0, 58, wide, 10, C.line); rect(0, 59, wide, 4, C.woodHi); rect(0, 63, wide, 4, C.wood);
    const wind = o.still ? 0 : Math.sin(t / 1300 + o.shift) * 1.2 + (o.grown === 1 && o.since < 2600 ? 4 * Math.sin(o.since / 2600 * Math.PI) : 0);
    const [px, py] = drawPlant(x, 63, o.grown, wind);
    if (o.grown === 1 && !o.still && o.since < 12000) drawSeeds(px, py, t, o.since);
    show(canvas, o, wide, 68);
  }
  // just the plant, for the sticky note on the Desk page
  function drawMini(canvas, t, options) {
    const o = { theme: "rose", ...options, light: "day", lamp: false };
    light.fill(0); grid.fill(CLEAR);
    drawPlant(13, 61, o.grown, 0);
    show(canvas, o, 26, 62);
  }
  // the mug and books, for the Desk page
  function drawBits(canvas, options) {
    const o = { theme: "rose", drink: "tea", ...options, light: "day", lamp: false, still: false, left: 122, top: 85 };
    light.fill(0); grid.fill(CLEAR);
    drawMug(o, 0); drawBooks();
    show(canvas, o, 62, 30);
  }
  return { draw, drawPlot, drawMini, drawBits };
})();
