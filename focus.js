"use strict";
/* The Focus page: a study timer with breaks.
   A dandelion grows on the windowsill while you work. When the time is up it turns
   into a puffball, the seeds blow away, and the flower is added to today's garden. */

const PRESETS = [5, 15, 30, 45, 60];      // minutes
const BREAKS = [5, 10, 15];
const SOUNDS = [["off", "Quiet"], ...SONGS];      // the songs are in songs.js
const BREAK_IDEAS = ["Stand up and stretch.", "Sip some water.", "Look at something far away.", "Get a little snack.", "Take five slow breaths."];

/* Everything the timer needs to remember is in state.study.
   phase: idle   = choosing what to do
          focus  = studying
          grown  = the focus time is over
          rest   = on a break
          rested = the break is over */
function study() {
  const s = state.study && typeof state.study === "object" ? state.study : (state.study = {});
  s.minutes = keepBetween(s.minutes || Math.round((state.profile.focusDuration || 1800) / 60), 1, 24 * 60);
  if (!BREAKS.includes(s.breakMinutes)) s.breakMinutes = 5;
  if (["musicbox", "dreamy", "bells"].includes(s.sound)) s.sound = "tune";     // older sounds that are gone now
  if (!SOUNDS.some(x => x[0] === s.sound)) s.sound = "off";
  if (typeof s.chime !== "boolean") s.chime = true;
  if (!Array.isArray(s.log)) s.log = [];
  if (!["idle", "focus", "grown", "rest", "rested"].includes(s.phase)) s.phase = "idle";
  return s;
}
function keepBetween(n, low, high) { return Math.max(low, Math.min(high, Math.round(Number(n)) || low)); }
function formatTime(s) {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}
function formatMinutes(n) {
  const h = Math.floor(n / 60), m = n % 60;
  return h ? h + " h" + (m ? " " + m + " min" : "") : m + " min";
}


// ---------- the timer ----------
let studyTick = null;

function secondsLeft() {
  const s = study();
  return s.running ? Math.max(0, Math.ceil((s.endsAt - Date.now()) / 1000)) : s.left || 0;
}
// 0 = just started, 1 = done
function studyProgress() {
  const s = study();
  if (s.phase === "grown" || s.phase === "rest") return 1;
  if (s.phase !== "focus" || !s.total) return 0;
  const left = s.running ? (s.endsAt - Date.now()) / 1000 : s.left;
  return Math.max(0, Math.min(1, 1 - left / s.total));
}
function startPhase(phase) {
  const s = study();
  s.phase = phase;
  s.total = (phase === "focus" ? s.minutes : s.breakMinutes) * 60;
  s.left = s.total;
  runStudy();
}
function runStudy() {
  const s = study();
  s.running = true;
  s.endsAt = Date.now() + s.left * 1000;
  save();
  startSound();
  planChime(s.left);
  clearInterval(studyTick);
  studyTick = setInterval(checkStudy, 250);
  drawStudyPanel();
}
function pauseStudy() {
  const s = study();
  s.left = secondsLeft();
  s.running = false;
  stopStudyClock();
  save();
  drawStudyPanel();
}
function stopStudyClock() {
  clearInterval(studyTick);
  stopSound();
  cancelChime();
}
function checkStudy() {
  if (study().running && secondsLeft() === 0) finishPhase();
  else syncStudy();
}
function finishPhase() {
  const s = study(), endedAt = s.endsAt;
  clearInterval(studyTick);
  stopSound();
  if (Date.now() - endedAt < 90000) ringNow();
  s.running = false;
  s.left = 0;
  if (s.phase === "focus") {
    logStudy(Math.round(s.total / 60), true, endedAt);
    s.phase = "grown";
    wishStart = performance.now();
  } else s.phase = "rested";
  save();
  drawStudyPanel();
}
function endEarly() {
  const s = study();
  if (s.phase === "rest") { s.phase = "rested"; s.running = false; stopStudyClock(); save(); drawStudyPanel(); return; }
  const minutes = Math.floor((s.total - secondsLeft()) / 60);
  if (minutes > 0) { logStudy(minutes, false, Date.now()); toast(formatMinutes(minutes) + " counted. Every bit helps."); }
  putTimerAway();
}
function putTimerAway() {
  const s = study();
  s.phase = "idle"; s.running = false; s.left = 0;
  stopStudyClock();
  save();
  drawStudyPanel();
}
function logStudy(minutes, bloomed, when) {
  const s = study();
  s.log.push({ date: localDate(new Date(when)), minutes, bloomed, task: s.task ? s.task.title : "" });
}
// after opening or refreshing the page, carry on from where the timer was
function wakeStudy() {
  const s = study();
  clearInterval(studyTick);
  if (!s.running) return;
  if (secondsLeft() === 0) finishPhase();
  else {
    studyTick = setInterval(checkStudy, 250);
    // browsers only allow sound after a click, so wakeSound brings it back on the first one
    soundAsleep = true;
    if (s.sound !== "off") toast("Click anywhere to turn your sound back on.");
  }
}


// ---------- today's garden ----------
function studyLog(from, to) { return study().log.filter(x => x && x.date >= from && x.date <= to && Number(x.minutes) > 0); }
function studyMinutes(list) { return list.reduce((sum, x) => sum + Number(x.minutes), 0); }
function gardenHTML() {
  const today = localDate(), list = studyLog(today, today), blooms = list.filter(x => x.bloomed), week = studyLog(monday(today), today);
  const flowers = blooms.slice(-9).map((x, i) => `<canvas class="garden-flower" width="16" height="24" data-flower="${i}" title="${esc(formatMinutes(Number(x.minutes)) + (x.task ? " · " + x.task : ""))}"></canvas>`).join("");
  const more = blooms.length > 9 ? `<span class="garden-more">+${blooms.length - 9}</span>` : "";
  const todayText = !list.length ? "Finish a session to grow your first dandelion today."
    : `<strong>${formatMinutes(studyMinutes(list))}</strong> today${blooms.length ? " · " + blooms.length + (blooms.length === 1 ? " dandelion" : " dandelions") : ""}`;
  return `<section class="study-garden"><h3>Today’s garden</h3>${blooms.length ? `<div class="garden-row">${flowers}${more}</div>` : ""}<p>${todayText}</p>${week.length ? `<p class="garden-week">${formatMinutes(studyMinutes(week))} this week</p>` : ""}</section>`;
}


// ---------- the task you're working on ----------
// today's unfinished tasks, plus the day that is open in the planner
function studyTasks() {
  const today = localDate(), groups = [["Today", tasksFor(today)]];
  if (day !== today) groups.push([dayLabel(day), tasksFor(day)]);
  return groups.map(([name, tasks]) => [name, tasks.filter(t => !t.done)]).filter(g => g[1].length);
}
function currentTask() {
  const s = study();
  if (!s.task) return null;
  const real = state.tasks.find(t => t.id === s.task.id), task = real && tasksFor(s.task.date).find(t => t.id === s.task.id);
  if (!task) { s.task = null; return null; }
  s.task.title = task.title;
  return task;
}
let writingTask = false;
function taskPicker() {
  const task = currentTask(), picked = task && !task.done ? task.id + "|" + task.date : "";
  if (writingTask) return `<form id="studyNewTask" class="add-row"><input name="title" required maxlength="120" placeholder="Read chapter 3…" aria-label="New task"><button type="submit" class="primary">Add</button><button type="button" data-study="cancel-task">Cancel</button></form>`;
  const groups = studyTasks().map(([name, tasks]) => `<optgroup label="${esc(name)}">${tasks.map(t => { const v = t.id + "|" + t.date; return `<option value="${esc(v)}" ${v === picked ? "selected" : ""}>${esc(t.title)}</option>`; }).join("")}</optgroup>`).join("");
  return `<select id="studyTask" aria-label="What are you working on?"><option value="">Just studying</option>${groups}<option value="new">+ Something new…</option></select>`;
}


// ---------- the page ----------
function focusPage() {
  return `${intro("Focus","")}
  <div class="focus-layout"><section class="window focus-window"><div class="window-bar"><div class="window-title">Desk view</div><button class="small-control" data-view="home">Back to room</button></div>
  <canvas class="focus-scene" id="deskView" width="1152" height="768" role="img" aria-label="A pixel desk by a big window, with a dandelion growing in a pot on the windowsill"></canvas>
  <div class="room-footer"><span id="plantNews"></span><span id="focusCondition">${focusCondition()}</span></div>
  <details class="focus-view"><summary>Change the view</summary>${focusEnvironmentControls()}</details></section>
  <section class="panel focus-timer-panel" id="studyPanel">${studyPanel()}</section></div>`;
}
function studyPanel() {
  const s = study(), task = currentTask();
  const working = task ? `<p class="study-task">${esc(task.title)}</p>` : "";
  const time = `<strong id="timerTime" role="timer">${formatTime(secondsLeft())}</strong>`;
  const bar = `<div class="progress study-bar"><i id="studyBar"></i></div>`;
  const box = (status, inside) => `<div class="timer" data-phase="${s.phase}"><span class="eyebrow" id="timerStatus" role="status">${status}</span>${inside}</div>`;
  const button = (name, label, main) => `<button type="button" ${main ? 'class="primary"' : ""} data-study="${name}">${label}</button>`;
  const soundRow = `<div class="study-field"><span class="study-label">Sound</span><div class="study-sounds">${SOUNDS.map(([k, name]) => `<button type="button" class="option ${s.sound === k ? "active" : ""}" data-study="sound" data-value="${k}" aria-pressed="${s.sound === k}">${name}</button>`).join("")}</div><p class="sound-note" id="soundNote" role="status">${soundNote()}</p><div class="study-chime"><label class="study-check"><input type="checkbox" id="studyChime" ${s.chime ? "checked" : ""}> Chime when time’s up</label><button type="button" data-study="hear-chime">▸ Hear it</button></div></div>`;

  if (s.phase === "focus") return box(s.running ? "Focus time" : "Paused", working + time + bar + `<div class="button-row">${s.running ? button("pause", "Pause", true) : button("resume", "Keep going", true)}${button("end", "End early")}</div>`) + soundRow + gardenHTML();

  if (s.phase === "rest") {
    const idea = BREAK_IDEAS[s.log.length % BREAK_IDEAS.length];
    return box(s.running ? "Break time" : "Paused", `<p class="study-task">${idea}</p>` + time + bar + `<div class="button-row">${s.running ? button("pause", "Pause") : button("resume", "Keep going", true)}${button("end", "Skip break")}</div>`) + soundRow + gardenHTML();
  }
  if (s.phase === "grown") {
    const done = task && !task.done ? `<div class="study-done"><span>Did you finish “${esc(task.title)}”?</span>${button("task-done", "✓ Yes, check it off")}</div>` : task ? `<p class="study-task">✓ ${esc(task.title)}</p>` : "";
    return box("You grew a dandelion!", `<strong class="study-word">Make a wish</strong><p class="study-task">${formatMinutes(Math.round(s.total / 60))} of focus, done.</p>${done}<div class="study-next"><span class="study-label">Take a break</span><div class="study-presets">${BREAKS.map(n => `<button type="button" class="primary" data-study="break" data-value="${n}"><b>${n}</b> min</button>`).join("")}</div>${button("focus", "Keep studying")}${button("finish", "I’m done for now")}</div>`) + gardenHTML();
  }
  if (s.phase === "rested") return box("Break’s over", `<strong class="study-word">Ready for more?</strong><div class="study-next">${button("focus", "Study for " + formatMinutes(s.minutes), true)}${button("finish", "I’m done for now")}</div>`) + gardenHTML();

  const timeBox = (id, label, max, n) => `<label>${label}<input type="number" inputmode="numeric" id="${id}" min="0" max="${max}" value="${n}"></label>`;
  return `<div class="study-field"><span class="study-label">What are you working on?</span>${taskPicker()}</div>
  <div class="study-field"><span class="study-label">Set your timer</span><div class="study-time">${timeBox("studyHours", "Hours", 24, Math.floor(s.minutes / 60))}<b aria-hidden="true">:</b>${timeBox("studyMinutes", "Minutes", 59, s.minutes % 60)}</div>
  <div class="study-presets">${PRESETS.map(n => `<button type="button" class="option ${s.minutes === n ? "active" : ""}" data-study="preset" data-value="${n}" aria-pressed="${s.minutes === n}"><b>${n}</b> min</button>`).join("")}</div></div>
  ${soundRow}<button type="button" class="primary study-start" data-study="focus">Start ${formatMinutes(s.minutes)}</button>${gardenHTML()}`;
}
function drawStudyPanel() {
  const box = $("#studyPanel");
  if (box) { box.innerHTML = studyPanel(); drawGarden(); }
  syncStudy();
  showSoundNote();
}
// says if the sound is really playing right now
function soundNote() {
  const s = study(), name = SOUNDS.find(x => x[0] === s.sound)[1];
  if (s.sound === "off") return "";
  if (soundAsleep || soundStuck >= STUCK && soundOut) return "Click anywhere to turn the sound back on.";
  if (soundOut) return s.running ? "Now playing: " + name : "Here’s a quick preview.";
  if (s.phase === "idle") return name + " starts with your timer.";
  if (!s.running) return name + " is paused too.";
  return musicOn ? "The record player is on instead." : "Pick " + name + " again to turn it back on.";
}
function showSoundNote() {
  const note = $("#soundNote");
  if (note && note.textContent !== soundNote()) note.textContent = soundNote();
}
// keeps the numbers, the browser tab and the little timer on other pages up to date
function syncStudy() {
  const s = study(), left = secondsLeft(), busy = s.phase === "focus" || s.phase === "rest", waiting = s.phase === "grown" || s.phase === "rested";
  if ($("#timerTime")) $("#timerTime").textContent = formatTime(left);
  if ($("#studyBar")) $("#studyBar").style.width = (s.total ? 100 - left / s.total * 100 : 0) + "%";
  const news = $("#plantNews");
  if (news && news.textContent !== plantNews()) news.textContent = plantNews();
  const minutes = Math.ceil(left / 60);
  document.title = busy && s.running ? `${minutes} min left · ${s.phase === "focus" ? "Focus" : "Break"}` : waiting ? "Time’s up! · Plandelion" : "Plandelion";
  const pill = $("#studyPill");
  if (!pill) return;
  pill.hidden = view === "focus" || !(busy || waiting);
  pill.classList.toggle("ready", waiting);
  const text = s.phase === "grown" ? "Your dandelion is ready!" : s.phase === "rested" ? "Break’s over" : (s.phase === "focus" ? "Focus " : "Break ") + formatTime(left) + (s.running ? "" : " · paused");
  if ($("#studyPillText").textContent !== text) $("#studyPillText").textContent = text;
}
function plantNews() {
  const s = study(), p = studyProgress(), animal = focusPet();
  if (s.phase === "grown") return "Off they go! Seeds are blowing past the window.";
  if (s.phase === "focus") return p < .12 ? "Your seed is waking up." : p < .3 ? "Little leaves!" : p < .55 ? "It’s getting taller." : p < .72 ? "A bud is forming." : p < .97 ? "It’s blooming!" : "Almost a puffball…";
  return animal ? animal.name + " is keeping you company." : "A quiet place to work.";
}

document.addEventListener("click", e => {
  const b = e.target.closest("button[data-study]");
  if (!b) return;
  const s = study(), what = b.dataset.study;
  if (what === "focus") { writingTask = false; startPhase("focus"); }
  if (what === "break") { s.breakMinutes = Number(b.dataset.value); startPhase("rest"); }
  if (what === "pause") pauseStudy();
  if (what === "resume") runStudy();
  if (what === "end") endEarly();
  if (what === "finish") putTimerAway();
  if (what === "preset") { s.minutes = Number(b.dataset.value); save(); drawStudyPanel(); }
  if (what === "sound") { s.sound = b.dataset.value; save(); if (s.running) startSound(); else previewSound(); drawStudyPanel(); }
  if (what === "hear-chime") previewChime();
  if (what === "cancel-task") { writingTask = false; drawStudyPanel(); }
  if (what === "task-done" && s.task) { taskCompletion(s.task.id, s.task.date, true); save(); drawStudyPanel(); toast("Nice! One down."); }
  // the button was redrawn, so put the keyboard focus back on it
  if ($("#studyPanel") && !document.activeElement?.closest("#studyPanel")) {
    const same = [...document.querySelectorAll("#studyPanel button[data-study]")].find(x => x.dataset.study === what && x.dataset.value === b.dataset.value);
    (same || $("#studyPanel .timer .primary") || $("#studyPanel button"))?.focus({ preventScroll: true });
  }
});
// typing in the hours and minutes boxes
function readTime() {
  const s = study();
  s.minutes = keepBetween((Number($("#studyHours").value) || 0) * 60 + (Number($("#studyMinutes").value) || 0), 1, 24 * 60);
  $(".study-start").textContent = "Start " + formatMinutes(s.minutes);
  document.querySelectorAll('[data-study="preset"]').forEach(b => { const on = Number(b.dataset.value) === s.minutes; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
}
const TIME_BOXES = ["studyHours", "studyMinutes"];
document.addEventListener("input", e => { if (TIME_BOXES.includes(e.target.id)) readTime(); });
document.addEventListener("focusin", e => { if (TIME_BOXES.includes(e.target.id)) e.target.select(); });
document.addEventListener("focusout", e => {     // done typing: tidy up, so 90 minutes becomes 1 hour 30
  if (!TIME_BOXES.includes(e.target.id) || TIME_BOXES.includes(e.relatedTarget?.id) || !e.target.isConnected) return;
  readTime();
  $("#studyHours").value = Math.floor(study().minutes / 60);
  $("#studyMinutes").value = study().minutes % 60;
  save();
});
document.addEventListener("change", e => {
  const t = e.target, s = study();
  if (t.id === "studyChime") { s.chime = t.checked; save(); if (s.running) { cancelChime(); planChime(secondsLeft()); } }
  if (t.id === "studyTask") {
    if (t.value === "new") { writingTask = true; drawStudyPanel(); $("#studyNewTask input").focus(); return; }
    const [id, date] = t.value.split("|");
    s.task = id ? { id, date, title: "" } : null;
    save();
  }
});
document.addEventListener("submit", e => {
  if (e.target.id !== "studyNewTask") return;
  e.preventDefault();
  const title = String(new FormData(e.target).get("title")).trim(), date = localDate();
  if (!title) return;
  const task = { id: uid(), title, date, done: false, goalId: "", repeat: "none", dueDate: "" };
  state.tasks.push(task);
  study().task = { id: task.id, date, title };
  writingTask = false;
  save();
  drawStudyPanel();
  toast("Added to today.");
});


// ---------- sound, made in code ----------
let audio = null, soundOut = null, chimeOut = null, tuneTimer = 0;
let soundAsleep = false;                // true = you refreshed while the timer was going, and haven't clicked yet
let soundStuck = 0, soundTime = 0;      // how many seconds in a row the sound hasn't moved
function getAudio() {
  if (audio && audio.state === "closed") audio = null;
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume().catch(() => {}); } catch { audio = null; }
  return audio;
}
function startSound() {
  stopSound();
  const kind = study().sound;
  if (kind === "off" || !getAudio()) return;
  stopMusic();                          // one song at a time
  soundOut = audio.createGain();
  soundOut.gain.setValueAtTime(0, audio.currentTime);
  soundOut.gain.linearRampToValueAtTime(1, audio.currentTime + 1);
  soundOut.connect(audio.destination);
  const player = makeSongPlayer(kind, soundOut);
  // book the next few seconds of notes, again and again
  (function play() {
    player(audio.currentTime + 2.5);
    tuneTimer = setTimeout(play, 500);
  })();
}
// Browsers can pause the sound on their own (after a refresh, sleep, or new headphones).
// Once a second, see if it's really moving. If not, only ask it to keep going. Speakers can take
// a few seconds to wake up, so never throw the sound away here. Safari would block the new one.
const STUCK = 5;                        // seconds before we call it stuck
function checkSound() {
  if (!audio || !(musicOn || soundOut) || document.hidden) soundStuck = 0;
  else if (audio.state === "running" && audio.currentTime !== soundTime) soundStuck = 0;
  else {
    soundStuck++;
    if (audio.state === "closed") soundStuck = Math.max(soundStuck, STUCK);     // it's gone, so the next click starts over
    else if (audio.state !== "running") getAudio();
    if (soundStuck === STUCK) toast("Click anywhere to turn the sound back on.");
  }
  soundTime = audio ? audio.currentTime : 0;
  showSoundNote();
}
function restartSound() {
  const old = audio, music = musicOn, sound = !!soundOut, chime = !!chimeOut;
  stopSound(); cancelChime(); stopMusic(); stopGuitar();
  audio = null;
  if (old && old.state !== "closed") old.close().catch(() => {});
  if (music) startMusic();
  if (sound) startSound();
  if (chime && study().running) planChime(secondsLeft());
}
// runs on every click or key, here and in the room, because that's the only time browsers allow sound
function wakeSound() {
  if (soundAsleep) {
    soundAsleep = false;
    if (study().running) { if (!musicOn) startSound(); planChime(secondsLeft()); }
  } else if (audio && (musicOn || soundOut)) {
    if (soundStuck >= STUCK) { soundStuck = 0; restartSound(); }
    else if (audio.state !== "running") getAudio();
  }
  showSoundNote();
}
for (const what of ["click", "keydown"]) document.addEventListener(what, wakeSound, true);
document.addEventListener("visibilitychange", () => { if (!document.hidden && !soundAsleep) wakeSound(); });
setInterval(checkSound, 1000);
// let go of the speakers before the page closes or refreshes, so the next page can use them
window.addEventListener("pagehide", () => {
  const old = audio;
  stopSound(); cancelChime(); stopMusic(); stopGuitar();
  audio = null;
  soundAsleep = study().running;
  if (old && old.state !== "closed") old.close().catch(() => {});
});
// hear a sound for a few seconds before you start the timer
let previewTimer = 0;
function previewSound() {
  clearTimeout(previewTimer);
  startSound();
  if (soundOut) previewTimer = setTimeout(() => { if (!study().running) { stopSound(); showSoundNote(); } }, 9000);
}
function previewChime() {
  if (!getAudio()) return;
  const out = audio.createGain();
  out.connect(audio.destination);
  playChime(out, audio.currentTime + .05);
}
function stopSound() {
  clearTimeout(tuneTimer);
  clearTimeout(previewTimer);
  if (!soundOut) return;
  const old = soundOut;
  soundOut = null;
  old.gain.cancelScheduledValues(audio.currentTime);
  old.gain.setTargetAtTime(0, audio.currentTime, .15);
  setTimeout(() => old.disconnect(), 900);
}
function playNote(out, n, when, long, loud, shape = "sine") {
  const o = audio.createOscillator(), v = audio.createGain();
  o.type = shape;
  o.frequency.value = 440 * 2 ** ((n - 69) / 12);
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(loud, when + .03);
  v.gain.exponentialRampToValueAtTime(.0005, when + long);
  o.connect(v); v.connect(out);
  o.start(when); o.stop(when + long + .05);
}
function playChime(out, when) { [72, 76, 79, 84].forEach((n, i) => playNote(out, n, when + i * .22, 1.8, .13)); }
// Browsers slow down timers in tabs you aren't looking at, so the chime is
// booked ahead of time. That way it still rings on time.
function planChime(seconds) {
  cancelChime();
  if (!study().chime || !getAudio()) return;
  chimeOut = audio.createGain();
  chimeOut.connect(audio.destination);
  chimeOut.at = audio.currentTime + seconds;
  playChime(chimeOut, chimeOut.at);
}
function cancelChime() { if (chimeOut) chimeOut.disconnect(); chimeOut = null; }
// if the computer was asleep, the booked chime is late, so ring it now
function ringNow() {
  if (chimeOut && audio && chimeOut.at - audio.currentTime > 2) planChime(.05);
  chimeOut = null;
}


// ---------- the desk view ----------
// "Match my room" uses the window settings from the room
const roomSettings = () => state.profile.tinyRoom || {};
function focusLightMode() {
  if (["day", "golden", "night"].includes(state.profile.focusLighting)) return state.profile.focusLighting;
  const t = roomSettings().time, h = new Date().getHours();
  if (t === "day" || t === "night") return t;
  if (t === "sunset") return "golden";
  return h >= 7 && h < 17 ? "day" : h >= 17 && h < 19 ? "golden" : "night";
}
function focusWeatherMode() {
  const picked = state.profile.focusWeather, room = roomSettings().weather, all = ["clear", "rain", "snow", "petals"];
  return all.includes(picked) ? picked : all.includes(room) ? room : "clear";
}
const focusCondition = () => ({ day: "Daytime", golden: "Sunset", night: "Night" })[focusLightMode()] + " · " + ({ clear: "Clear", rain: "Rain", snow: "Snow", petals: "Petals" })[focusWeatherMode()];
function focusEnvironmentControls() {
  return `<div class="focus-environment">${selectEnvironment("focusLighting", "Time of day", [["room", "Match my room"], ["day", "Daytime"], ["golden", "Sunset"], ["night", "Night"]])}${selectEnvironment("focusWeather", "Weather", [["room", "Match my room"], ["clear", "Clear"], ["rain", "Rain"], ["snow", "Snow"], ["petals", "Petals"]])}</div>`;
}
// your own pet from the room
function focusPet() {
  const r = roomSettings(), kind = r.pet || "cat";
  if (kind !== "cat" && kind !== "dog") return null;
  return { kind, coat: r.coat, name: (r.petName || "").trim() || "Your " + kind };
}

let focusFrame = 0, focusCanvas = null, lastFocusDraw = 0, wishStart = -99999;
function disposeFocus() { cancelAnimationFrame(focusFrame); focusFrame = 0; focusCanvas = null; if (!study().running) stopSound(); }
function startFocus() {
  focusCanvas = $("#deskView");
  if (!focusCanvas) return;
  lastFocusDraw = 0;
  drawGarden();
  syncStudy();
  updateFocusEnv();
  focusFrame = requestAnimationFrame(focusAnimate);
}
function updateFocusEnv() {
  const label = $("#focusCondition");
  if (label && label.textContent !== focusCondition()) label.textContent = focusCondition();
}
function focusAnimate(t) {
  if (!focusCanvas) return;
  if (t - lastFocusDraw > 65) {
    lastFocusDraw = t;
    updateFocusEnv();
    const s = study(), puff = s.phase === "grown" || s.phase === "rest", grown = s.phase === "focus" ? Math.min(.99, studyProgress()) : puff ? 1 : .05;
    DeskView.draw(focusCanvas, t, { ...deskLook(), pet: focusPet(), grown, puff, progress: s.phase === "idle" || s.phase === "rested" ? 0 : studyProgress(), running: s.phase === "focus" && s.running, since: t - wishStart, still: reducedMotion() });
  }
  focusFrame = requestAnimationFrame(focusAnimate);
}
// room colors, lamp, lights and drink come from your room too
function deskLook() {
  const r = roomSettings();
  return { theme: r.theme || "rose", light: focusLightMode(), weather: focusWeatherMode(), lamp: r.lamp !== false, strings: r.lights !== false, drink: r.drink || "tea" };
}
// the cover of the monthly Life Edit
function drawIssueCover() {
  const canvas = $("#issueCover");
  if (canvas) DeskView.draw(canvas, 0, { ...deskLook(), light: canvas.dataset.light, weather: "clear", lamp: true, pet: focusPet(), grown: .9, progress: 1, still: true });
}


// ---------- the little flowers in today's garden ----------
const DANDELION = { line: "#3a2436", stem: "#8cc063", leaf: "#6fae55", leafDark: "#4a8448", yellow: "#ffd63f", gold: "#f3a72c", pale: "#fff2a0" };
function flower(r, cx, cy, size) {
  const D = DANDELION;
  for (let j = -size - 1; j <= size + 1; j++) for (let i = -size - 1; i <= size + 1; i++) {
    const far = Math.hypot(i, j * 1.1), edge = size + (Math.round(Math.atan2(j, i) * 12 / Math.PI) % 2 ? -1 : .3);
    if (far > edge + 1) continue;
    // layers of thin petals: a dark gap between some of them, lighter in the middle
    const slice = Math.round(Math.atan2(j, i) * 10 / Math.PI), ring = far / size;
    const c = ring > .62 ? (slice % 2 ? "gold" : "yellow") : ring > .36 ? (slice % 2 ? "yellow" : "pale") : (i + j + 40) % 2 ? "gold" : "yellow";
    r(cx + i, cy + j, 1, 1, far > edge ? D.line : D[c]);
  }
}
// the dandelion logo, also used for the browser tab. each letter is one pixel
const LOGO_COLORS = { o: "#3a2436", y: "#ffd23f", Y: "#f0a221", l: "#fff1a1", g: "#69b45c", G: "#3f8450" };
const LOGO = [
  ".....oo.ooo.oo.....",
  "...ooyyoyyyoyyoo...",
  ".oooylyylylyylyooo.",
  "oyyolyyylylyyyloyyo",
  ".oylyylyylyylyylyo.",
  "ooyylyyyylyyyylyyoo",
  "oylyyylyylyylyyylyo",
  "oyylyyylylylyyylyyo",
  ".oYylylyyyyylylyYo.",
  ".oyYYyyyYyYyyyYYyo.",
  "..ooYYYyYYYyYYYoo..",
  "....oooYYYYYooo....",
  "......ogggggo......",
  ".......oggGo.......",
  ".oo....oggGo....oo.",
  "oggoo..oggGo..ooggo",
  ".oGgggooggGoogggGo.",
  "..oGGgggggGgggGGo..",
  "...ooGGGggGGGGoo...",
  ".....ooooooooo....."
];
function drawBrand() {
  const c = $("#brandIcon"), { r } = pixelPainter(c);
  LOGO.forEach((line, y) => [...line].forEach((k, x) => { if (k !== ".") r(x, y, 1, 1, LOGO_COLORS[k]); }));
  // browser tabs want a square picture
  const tab = document.createElement("canvas");
  tab.width = tab.height = 60;
  const t = tab.getContext("2d");
  t.imageSmoothingEnabled = false;
  t.drawImage(c, 1, 0, 57, 60);
  const link = document.createElement("link");
  link.rel = "icon"; link.href = tab.toDataURL();
  document.head.append(link);
}
function drawDeskBits() { DeskView.drawBits($("#deskBits"), deskLook()); }
function drawGarden() {
  document.querySelectorAll("canvas[data-flower]").forEach((canvas, i) => {
    const { r } = pixelPainter(canvas), D = DANDELION, up = i % 3;
    r(7, 10 + up, 3, 14 - up, D.line); r(8, 10 + up, 1, 14 - up, D.stem);
    r(3, 20, 5, 1, D.line); r(4, 21, 4, 2, D.leaf); r(10, 18, 4, 1, D.line); r(9, 19, 4, 2, D.leafDark);
    flower(r, 8, 7 + up, 5);
  });
}
