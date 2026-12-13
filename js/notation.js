/* notation.js - draws music with VexFlow (SVG), plus an SVG piano keyboard.

   Staff spec:
   {
     clef: 'treble' | 'bass' | 'none',
     key: 'C' | 'G' | 'F',            // key signature (optional)
     time: '4/4' | '3/4' | '2/4' | 'C', // time signature (optional)
     notes: 'c4/q d4/q [e4/8 f4/8] g4/h |',
     tempo: 'Allegro',                 // text above the stave (optional)
     brackets: [[i, j, 'S']],          // little "roof" between note i and note j (note indexes)
     hairpins: [[i, j, 'cresc']],      // < or > hairpin under the stave
     repeat: true,                     // repeat sign at the end
     width: 300, play: false, bpm: 90
   }

   Note tokens:  <keys>/<duration><mods>
     keys     : c4 | f#4 | bb3 | c4.e4.g4 (chord) | r (rest)
     duration : w h hd q qd 8
     mods     : ! red   % green   U stem up   D stem down   x hide stem
                > accent   ' staccato   ( start slur   ) end slur
                @text label under the note   ^text label above   _p dynamic under
                (use ~ for a space inside labels)
   Other tokens: [ ] beam group   | bar line   || double bar   |] final bar
*/
(function (global) {
  'use strict';
  const M = global.Music;
  const RED = '#e11d48', GREEN = '#16a34a', INK = '#1e1b4b';

  function VF() { return global.Vex && global.Vex.Flow; }

  const TOKEN = /^([a-g][#bn]?\d(?:\.[a-g][#bn]?\d)*|r)\/(w|hd|h|qd|q|8)(.*)$/;

  function parseMods(s) {
    const mods = { labels: [], above: [], dyn: null };
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '@' || c === '^' || c === '_') {
        let j = i + 1;
        while (j < s.length && !'@^_!%>\'()'.includes(s[j])) j++;
        const text = s.slice(i + 1, j).replace(/~/g, ' ');
        if (c === '@') mods.labels.push(text); else if (c === '^') mods.above.push(text); else mods.dyn = text;
        i = j; continue;
      }
      if (c === '!') mods.color = RED;
      else if (c === '%') mods.color = GREEN;
      else if (c === 'U') mods.stem = 1;
      else if (c === 'D') mods.stem = -1;
      else if (c === 'x') mods.noStem = true;
      else if (c === '>') mods.accent = true;
      else if (c === "'") mods.staccato = true;
      else if (c === '(') mods.slurStart = true;
      else if (c === ')') mods.slurEnd = true;
      i++;
    }
    return mods;
  }

  function tokenize(str) {
    return str.replace(/\|\]/g, ' |END ').replace(/\[/g, ' [ ').replace(/\]/g, ' ] ')
      .trim().split(/\s+/).filter(Boolean).map(t => t === '|END' ? '|]' : t);
  }
  function vexKey(n) { const p = M.parse(n); return p.l + (p.acc || '') + '/' + p.o; }

  function estimateWidth(spec, count) {
    let w = 30;
    if (spec.clef !== 'none') w += 45;
    if (spec.key === 'G' || spec.key === 'F') w += 22;
    if (spec.time) w += 32;
    return w + count * (spec.spacing || 42);
  }

  function renderStaff(spec) {
    const V = VF();
    const wrap = document.createElement('div');
    wrap.className = 'staff' + (spec.small ? ' small' : '');
    if (!V) { wrap.textContent = '(music notation could not load)'; return wrap; }
    const host = document.createElement('div');
    host.className = 'staff-svg';
    wrap.appendChild(host);

    const clef = spec.clef || 'treble';
    const vexClef = clef === 'none' ? 'treble' : clef;
    const tokens = tokenize(spec.notes || '');
    const tickables = [], notes = [], beams = [], slurs = [], events = [];
    const meta = [];
    let beamGroup = null, slurFrom = null;
    const keyAcc = spec.key && M.KEYS[spec.key] ? M.KEYS[spec.key].acc : {};
    let barAcc = {};

    tokens.forEach(t => {
      if (t === '[') { beamGroup = []; return; }
      if (t === ']') { if (beamGroup && beamGroup.length > 1) beams.push(beamGroup); beamGroup = null; return; }
      if (t === '|' || t === '||' || t === '|]') {
        const type = t === '|' ? V.BarlineType.SINGLE : t === '||' ? V.BarlineType.DOUBLE : V.BarlineType.END;
        tickables.push(new V.BarNote(type));
        barAcc = {};
        return;
      }
      const m = TOKEN.exec(t);
      if (!m) { console.warn('bad token', t); return; }
      const isRest = m[1] === 'r';
      const dur = m[2];
      const mods = parseMods(m[3]);
      const dotted = dur === 'hd' || dur === 'qd';
      const base = dotted ? dur[0] : dur;
      let keys, note;
      if (isRest) {
        const restKey = clef === 'bass'
          ? (base === 'w' ? 'f/3' : 'd/3')
          : (base === 'w' ? 'd/5' : 'b/4');
        note = new V.StaveNote({ keys: [restKey], duration: base + (dotted ? 'd' : '') + 'r', clef: vexClef });
        keys = [];
      } else {
        keys = m[1].split('.');
        const opts = { keys: keys.map(vexKey), duration: base + (dotted ? 'd' : ''), clef: vexClef };
        if (mods.stem) opts.stem_direction = mods.stem; else opts.auto_stem = true;
        note = new V.StaveNote(opts);
        keys.forEach((k, idx) => {
          const p = M.parse(k);
          if (p.acc) note.addModifier(new V.Accidental(p.acc), idx);
        });
        if (mods.noStem) note.setStemStyle({ strokeStyle: 'transparent', fillStyle: 'transparent' });
        if (mods.accent || mods.staccato) {
          const pos = note.getStemDirection() === 1 ? V.Modifier.Position.BELOW : V.Modifier.Position.ABOVE;
          if (mods.accent) note.addModifier(new V.Articulation('a>').setPosition(pos), 0);
          if (mods.staccato) note.addModifier(new V.Articulation('a.').setPosition(pos), 0);
        }
      }
      if (dotted) V.Dot.buildAndAttach([note], { all: true });
      if (mods.color) note.setStyle({ fillStyle: mods.color, strokeStyle: mods.color });
      if (beamGroup && base === '8' && !isRest) beamGroup.push(note);
      if (mods.slurStart) slurFrom = note;
      if (mods.slurEnd && slurFrom) { slurs.push([slurFrom, note]); slurFrom = null; }

      // sound
      const midis = keys.map(k => {
        const p = M.parse(k);
        let acc = p.acc;
        if (acc) barAcc[p.l + p.o] = acc;
        else acc = barAcc[p.l + p.o] || keyAcc[p.l] || '';
        return M.midi({ l: p.l, o: p.o, acc: acc === 'n' ? '' : acc });
      });
      events.push({ midis, beats: M.BEATS[dur] });

      tickables.push(note);
      notes.push(note);
      meta.push(mods);
    });

    // un-beamed quavers that are in a group of one still get flags (fine)
    const staveWidth = Math.max(spec.width || 0, estimateWidth(spec, tokens.filter(t => t !== '[' && t !== ']').length));
    const top = spec.tempo || meta.some(x => x.above.length) || (spec.brackets && spec.brackets.length) ? 44 : 26;
    const hasBelow = meta.some(x => x.labels.length || x.dyn) || (spec.hairpins && spec.hairpins.length);
    const height = top + 112 + (hasBelow ? 34 : 0) + (spec.extraBottom || 0);
    const renderer = new V.Renderer(host, V.Renderer.Backends.SVG);
    renderer.resize(staveWidth + 12, height);
    const ctx = renderer.getContext();
    ctx.setFillStyle(INK); ctx.setStrokeStyle(INK);

    const stave = new V.Stave(6, top, staveWidth);
    if (clef !== 'none') stave.addClef(clef);
    if (spec.key && spec.key !== 'C') stave.addKeySignature(spec.key);
    if (spec.time) stave.addTimeSignature(spec.time);
    if (spec.repeat) stave.setEndBarType(V.BarlineType.REPEAT_END);
    stave.setContext(ctx).draw();

    if (tickables.length) {
      const voice = new V.Voice({ num_beats: 4, beat_value: 4 }).setMode(V.Voice.Mode.SOFT);
      voice.addTickables(tickables);
      const vexBeams = beams.map(g => new V.Beam(g));
      const avail = stave.getNoteEndX() - stave.getNoteStartX() - 14;
      new V.Formatter().joinVoices([voice]).format([voice], Math.max(avail, 40));
      voice.draw(ctx, stave);
      vexBeams.forEach(b => b.setContext(ctx).draw());
      slurs.forEach(([a, b]) => new V.Curve(a, b, { cps: [{ x: 0, y: 12 }, { x: 0, y: 12 }] }).setContext(ctx).draw());
    }

    // labels
    const belowY = stave.getYForLine(4) + 40;
    const textAt = (x, y, text, opt) => {
      ctx.save();
      ctx.setFont(opt && opt.font || 'Nunito, Arial, sans-serif', opt && opt.size || 15, opt && opt.weight || 'bold', opt && opt.style || 'normal');
      ctx.setFillStyle(opt && opt.color || INK);
      const w = ctx.measureText ? ctx.measureText(text).width : text.length * 8;
      ctx.fillText(text, x - w / 2, y);
      ctx.restore();
    };
    const noteX = n => n.getAbsoluteX() + (n.getGlyphWidth ? n.getGlyphWidth() / 2 : 6);
    notes.forEach((n, i) => {
      const md = meta[i];
      md.labels.forEach(lb => textAt(noteX(n), belowY, lb, { color: md.color || '#6d28d9' }));
      if (md.dyn) textAt(noteX(n), belowY, md.dyn, { font: 'Georgia, serif', size: 20, weight: 'bold', style: 'italic', color: md.color || INK });
      md.above.forEach(lb => textAt(noteX(n), top - 12, lb, { color: md.color || '#6d28d9' }));
    });
    if (spec.tempo) textAt(stave.getNoteStartX() + 30, top - 14, spec.tempo, { font: 'Georgia, serif', size: 17 });
    (spec.brackets || []).forEach(([a, b, label]) => {
      if (!notes[a] || !notes[b]) return;
      const x1 = noteX(notes[a]), x2 = noteX(notes[b]);
      const yTop = Math.min(notes[a].getYs()[0], notes[b].getYs()[0], stave.getYForLine(0)) - 18;
      ctx.save(); ctx.setStrokeStyle(RED); ctx.setLineWidth(2);
      ctx.beginPath(); ctx.moveTo(x1, yTop + 8); ctx.lineTo((x1 + x2) / 2, yTop); ctx.lineTo(x2, yTop + 8); ctx.stroke();
      ctx.restore();
      if (label) textAt((x1 + x2) / 2, yTop - 5, label, { color: RED });
    });
    (spec.hairpins || []).forEach(([a, b, kind]) => {
      if (!notes[a] || !notes[b]) return;
      const x1 = noteX(notes[a]) + 4, x2 = noteX(notes[b]) - 4, y = belowY - 6;
      ctx.save(); ctx.setLineWidth(1.6); ctx.beginPath();
      if (kind === 'cresc') { ctx.moveTo(x2, y - 7); ctx.lineTo(x1, y); ctx.lineTo(x2, y + 7); }
      else { ctx.moveTo(x1, y - 7); ctx.lineTo(x2, y); ctx.lineTo(x1, y + 7); }
      ctx.stroke(); ctx.restore();
    });

    const svg = host.querySelector('svg');
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${staveWidth + 12} ${height}`);
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      const sc = spec.scale || (spec.small ? 0.92 : 1.05);
      svg.style.width = ((staveWidth + 12) * sc) + 'px';
      cropLater(svg, staveWidth + 12, height);
      svg.style.maxWidth = '100%';
      svg.style.height = 'auto';
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', spec.alt || 'music notation');
    }

    if (spec.play && events.some(e => e.midis.length)) {
      // Find each note's SVG group so we can light it up while it sounds.
      const byClass = host.querySelectorAll('.vf-stavenote');
      const noteEls = notes.map((n, i) => {
        const id = n.getAttribute && n.getAttribute('id');
        let el = null;
        if (id) {
          try { el = host.querySelector('#vf-' + CSS.escape(id)) || host.querySelector(`[id="${id}"]`); } catch (e) { el = null; }
        }
        return el || (byClass.length === notes.length ? byClass[i] : null);
      });

      const btn = document.createElement('button');
      btn.className = 'listen';
      btn.type = 'button';
      btn.innerHTML = '🔊 Listen';
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const bpm = spec.bpm || 96;
        if (wrap._animRaf) cancelAnimationFrame(wrap._animRaf);
        wrap._animRaf = null;
        const clearMarks = () => noteEls.forEach(el => el && el.classList.remove('playing', 'playing-rest'));
        clearMarks();
        const ctx = M.Sound.ensure();
        const t0 = ctx ? ctx.currentTime : 0;
        M.Sound.play(events, bpm);
        if (!ctx || !noteEls.some(Boolean)) return;

        // Sound.play starts the first note 0.05s in; walk the same beat spans.
        const spb = 60 / bpm;
        const spans = [];
        let acc = 0.05;
        events.forEach(ev => { spans.push([acc, acc + ev.beats * spb]); acc += ev.beats * spb; });
        const total = acc + 0.08;
        const oldLabel = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '🎵 Playing…';
        let cur = -1;
        const finish = () => {
          wrap._animRaf = null;
          clearMarks();
          btn.disabled = false;
          btn.innerHTML = oldLabel;
        };
        const tick = () => {
          if (!wrap.isConnected) { wrap._animRaf = null; btn.disabled = false; btn.innerHTML = oldLabel; return; }
          const now = ctx.currentTime - t0;
          const idx = spans.findIndex(([a, b]) => now >= a && now < b);
          if (idx !== cur) {
            if (cur >= 0 && noteEls[cur]) noteEls[cur].classList.remove('playing', 'playing-rest');
            cur = idx;
            if (idx >= 0 && noteEls[idx]) noteEls[idx].classList.add(events[idx].midis.length ? 'playing' : 'playing-rest');
          }
          if (now >= total) { finish(); return; }
          wrap._animRaf = requestAnimationFrame(tick);
        };
        wrap._animRaf = requestAnimationFrame(tick);
      });
      wrap.appendChild(btn);
    }
    wrap._events = events;
    return wrap;
  }

  // Trim empty space above/below the music once the SVG is on the page.
  function cropLater(svg, w, hgt) {
    let tries = 0;
    const run = () => {
      if (!svg.isConnected) { if (tries++ < 40) requestAnimationFrame(run); return; }
      try {
        const bb = svg.getBBox();
        if (!bb || !bb.height) return;
        const y0 = Math.max(0, bb.y - 10), y1 = Math.min(hgt, bb.y + bb.height + 10);
        svg.setAttribute('viewBox', `0 ${y0} ${w} ${y1 - y0}`);
        svg.removeAttribute('height');
      } catch (e) { /* ignore */ }
    };
    requestAnimationFrame(run);
  }

  // ---------- Grand staff (treble + bass with a brace) ----------
  function renderGrand(spec) {
    const V = VF();
    const wrap = document.createElement('div');
    wrap.className = 'staff grand';
    if (!V) return wrap;
    const host = document.createElement('div'); host.className = 'staff-svg'; wrap.appendChild(host);
    const width = spec.width || 320;
    const renderer = new V.Renderer(host, V.Renderer.Backends.SVG);
    renderer.resize(width + 30, 250);
    const ctx = renderer.getContext();
    const t = new V.Stave(24, 20, width).addClef('treble');
    const b = new V.Stave(24, 130, width).addClef('bass');
    if (spec.key && spec.key !== 'C') { t.addKeySignature(spec.key); b.addKeySignature(spec.key); }
    if (spec.time) { t.addTimeSignature(spec.time); b.addTimeSignature(spec.time); }
    t.setContext(ctx).draw(); b.setContext(ctx).draw();
    new V.StaveConnector(t, b).setType('brace').setContext(ctx).draw();
    new V.StaveConnector(t, b).setType('singleLeft').setContext(ctx).draw();
    new V.StaveConnector(t, b).setType('singleRight').setContext(ctx).draw();
    const build = (str, clef) => tokenize(str).filter(t => t !== '[' && t !== ']').map(tok => {
      if (tok === '|') return new V.BarNote();
      const m = TOKEN.exec(tok);
      const mods = parseMods(m[3]);
      const dotted = m[2] === 'hd' || m[2] === 'qd';
      const base = dotted ? m[2][0] : m[2];
      let n;
      if (m[1] === 'r') n = new V.StaveNote({ keys: [clef === 'bass' ? (base === 'w' ? 'f/3' : 'd/3') : (base === 'w' ? 'd/5' : 'b/4')], duration: base + (dotted ? 'd' : '') + 'r', clef });
      else {
        const keys = m[1].split('.');
        n = new V.StaveNote({ keys: keys.map(vexKey), duration: base + (dotted ? 'd' : ''), clef, auto_stem: true });
        keys.forEach((k, i) => { const p = M.parse(k); if (p.acc) n.addModifier(new V.Accidental(p.acc), i); });
      }
      if (dotted) V.Dot.buildAndAttach([n], { all: true });
      if (mods.color) n.setStyle({ fillStyle: mods.color, strokeStyle: mods.color });
      n._labels = mods.labels;
      n._beats = M.BEATS[m[2]];
      n._midis = m[1] === 'r' ? [] : m[1].split('.').map(k => {
        const p = M.parse(k);
        const acc = p.acc || (spec.key && M.KEYS[spec.key] ? M.KEYS[spec.key].acc[p.l] : '');
        return M.midi({ l: p.l, o: p.o, acc: acc === 'n' ? '' : acc });
      });
      return n;
    });
    const tn = build(spec.treble, 'treble'), bn = build(spec.bass, 'bass');
    const tv = new V.Voice({ num_beats: 4, beat_value: 4 }).setMode(V.Voice.Mode.SOFT).addTickables(tn);
    const bv = new V.Voice({ num_beats: 4, beat_value: 4 }).setMode(V.Voice.Mode.SOFT).addTickables(bn);
    const avail = t.getNoteEndX() - Math.max(t.getNoteStartX(), b.getNoteStartX()) - 14;
    const startX = Math.max(t.getNoteStartX(), b.getNoteStartX());
    t.setNoteStartX(startX); b.setNoteStartX(startX);
    new V.Formatter().joinVoices([tv]).joinVoices([bv]).format([tv, bv], avail);
    tv.draw(ctx, t); bv.draw(ctx, b);
    if (spec.labels) {
      ctx.save(); ctx.setFont('Nunito, Arial, sans-serif', 13, 'bold'); ctx.setFillStyle('#6d28d9');
      spec.labels.forEach(([staff, y, text]) => ctx.fillText(text, width - 120, staff === 'treble' ? 20 + y : 130 + y));
      ctx.restore();
    }
    const svg = host.querySelector('svg');
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${width + 30} 250`);
      svg.style.width = ((width + 30) * 1.08) + 'px'; svg.style.maxWidth = '100%'; svg.style.height = 'auto';
      cropLater(svg, width + 30, 250);
    }
    if (spec.play) {
      const btn = document.createElement('button'); btn.className = 'listen'; btn.type = 'button'; btn.innerHTML = '🔊 Listen';
      // Match each played event to the drawn notes (both staves) sounding at that beat.
      const byClass = host.querySelectorAll('.vf-stavenote');
      const elFor = (n, i) => {
        const id = n.getAttribute && n.getAttribute('id');
        let el = null;
        if (id) { try { el = host.querySelector('#vf-' + CSS.escape(id)) || host.querySelector(`[id="${id}"]`); } catch (e) { el = null; } }
        return el || (byClass.length ? byClass[i] : null);
      };
      const entries = [];
      [tn, bn].forEach(voice => {
        let a = 0;
        voice.forEach(n => {
          if (!Array.isArray(n._midis)) return;
          entries.push({ el: elFor(n, entries.length), midis: n._midis, a, b: a + n._beats });
          a += n._beats;
        });
      });
      const intervals = [];
      let totalBeats = 0;
      if (Array.isArray(spec.play)) {
        let ea = 0;
        spec.play.forEach(ev => {
          const eb = ea + ev.beats;
          entries.forEach(en => {
            if (en.el && en.midis.some(m => (ev.midis || []).includes(m)))
              intervals.push({ el: en.el, a: Math.max(en.a, ea), b: Math.min(en.b, eb) });
          });
          ea = eb;
        });
        totalBeats = ea;
      }
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const bpm = spec.bpm || 90;
        if (wrap._animRaf) cancelAnimationFrame(wrap._animRaf);
        wrap._animRaf = null;
        entries.forEach(en => en.el && en.el.classList.remove('playing', 'playing-rest'));
        const ctx = M.Sound.ensure();
        const t0 = ctx ? ctx.currentTime : 0;
        M.Sound.play(spec.play, bpm);
        if (!ctx || !intervals.length) return;
        const spb = 60 / bpm;
        const oldLabel = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '🎵 Playing…';
        const active = new Set();
        const finish = () => {
          wrap._animRaf = null;
          active.forEach(i => intervals[i].el.classList.remove('playing'));
          btn.disabled = false;
          btn.innerHTML = oldLabel;
        };
        const tick = () => {
          if (!wrap.isConnected) { wrap._animRaf = null; btn.disabled = false; btn.innerHTML = oldLabel; return; }
          const elapsed = ctx.currentTime - t0;
          const nowBeats = (elapsed - 0.05) / spb;
          intervals.forEach((iv, i) => {
            const on = nowBeats >= iv.a && nowBeats < iv.b;
            if (on && !active.has(i)) { active.add(i); iv.el.classList.add('playing'); }
            if (!on && active.has(i)) { active.delete(i); iv.el.classList.remove('playing'); }
          });
          if (elapsed >= 0.05 + totalBeats * spb + 0.08) { finish(); return; }
          wrap._animRaf = requestAnimationFrame(tick);
        };
        wrap._animRaf = requestAnimationFrame(tick);
      });
      wrap.appendChild(btn);
    }
    return wrap;
  }

  // ---------- Piano keyboard ----------
  // opts: { start: 'c4', whites: 15, labels: 'all' | 'c' | 'none', marks: { 'c4': {color, text} },
  //         onKey(noteName), sharps: false, height }
  const BLACK_AFTER = { c: 'c#', d: 'd#', f: 'f#', g: 'g#', a: 'a#' };
  function keyboard(opts) {
    opts = opts || {};
    const start = M.dIndex(opts.start || 'c4');
    const whites = opts.whites || 15;
    const W = 34, H = opts.height || 150, BW = 21, BH = H * 0.62;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${whites * W + 2} ${H + 2}`);
    svg.setAttribute('class', 'keyboard');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'piano keyboard');
    const marks = opts.marks || {};
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const blacks = [];
    for (let i = 0; i < whites; i++) {
      const n = M.fromIndex(start + i);
      const name = n.l + n.o;
      const g = mk('g', { class: 'key white', 'data-note': name, tabindex: opts.onKey ? 0 : -1 });
      const mark = marks[name];
      g.appendChild(mk('rect', { x: i * W + 1, y: 1, width: W, height: H, rx: 4, fill: mark ? mark.color : '#fff', stroke: '#334155', 'stroke-width': 1.5 }));
      const showLabel = opts.labels === 'all' || (opts.labels === 'c' && n.l === 'c') || (mark && mark.text);
      if (showLabel) {
        const t = mk('text', { x: i * W + 1 + W / 2, y: H - 12, 'text-anchor': 'middle', class: 'key-label' });
        t.textContent = mark && mark.text ? mark.text : n.l.toUpperCase();
        g.appendChild(t);
      }
      svg.appendChild(g);
      if (BLACK_AFTER[n.l] && i < whites - 1) {
        const bname = BLACK_AFTER[n.l] + n.o;
        blacks.push({ x: (i + 1) * W + 1 - BW / 2, name: bname });
      }
    }
    blacks.forEach(b => {
      const g = mk('g', { class: 'key black', 'data-note': b.name, tabindex: opts.onKey && opts.blackClickable ? 0 : -1 });
      const mark = marks[b.name];
      g.appendChild(mk('rect', { x: b.x, y: 1, width: BW, height: BH, rx: 3, fill: mark ? mark.color : '#1e293b' }));
      if (mark && mark.text) {
        const t = mk('text', { x: b.x + BW / 2, y: BH - 8, 'text-anchor': 'middle', class: 'key-label black-label' });
        t.textContent = mark.text; g.appendChild(t);
      }
      svg.appendChild(g);
    });
    svg.addEventListener('click', e => {
      const g = e.target.closest('.key');
      if (!g) return;
      const name = g.getAttribute('data-note');
      M.Sound.note(name.replace('#', '#'));
      g.classList.add('pressed');
      setTimeout(() => g.classList.remove('pressed'), 250);
      if (opts.onKey && (!g.classList.contains('black') || opts.blackClickable)) opts.onKey(name, g);
    });
    svg.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.key'); if (g) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }
    });
    const wrap = document.createElement('div');
    wrap.className = 'keyboard-wrap';
    wrap.appendChild(svg);
    return wrap;
  }

  global.Notation = { renderStaff, renderGrand, keyboard, RED, GREEN };
})(window);
