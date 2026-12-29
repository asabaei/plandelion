"use strict";
// The record player. The music plays from here instead of inside the room,
// so it keeps going when you open another page.
let musicOn = false, musicOut = null, musicTimer = 0, musicBeat = 0;
const MUSIC_CHORDS = [[48, 64, 67, 71, 76], [45, 60, 64, 67, 72], [41, 57, 60, 64, 69], [43, 59, 62, 64, 71]];
const MUSIC_ORDER = [1, 2, 3, 4, 3, 2, 4, 3];

function musicNote(n, when, long, loud, shape) {
  const o = audio.createOscillator(), v = audio.createGain(), soft = audio.createBiquadFilter();
  o.type = shape;
  o.frequency.value = 440 * 2 ** ((n - 69) / 12);
  soft.type = "lowpass";
  soft.frequency.value = 1500;
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(loud, when + .03);
  v.gain.exponentialRampToValueAtTime(.0005, when + long);
  o.connect(soft); soft.connect(v); v.connect(musicOut);
  o.start(when);
  o.stop(when + long + .05);
}
function startMusic() {
  if (musicOn) return true;
  if (!getAudio()) return false;
  stopSound();                          // one song at a time
  musicOn = true;
  musicOut = audio.createGain();
  musicOut.connect(audio.destination);
  let when = audio.currentTime + .1;
  (function play() {
    if (when < audio.currentTime) when = audio.currentTime + .1;
    while (when < audio.currentTime + 2.5) {
      const chord = MUSIC_CHORDS[(musicBeat >> 3) % 4], i = musicBeat % 8;
      if (i === 0) { musicNote(chord[0], when, 2.6, .09, "triangle"); musicNote(chord[0] + 12, when, 2.2, .03, "sine"); }
      if (i !== 5 || (musicBeat >> 5) % 2) musicNote(chord[MUSIC_ORDER[i]], when, 1.1, .045, "triangle");
      musicBeat++;
      when += i % 2 ? .30 : .36;        // a little swing
    }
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
