"use strict";
// The record player. The music plays from here instead of inside the room,
// so it keeps going when you open another page.
let musicOn = false, musicOut = null, musicTimer = 0;

// which record is on. it's remembered for next time
function pickedSong() {
  const key = state.profile.record;
  return SONGS.some(x => x[0] === key) ? key : "tune";
}
function playSong(key) {
  state.profile.record = key;
  save();
  stopMusic();
  return startMusic();
}
function startMusic() {
  if (musicOn) return true;
  if (!getAudio()) return false;
  stopSound();                          // one song at a time
  stopGuitar();
  musicOn = true;
  musicOut = audio.createGain();
  musicOut.connect(audio.destination);
  const player = makeSongPlayer(pickedSong(), musicOut);
  // book the next few seconds of notes, again and again
  (function play() {
    player(audio.currentTime + 2.5);
    musicTimer = setTimeout(play, 500);
  })();
  showMusic();
  return true;
}
function stopMusic() {
  if (!musicOn) return;
  musicOn = false;
  clearTimeout(musicTimer);
  const old = musicOut;
  musicOut = null;
  old.gain.setTargetAtTime(0, audio.currentTime, .12);
  setTimeout(() => old.disconnect(), 800);
  showMusic();
}

// ---- the guitar in the corner ----
// Each note is a "plucked string": a tiny burst that goes around and around in a loop
// and gets softer each time, the same way a real string does.
let guitarOut = null, guitarSong = 0;
const guitarNotes = {};
const GUITAR_SONGS = [
  { name: "Rainy Sunday", beat: .46, chords: [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 53, 57, 60, 65], [43, 55, 59, 62, 67]], picks: [0, 2, 3, 4, 3, 2] },
  { name: "Porch Light", beat: .4, chords: [[43, 50, 55, 59, 67], [50, 57, 62, 66, 69], [40, 52, 55, 59, 64], [48, 55, 60, 64, 67]], picks: [0, "strum", 2, "strum"] },
  { name: "Dandelion Waltz", beat: .42, chords: [[45, 52, 57, 60, 64], [41, 53, 57, 60, 65], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67]], picks: [0, 3, 4, 2, 4, 3] }
];
function guitarNote(n) {
  if (guitarNotes[n]) return guitarNotes[n];
  const rate = audio.sampleRate, size = Math.floor(rate * 2.2), sound = audio.createBuffer(1, size, rate), d = sound.getChannelData(0);
  const loop = rate / (440 * 2 ** ((n - 69) / 12)) - .5, whole = Math.floor(loop), part = loop - whole;
  let soft = 0, softer = 0;
  for (let i = 0; i < size; i++) {
    let burst = 0;
    if (i < whole) { soft += ((Math.random() * 2 - 1) - soft) * .35; softer += (soft - softer) * .35; burst = softer * Math.sin(i / whole * Math.PI); }     // rounded off, so it sounds warm
    const back = k => (i - k >= 0 ? d[i - k] : 0);
    d[i] = burst + .4985 * ((back(whole) + back(whole + 1)) * (1 - part) + (back(whole + 1) + back(whole + 2)) * part);
  }
  let top = 0;
  for (const v of d) top = Math.max(top, Math.abs(v));
  for (let i = 0; i < size; i++) d[i] = d[i] / top * Math.min(1, (size - i) / (rate * .5));     // same loudness for every note, and a gentle end
  return guitarNotes[n] = sound;
}
function pluck(n, when, loud) {
  const s = audio.createBufferSource(), v = audio.createGain();
  s.buffer = guitarNote(n);
  v.gain.value = loud;
  s.connect(v); v.connect(guitarOut);
  s.start(when);
}
function playGuitar() {
  stopGuitar();
  const song = GUITAR_SONGS[guitarSong++ % GUITAR_SONGS.length], long = song.picks.length * song.chords.length * song.beat;
  if (getAudio()) {
    stopMusic();                          // the record stops so you can hear it
    guitarOut = audio.createGain();
    guitarOut.gain.value = .8;
    guitarOut.connect(audio.destination);
    let when = audio.currentTime + .12;
    const strum = (notes, at, loud) => notes.forEach((n, i) => pluck(n, at + i * .022, loud));
    for (const chord of song.chords) for (const p of song.picks) {
      if (p === "strum") strum(chord.slice(1), when, .15); else pluck(chord[p], when, p === 0 ? .42 : .3);
      when += song.beat;
    }
    strum(song.chords[0], when, .2);     // one last chord
  }
  return { name: song.name, seconds: long + 1.6, beat: song.beat };
}
function stopGuitar() {
  if (!guitarOut) return;
  const old = guitarOut;
  guitarOut = null;
  old.gain.setTargetAtTime(0, audio.currentTime, .15);
  setTimeout(() => old.disconnect(), 1000);
}

// the ♪ button in the top menu only shows while the record is playing
function showMusic() {
  $("#musicButton").hidden = !musicOn;
  tinyRoomAPI()?.setMusic(musicOn);
}
function setUpMusic() {
  const { r } = pixelPainter($("#musicButton canvas"));
  for (const [x, y, w, h] of [[4, 1, 7, 2], [4, 1, 1, 9], [10, 1, 1, 8], [2, 8, 3, 3], [8, 7, 3, 3]]) r(x, y, w, h, "#3a2436");
  $("#musicButton").addEventListener("click", stopMusic);
  // phones pause sound when you switch apps, so start it again when you come back
  document.addEventListener("visibilitychange", () => { if (!document.hidden && musicOn) audio.resume(); });
  // phones only allow sound right when you tap, and the walk to the record player takes longer than that
  document.addEventListener("click", e => { if (e.target.closest?.('[data-tiny-spot="music"]')) getAudio(); }, true);
}
