/* music.js - music theory helpers + simple Web Audio piano.
   Everything here is plain JavaScript with no build step. */
(function (global) {
  'use strict';

  const LETTERS = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];
  const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const ACC_SEMI = { '#': 1, b: -1, n: 0, '': 0 };

  // ---------- Notes ----------
  // A note is written like "c4", "f#4", "bb3" (letter, accidental?, octave).
  function parse(str) {
    const m = /^([a-g])([#bn]?)(\d)$/.exec(str);
    if (!m) throw new Error('Bad note ' + str);
    return { l: m[1], acc: m[2], o: +m[3] };
  }
  function str(n) { return n.l + (n.acc || '') + n.o; }
  function dIndex(n) { if (typeof n === 'string') n = parse(n); return n.o * 7 + LETTERS.indexOf(n.l); }
  function fromIndex(i, acc) { return { l: LETTERS[((i % 7) + 7) % 7], o: Math.floor(i / 7), acc: acc || '' }; }
  function midi(n) { if (typeof n === 'string') n = parse(n); return (n.o + 1) * 12 + SEMI[n.l] + ACC_SEMI[n.acc || '']; }
  function nice(n, withOctave) {
    if (typeof n === 'string') n = parse(n);
    const a = n.acc === '#' ? '♯' : n.acc === 'b' ? '♭' : n.acc === 'n' ? '♮' : '';
    return n.l.toUpperCase() + a + (withOctave ? n.o : '');
  }
  function letterName(n) { if (typeof n === 'string') n = parse(n); return n.l.toUpperCase(); }

  // position on the stave: 0 = bottom line, 1 = first space, 2 = second line ...
  const BOTTOM = { treble: dIndex('e4'), bass: dIndex('g2') };
  function staffPos(n, clef) { return dIndex(n) - BOTTOM[clef]; }
  function isLine(n, clef) { const p = staffPos(n, clef); return ((p % 2) + 2) % 2 === 0; }

  // Grade 1 ranges (letters only, no accidentals)
  function rangeNotes(lo, hi) {
    const out = [];
    for (let i = dIndex(lo); i <= dIndex(hi); i++) out.push(str(fromIndex(i)));
    return out;
  }
  const RANGE = {
    treble: rangeNotes('b3', 'a5'),
    bass: rangeNotes('e2', 'd4'),
    trebleStaff: rangeNotes('e4', 'f5'),
    bassStaff: rangeNotes('g2', 'a3')
  };

  // ---------- Keys ----------
  const KEYS = {
    C: { name: 'C major', tonic: 'c', acc: {}, sig: 'C', sigText: 'no sharps or flats' },
    G: { name: 'G major', tonic: 'g', acc: { f: '#' }, sig: 'G', sigText: 'one sharp (F♯)' },
    F: { name: 'F major', tonic: 'f', acc: { b: 'b' }, sig: 'F', sigText: 'one flat (B♭)' }
  };
  // one octave scale starting on a given octave. returns array of note strings (8 notes)
  function scale(key, octave, withAcc) {
    const k = KEYS[key];
    const start = dIndex(k.tonic + octave);
    const out = [];
    for (let i = 0; i < 8; i++) {
      const n = fromIndex(start + i);
      if (withAcc !== false && k.acc[n.l]) n.acc = k.acc[n.l];
      out.push(str(n));
    }
    return out;
  }
  function triad(key, octave, withAcc) { const s = scale(key, octave, withAcc); return [s[0], s[2], s[4]]; }
  function arpeggio(key, octave, withAcc) { const s = scale(key, octave, withAcc); return [s[0], s[2], s[4], s[7], s[4], s[2], s[0]]; }

  // ---------- Intervals ----------
  const INTERVAL_NAMES = { 1: 'Unison', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', 6: '6th', 7: '7th', 8: 'Octave' };
  function intervalNumber(a, b) { return Math.abs(dIndex(b) - dIndex(a)) + 1; }

  // ---------- Rhythm ----------
  const BEATS = { w: 4, hd: 3, h: 2, qd: 1.5, q: 1, '8': 0.5 };
  const VALUE_NAMES = {
    w: { uk: 'Semibreve', us: 'Whole note', beats: 4 },
    hd: { uk: 'Dotted minim', us: 'Dotted half note', beats: 3 },
    h: { uk: 'Minim', us: 'Half note', beats: 2 },
    q: { uk: 'Crotchet', us: 'Quarter note', beats: 1 },
    '8': { uk: 'Quaver', us: 'Eighth note', beats: 0.5 }
  };
  const REST_NAMES = {
    w: { uk: 'Semibreve rest', us: 'Whole rest', beats: 4 },
    h: { uk: 'Minim rest', us: 'Half rest', beats: 2 },
    q: { uk: 'Crotchet rest', us: 'Quarter rest', beats: 1 }
  };
  function beatsText(b) {
    if (b === 0.5) return '½ beat';
    if (b === 1.5) return '1½ beats';
    return b + (b === 1 ? ' beat' : ' beats');
  }

  // ---------- Little helpers used everywhere ----------
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function rand(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }

  // ---------- Audio ----------
  const Sound = {
    ctx: null,
    enabled: true,
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, start, dur, vol, type) {
      const ctx = this.ensure(); if (!ctx) return;
      const t0 = ctx.currentTime + start;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.35);
      g.connect(ctx.destination);
      const partials = type === 'blip' ? [[1, 1, 'sine']] : [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.12, 'sine']];
      partials.forEach(([mult, amp, wave]) => {
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = wave; o.frequency.value = freq * mult; og.gain.value = amp;
        o.connect(og); og.connect(g);
        o.start(t0); o.stop(t0 + dur + 0.4);
      });
    },
    midiFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); },
    note(n, start, dur) { this.tone(this.midiFreq(typeof n === 'number' ? n : midi(n)), start || 0, dur || 0.6, 0.22); },
    // events: [{midis:[..], beats:n}] ; bpm = crotchet beats per minute
    play(events, bpm) {
      const spb = 60 / (bpm || 92);
      let t = 0.05;
      events.forEach(ev => {
        (ev.midis || []).forEach(m => this.tone(this.midiFreq(m), t, ev.beats * spb * 0.9, ev.vol || 0.2));
        t += ev.beats * spb;
      });
      return t;
    },
    click(start, accent) { this.tone(accent ? 1760 : 1320, start, 0.03, accent ? 0.25 : 0.12, 'blip'); },
    correct() { this.tone(784, 0, 0.12, 0.15, 'blip'); this.tone(1175, 0.1, 0.25, 0.15, 'blip'); },
    wrong() { this.tone(220, 0, 0.25, 0.12, 'blip'); this.tone(196, 0.15, 0.3, 0.1, 'blip'); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.13, i === 3 ? 0.6 : 0.15, 0.16)); }
  };

  global.Music = {
    LETTERS, parse, str, dIndex, fromIndex, midi, nice, letterName, staffPos, isLine,
    RANGE, KEYS, scale, triad, arpeggio, INTERVAL_NAMES, intervalNumber,
    BEATS, VALUE_NAMES, REST_NAMES, beatsText, pick, shuffle, rand, Sound
  };
})(window);
