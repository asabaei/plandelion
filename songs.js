"use strict";
/* All the songs. The focus timer and the record player both use this list.
   Every song is made of soft notes in code, so there are no music files.
   To add one: add a line here, its chords and melody in SONG_NOTES, and how to play it in makeSongPlayer. */
const SONGS = [
  // key, name, color of the record, volume (so they all sound equally loud)
  ["tune", "Cozy tune", "#c8504f", 1.8],
  ["cafe", "Café piano", "#b9785a", 0.82],
  ["lofi", "Lo-fi beat", "#8f7fc0", 0.7],
  ["sleepy", "Sleepy piano", "#6f8fc4", 0.7],
  ["marimba", "Marimba", "#79ab74", 0.91],
  ["waltz", "Dandelion waltz", "#f0c04a", 1.32],
  ["pixel", "Pixel village", "#e0787f", 1.53]
];

// ---------- instruments ----------
const pitch = n => 440 * 2 ** ((n - 69) / 12);
// one plain tone that starts fast and fades away
function tone(out, hertz, when, long, loud, shape = "sine", start = .012) {
  const o = audio.createOscillator(), v = audio.createGain();
  o.type = shape;
  o.frequency.value = hertz;
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(loud, when + start);
  v.gain.exponentialRampToValueAtTime(.0004, when + long);
  o.connect(v); v.connect(out);
  o.start(when); o.stop(when + long + .05);
  return o;
}
// electric piano: a round note with a tiny bell at the start
function keys(out, n, when, long, loud) {
  tone(out, pitch(n), when, long, loud);
  tone(out, pitch(n) * 2, when, long * .5, loud * .22);
  tone(out, pitch(n) * 4, when, .25, loud * .07);
}
// piano: the higher parts of the note fade sooner, like a real string
function piano(out, n, when, long, loud) {
  [1, .38, .16, .07].forEach((part, i) => tone(out, pitch(n) * (i + 1) * (1 + i * i * .0004), when, long / (1 + i * .7), loud * part, "sine", .008));
}
function wood(out, n, when, loud) {
  tone(out, pitch(n), when, .9, loud, "sine", .004);
  tone(out, pitch(n) * 3.98, when, .12, loud * .2, "sine", .003);
}
function drum(out, when, loud) {
  const o = tone(out, 120, when, .28, loud, "sine", .005);
  o.frequency.setValueAtTime(120, when);
  o.frequency.exponentialRampToValueAtTime(52, when + .09);
}

// ---------- the notes ----------
// Each number is a piano key (60 = middle C). One melody list is one bar, and 0 means rest.
const SONG_NOTES = {
  cafe: {
    chords: [[38, 60, 64, 65, 69], [43, 59, 64, 65, 69], [36, 59, 62, 64, 67], [45, 60, 64, 67, 71], [38, 60, 64, 65, 69], [43, 59, 64, 65, 69], [36, 59, 62, 64, 67], [36, 57, 62, 64, 67]],
    melody: [[0, 0, 76, 0, 74, 72, 0, 69], [71, 0, 0, 74, 0, 0, 0, 0], [0, 0, 74, 0, 72, 71, 0, 67], [69, 0, 0, 72, 0, 0, 0, 0], [0, 0, 77, 0, 76, 74, 0, 72], [74, 0, 71, 0, 67, 0, 69, 0], [67, 0, 0, 0, 64, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]]
  },
  lofi: {
    chords: [[41, 57, 60, 64, 67], [40, 55, 59, 62, 66], [38, 53, 57, 60, 64], [36, 55, 59, 62, 64]],
    melody: [[0, 0, 0, 72, 0, 76, 0, 74], [0, 0, 71, 0, 67, 0, 0, 0], [0, 0, 0, 69, 0, 72, 0, 74], [0, 0, 72, 0, 0, 0, 67, 0], [0, 0, 0, 79, 0, 76, 0, 72], [74, 0, 0, 71, 0, 0, 0, 0], [0, 0, 0, 72, 0, 69, 0, 65], [67, 0, 0, 0, 64, 0, 0, 0]]
  },
  sleepy: {
    chords: [[43, 50, 59], [42, 50, 57], [40, 47, 55], [36, 48, 55], [43, 50, 59], [36, 48, 55], [38, 50, 57], [43, 50, 59]],
    melody: [[74, 0, 0, 0, 71, 0, 0, 0], [69, 0, 0, 0, 0, 0, 71, 0], [67, 0, 0, 0, 71, 0, 0, 0], [72, 0, 71, 0, 67, 0, 0, 0], [74, 0, 0, 0, 79, 0, 0, 0], [76, 0, 0, 0, 72, 0, 0, 0], [69, 0, 0, 0, 74, 0, 72, 0], [71, 0, 0, 0, 0, 0, 0, 0]]
  },
  marimba: {
    chords: [[60, 67, 72, 76], [57, 64, 69, 72], [53, 60, 65, 69], [55, 62, 67, 71]],
    melody: [[0, 0, 0, 0, 79, 0, 76, 0], [0, 0, 76, 0, 0, 0, 0, 0], [0, 0, 0, 0, 77, 0, 76, 0], [0, 0, 74, 0, 0, 0, 0, 0]]
  },
  waltz: {
    chords: [[48, 64, 67], [40, 59, 67], [41, 60, 69], [48, 64, 67], [41, 60, 69], [48, 64, 67], [50, 65, 69], [43, 59, 65], [48, 64, 67], [40, 59, 67], [41, 60, 69], [48, 64, 67], [41, 60, 69], [48, 64, 67], [43, 59, 65], [48, 64, 67]],
    melody: [[67, 72, 76], [79, 0, 76], [77, 76, 72], [76, 0, 0], [69, 72, 77], [76, 0, 72], [74, 77, 74], [71, 0, 0], [67, 72, 76], [79, 0, 76], [77, 76, 72], [76, 0, 0], [69, 72, 77], [76, 0, 72], [74, 71, 67], [72, 0, 0]]
  },
  pixel: {
    chords: [[43, 59, 62], [48, 60, 64], [43, 59, 62], [50, 57, 66], [40, 59, 64], [48, 60, 64], [50, 57, 66], [43, 59, 62]],
    melody: [[71, 0, 74, 0, 79, 0, 74, 71], [72, 0, 76, 0, 79, 0, 76, 0], [74, 0, 71, 0, 67, 0, 71, 0], [69, 0, 0, 66, 69, 0, 0, 0], [71, 0, 67, 0, 64, 0, 67, 71], [72, 0, 71, 0, 69, 0, 67, 0], [69, 0, 74, 0, 72, 0, 69, 66], [67, 0, 0, 0, 0, 0, 0, 0]]
  }
};

// ---------- playing a song ----------
// play(until) books all the notes up to that time
function makeSongPlayer(key, speaker) {
  const out = audio.createGain(), soft = audio.createBiquadFilter();
  out.gain.value = SONGS.find(x => x[0] === key)[3];
  soft.type = "lowpass";                       // takes the sharp edge off
  soft.frequency.value = { lofi: 1500, pixel: 1500, waltz: 2200, tune: 6000 }[key] || 4000;
  out.connect(soft); soft.connect(speaker);
  const song = SONG_NOTES[key];
  let step = 0, when = audio.currentTime + .1;
  // every other time through, the melody rests so it doesn't get tiring
  const melodyNote = (bar, i) => Math.floor(bar / song.melody.length) % 2 ? 0 : song.melody[bar % song.melody.length][i];
  const play = {
    cafe() {
      const bar = step >> 3, i = step % 8, chord = song.chords[bar % 8];
      if (i === 0) keys(out, chord[0] + 12, when, 1.4, .16);
      if (i === 4) keys(out, chord[0] + 19, when, .9, .09);
      if (i === 1 || i === 4 || i === 7 && bar % 2) chord.slice(1).forEach((n, k) => keys(out, n, when + k * .008, i === 4 ? 1.3 : .6, .035));
      const m = melodyNote(bar, i);
      if (m) keys(out, m, when + .01, 1.5, .1);
      return i % 2 ? .27 : .37;                // a jazzy swing
    },
    lofi() {
      const bar = step >> 3, i = step % 8, chord = song.chords[bar % 4];
      if (i === 0) { chord.slice(1).forEach((n, k) => keys(out, n, when + k * .025, 3.2, .06)); keys(out, chord[0] + 12, when, 1.2, .13); }
      if (i === 5) { chord.slice(2).forEach(n => keys(out, n, when, 1, .03)); keys(out, chord[0] + 12, when, .7, .08); }
      if (i === 0 || i === 5) drum(out, when, .3);
      if (i === 2 || i === 6) { tone(out, 420, when, .09, .07, "triangle", .003); tone(out, 640, when, .06, .035, "sine", .003); }
      const m = melodyNote(bar, i);
      if (m) keys(out, m, when + .015, 1.4, .08);
      return i % 2 ? .36 : .44;
    },
    sleepy() {
      const bar = step >> 3, i = step % 8, chord = song.chords[bar % 8];
      if (i === 0) piano(out, chord[0], when, 4.5, .13);
      if (i === 2) piano(out, chord[1], when, 3.5, .07);
      if (i === 4) piano(out, chord[2], when, 3, .06);
      const m = song.melody[bar % 8][i];
      if (m) piano(out, m, when + .02, 3.5, .1);
      return i === 7 ? .56 : .5;               // a tiny breath after each bar
    },
    marimba() {
      const bar = step >> 3, i = step % 8, chord = song.chords[(bar >> 1) % 4];
      wood(out, chord[[0, 1, 2, 1, 3, 1, 2, 1][i]] - 12, when, i ? .09 : .15);
      const m = Math.floor(bar / 8) % 2 ? 0 : bar % 2 ? 0 : song.melody[(bar >> 1) % 4][i];
      if (m) wood(out, m - 12, when, .08);
      return .27;
    },
    waltz() {
      const bar = Math.floor(step / 3), i = step % 3, chord = song.chords[bar % 16];
      if (i === 0) tone(out, pitch(chord[0]), when, 1.3, .13, "triangle", .02);
      else for (const n of chord.slice(1)) tone(out, pitch(n), when, .45, .03, "triangle", .02);
      const m = melodyNote(bar, i);
      if (m) { tone(out, pitch(m), when, 1.2, .07, "triangle", .03); tone(out, pitch(m + 12), when, .5, .012, "sine", .03); }
      return .47;
    },
    pixel() {
      const bar = step >> 3, i = step % 8, chord = song.chords[bar % 8];
      if (i === 0 || i === 4) tone(out, pitch(chord[0]), when, .6, .13, "triangle", .01);
      if (i % 2) tone(out, pitch(chord[1 + (i >> 1) % 2]), when, .3, .035, "triangle", .01);
      const m = melodyNote(bar, i);
      if (m) tone(out, pitch(m), when, .5, .05, "square", .015);
      return .25;
    },
    tune() {
      const chord = [[48, 64, 67, 71, 76], [45, 60, 64, 67, 72], [41, 57, 60, 64, 69], [43, 59, 62, 64, 71]][(step >> 3) % 4], i = step % 8;
      if (i === 0) tone(out, pitch(chord[0]), when, 2.6, .09, "triangle", .03);
      if (i !== 5 || (step >> 5) % 2) tone(out, pitch(chord[[1, 2, 3, 4, 3, 2, 4, 3][i]]), when, 1.1, .035, "triangle", .03);
      return i % 2 ? .30 : .36;
    }
  }[key];
  return until => {
    if (when < audio.currentTime) when = audio.currentTime + .1;
    while (when < until) { when += play(); step++; }
  };
}
