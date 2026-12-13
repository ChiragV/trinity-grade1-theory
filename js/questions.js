/* questions.js - question generators. Each skill makes a fresh random question every time,
   so practising the same skill again gives new examples (great for repetition!).

   A question looks like:
   { prompt, visual, options:[{text|staff}], answer, explain, explainVisual, type:'mc'|'keys', answerPc }
   visual / explainVisual can be { staff: spec } | { grand: spec } | { kb: opts } | { html } */
(function (global) {
  'use strict';
  const M = global.Music;
  const { pick, shuffle, rand, nice } = M;

  // ---------- helpers ----------
  function mc(prompt, correct, wrongs, extra) {
    const opts = shuffle([correct].concat(wrongs.slice(0, extra && extra.max ? extra.max - 1 : 3)));
    const q = Object.assign({ type: 'mc', prompt, options: opts.map(o => (typeof o === 'string' || typeof o === 'number') ? { text: String(o) } : o) }, extra || {});
    q.answer = opts.indexOf(correct);
    return q;
  }
  // facts: [prompt, correct, [wrongs], explain]
  function fact(list) {
    return () => {
      const [p, c, w, e, vis] = pick(list);
      return mc(p, c, shuffle(w), { explain: e, visual: vis || null });
    };
  }
  const uniq = arr => arr.filter((x, i) => arr.indexOf(x) === i);
  function staffOpt(spec, key) { return { staff: Object.assign({ small: true }, spec), key: key }; }
  function mcStaff(prompt, correctSpec, wrongSpecs, extra) {
    const c = staffOpt(correctSpec, 'c');
    const opts = shuffle([c].concat(wrongSpecs.map((s, i) => staffOpt(s, 'w' + i))));
    return Object.assign({ type: 'mc', prompt, options: opts, answer: opts.indexOf(c), layout: 'grid' }, extra || {});
  }
  const letterNote = (l, o) => l + o;
  function randomNote(clef, staffOnly) { return pick(staffOnly ? M.RANGE[clef + 'Staff'] : M.RANGE[clef]); }
  const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

  // a little rhythm on the middle line. units fill exactly `beats` crotchet beats
  const R = 'b4';
  function rhythmBar(beats, opts) {
    opts = opts || {};
    const allowed = opts.allowed || ['w', 'hd', 'h', 'q', '88', 'qr', 'hr'];
    const out = [];
    let left = beats, pos = 0;
    while (left > 0) {
      const fits = allowed.filter(u => {
        const b = { w: 4, hd: 3, h: 2, q: 1, '88': 1, '8888': 2, qr: 1, hr: 2 }[u];
        if (b > left) return false;
        if ((u === 'hr' || u === '8888') && beats === 4 && pos % 2 !== 0) return false; // keep rests/beams tidy
        if (u === 'hr' && beats === 3) return false;
        return true;
      });
      const u = pick(fits.length ? fits : ['q']);
      const b = { w: 4, hd: 3, h: 2, q: 1, '88': 1, '8888': 2, qr: 1, hr: 2 }[u];
      const p = opts.pitch ? opts.pitch() : R;
      if (u === '88') out.push(`[${p}/8 ${opts.pitch ? opts.pitch() : R}/8]`);
      else if (u === '8888') out.push(`[${p}/8 ${R}/8 ${R}/8 ${R}/8]`);
      else if (u === 'qr') out.push('r/q');
      else if (u === 'hr') out.push('r/h');
      else out.push(`${p}/${u}`);
      left -= b; pos += b;
    }
    return out.join(' ');
  }

  const NOTE_SYMBOL = { w: 'Semibreve', h: 'Minim', hd: 'Dotted minim', q: 'Crotchet', '8': 'Quaver' };

  // ---------- word lists for "secret word" questions ----------
  const WORDS = ['BAG', 'BED', 'CAB', 'DAD', 'FED', 'BEE', 'ADD', 'EGG', 'AGE', 'ACE', 'BAD', 'FAB', 'GAB',
    'CAGE', 'FACE', 'BEAD', 'CAFE', 'DEAF', 'FADE', 'EDGE', 'BABE', 'DEED', 'FEED', 'BADGE', 'CABBAGE', 'BAGGAGE', 'DECADE', 'ACCEDE'];

  // ---------- term glossary ----------
  const TERMS = [
    ['pp', 'pianissimo', 'very soft'], ['p', 'piano', 'soft'], ['mp', 'mezzo piano', 'medium soft'],
    ['mf', 'mezzo forte', 'medium loud'], ['f', 'forte', 'loud'], ['ff', 'fortissimo', 'very loud']
  ];
  const WORDS_MEANING = [
    ['crescendo (cresc.)', 'getting gradually louder'], ['diminuendo (dim.)', 'getting gradually softer'],
    ['legato', 'smoothly'], ['staccato', 'short and detached (bouncy!)'], ['accent', 'play that note with extra push'],
    ['Andante', 'at a walking pace'], ['Allegro', 'fast (and lively)'], ['Moderato', 'at a moderate (medium) speed'],
    ['ritenuto (rit.)', 'getting gradually slower'], ['slur', 'play the notes under it smoothly'],
    ['repeat marks', 'play that section again']
  ];

  // ---------- pieces for analysis ----------
  const PIECES = [
    {
      title: 'Sunny Steps', clef: 'treble', key: 'C', time: '3/4', tempo: 'Allegro',
      notes: "c4/q_p e4/q^* g4/q^* | e5/h> d5/q | [c5/8( b4/8] a4/q g4/q) | f4/q' e4/q' d4/q' | c4/q e4/q g4/q | c5/hd |]",
      facts: {
        key: 'C major', beats: 3, tempoMeaning: 'Fast', startDyn: 'Softly (piano)', interval: '3rd',
        lowest: 'C', highest: 'E', staccatoBar: 'Bar 4', slur: 'Play the notes smoothly', accent: 'Bar 2',
        arpeggio: 'Bar 1 and bar 5', ending: 'On the tonic, C (doh)'
      }
    },
    {
      title: 'Lazy River', clef: 'bass', key: 'F', time: '4/4', tempo: 'Andante',
      notes: "f2/h_mf a2/h^* | c3/h^* [b2/8 a2/8 g2/8 a2/8] | f2/q( g2/q a2/q b2/q) | c3/w | a2/q g2/q c3/q e2/q | f2/w |]",
      facts: {
        key: 'F major', beats: 4, tempoMeaning: 'At a walking pace', startDyn: 'Medium loud (mezzo forte)', interval: '3rd',
        lowest: 'E', highest: 'C', slur: 'Play the notes smoothly', ending: 'On the tonic, F (doh)'
      }
    },
    {
      title: 'Marching Mouse', clef: 'treble', key: 'G', time: '2/4', tempo: 'Moderato',
      notes: "g4/q_f^* b4/q | d5/q^* r/q | [c5/8 b4/8 a4/8 g4/8] | f4/h | g4/q> d4/q | g4/h |]",
      repeat: false,
      facts: {
        key: 'G major', beats: 2, tempoMeaning: 'At a moderate (medium) speed', startDyn: 'Loudly (forte)', interval: '5th',
        lowest: 'D', highest: 'D', ending: 'On the tonic, G (doh)', rest: 'A crotchet rest (1 beat of silence)'
      }
    }
  ];

  // ================== GENERATORS ==================
  const G = {};

  // ----- 1. Stave -----
  G['stave-facts'] = fact([
    ['How many lines does a stave have?', '5', ['4', '6', '3'], 'A stave always has <b>5 lines</b> (and 4 spaces between them).'],
    ['What do we call the 5 lines that music is written on?', 'A stave', ['A ladder', 'A clef', 'A bar'], 'Music sits on a <b>stave</b>: 5 lines with 4 spaces in between.'],
    ['How many spaces are there between the lines of a stave?', '4', ['5', '3', '6'], '5 lines make <b>4 spaces</b> in between.'],
    ['What shape should a note-head be?', 'Oval (like an egg)', ['Perfectly round', 'Square', 'Triangle'], 'Note-heads are <b>oval</b>, a bit like a tilted egg. 🥚'],
    ['Notes written near the TOP of the stave sound…', 'High', ['Low', 'Loud', 'Short'], 'Higher on the stave = <b>higher</b> sound. Lower on the stave = lower sound.'],
    ['Notes written near the BOTTOM of the stave sound…', 'Low', ['High', 'Soft', 'Long'], 'Lower on the stave = <b>lower</b> sound, like going down stairs. 🪜']
  ]);

  G['line-or-space'] = () => {
    const clef = pick(['treble', 'bass']);
    const n = randomNote(clef, true);
    const line = M.isLine(n, clef);
    return mc('Is this note on a <b>line</b> or in a <b>space</b>?', line ? 'On a line' : 'In a space', [line ? 'In a space' : 'On a line'], {
      visual: { staff: { clef, notes: `${n}/w` } },
      explain: line ? 'The line goes right through the middle of the note-head, so it is <b>on a line</b>.' : 'The note-head sits between two lines, so it is <b>in a space</b>.'
    });
  };

  G['which-line'] = () => {
    const clef = 'treble';
    const n = randomNote(clef, true);
    const p = M.staffPos(n, clef);
    if (p % 2 === 0) {
      const num = p / 2 + 1;
      return mc('Counting up from the <b>bottom</b>, which line is this note on?', ORD[num] + ' line',
        [1, 2, 3, 4, 5].filter(x => x !== num).map(x => ORD[x] + ' line'), {
          visual: { staff: { clef, notes: `${n}/w` } }, explain: `Count the lines from the bottom: 1, 2… The note is on the <b>${ORD[num]} line</b>.`
        });
    }
    const num = (p + 1) / 2;
    return mc('Counting up from the <b>bottom</b>, which space is this note in?', ORD[num] + ' space',
      [1, 2, 3, 4].filter(x => x !== num).map(x => ORD[x] + ' space'), {
        visual: { staff: { clef, notes: `${n}/w` } }, explain: `Count the spaces from the bottom. The note is in the <b>${ORD[num]} space</b>.`
      });
  };

  G['stem-rule'] = () => {
    const clef = pick(['treble', 'bass']);
    const pool = M.RANGE[clef + 'Staff'].filter(n => M.staffPos(n, clef) !== 4);
    const n = pick(pool);
    const high = M.staffPos(n, clef) > 4;
    const right = high ? 'D' : 'U', wrong = high ? 'U' : 'D';
    return mcStaff('Which note has its stem drawn the <b>right</b> way?',
      { clef, notes: `${n}/q${right}` }, [{ clef, notes: `${n}/q${wrong}` }], {
        explain: high ? 'This note is <b>above the middle line</b>, so the stem goes <b>down</b> on the left side.' : 'This note is <b>below the middle line</b>, so the stem goes <b>up</b> on the right side.',
        explainVisual: { staff: { clef, notes: `${n}/q${right}%` } }
      });
  };

  G['high-low'] = () => {
    const clef = pick(['treble', 'bass']);
    let a = randomNote(clef, true), b = randomNote(clef, true);
    while (a === b) b = randomNote(clef, true);
    const higher = M.dIndex(b) > M.dIndex(a) ? 'The second note' : 'The first note';
    return mc('Which note sounds <b>higher</b>?', higher, [higher === 'The first note' ? 'The second note' : 'The first note'], {
      visual: { staff: { clef, notes: `${a}/w ${b}/w`, play: true } },
      explain: `The ${higher === 'The first note' ? 'first' : 'second'} note is written <b>higher up</b> the stave, so it sounds higher. Press 🔊 to hear!`
    });
  };

  // ----- 2. Clefs and Middle C -----
  G['clef-facts'] = fact([
    ['Another name for the treble clef is the…', 'G clef', ['F clef', 'C clef', 'High clef'], 'The treble clef curls around the line where <b>G</b> lives, so it is also called the <b>G clef</b>.'],
    ['Another name for the bass clef is the…', 'F clef', ['G clef', 'B clef', 'Low clef'], 'The bass clef\'s two dots sit either side of the line where <b>F</b> lives, so it is the <b>F clef</b>.'],
    ['The treble clef is used for…', 'Higher notes', ['Lower notes', 'Rests only', 'Drums'], 'Treble clef = <b>higher</b> notes (usually the right hand on piano).'],
    ['The bass clef is used for…', 'Lower notes', ['Higher notes', 'Rests only', 'Quiet notes'], 'Bass clef = <b>lower</b> notes (usually the left hand on piano).'],
    ['Which letters do we use to name notes?', 'A B C D E F G', ['A to Z', 'A B C D E', '1 to 7'], 'Only <b>7 letters</b>: A B C D E F G, then they start again!'],
    ['The treble clef curls around which line?', 'The 2nd line (G)', ['The 4th line (F)', 'The middle line (B)', 'The top line (F)'], 'The curly middle of the treble clef wraps round the <b>2nd line</b>, where G sits.'],
    ['The two dots of the bass clef go either side of which line?', 'The 4th line (F)', ['The 2nd line (G)', 'The bottom line', 'The middle line'], 'The two dots hug the <b>4th line</b> from the bottom: that is where F lives.'],
    ['A short extra line for notes above or below the stave is called a…', 'Leger line', ['Bar line', 'Stem', 'Beam'], 'A <b>leger line</b> is a tiny extra line, like a little ladder step off the stave.'],
    ['Middle C in the TREBLE clef is usually played by the…', 'Right hand', ['Left hand', 'Nose', 'Both feet'], 'When Middle C is in the treble clef, the <b>right hand</b> usually plays it.'],
    ['Middle C in the BASS clef is usually played by the…', 'Left hand', ['Right hand', 'Elbow', 'Pedal'], 'When Middle C is in the bass clef, the <b>left hand</b> usually plays it.'],
    ['Why is Middle C called "middle"?', 'It is near the middle of the piano', ['It is the loudest note', 'It is always in the middle line', 'It is the shortest note'], 'Middle C sits near the <b>middle of the keyboard</b> (and between the two clefs).']
  ]);

  G['clef-id'] = () => {
    const clef = pick(['treble', 'bass']);
    return mc('Which clef is this?', clef === 'treble' ? 'Treble clef (G clef)' : 'Bass clef (F clef)',
      [clef === 'treble' ? 'Bass clef (F clef)' : 'Treble clef (G clef)'], {
        visual: { staff: { clef, notes: '', width: 160 } },
        explain: clef === 'treble' ? 'The swirly one is the <b>treble clef</b>. 🌀' : 'The one with two dots is the <b>bass clef</b>. 👀'
      });
  };

  G['middle-c'] = () => {
    const clef = pick(['treble', 'bass']);
    const wrong = clef === 'treble' ? ['c5', 'a5', 'a3'] : ['c3', 'e2', 'a3'];
    const wrongBass = clef === 'treble' ? [{ clef: 'bass', notes: 'c3/w' }] : [{ clef: 'treble', notes: 'c5/w' }];
    const ws = shuffle(wrong).slice(0, 2).map(n => ({ clef, notes: n + '/w' })).concat(wrongBass);
    return mcStaff('Which picture shows <b>Middle C</b>? 🎯', { clef, notes: 'c4/w' }, ws, {
      explain: clef === 'treble' ? 'In the treble clef, Middle C sits on its own little <b>leger line just below</b> the stave.' : 'In the bass clef, Middle C sits on its own little <b>leger line just above</b> the stave.',
      explainVisual: { grand: { treble: 'c4/w', bass: 'c4/w', width: 200 } }
    });
  };

  // ----- 3 & 4. Note names -----
  function nameNote(clef) {
    return () => {
      const n = randomNote(clef);
      return {
        type: 'keys', prompt: `Tap the piano key with the same <b>letter name</b> as this note.`,
        visual: { staff: { clef, notes: `${n}/w`, play: true } },
        kb: { start: 'c4', whites: 14, labels: 'all' },
        answerPc: M.midi(n.replace(/\d/, '4')) % 12,
        answerText: M.letterName(n),
        explain: `This note is <b>${M.letterName(n)}</b>.` + (n === 'c4' ? ' It is Middle C!' : '')
      };
    };
  }
  G['name-treble'] = nameNote('treble');
  G['name-bass'] = nameNote('bass');

  function findNote(clef) {
    return () => {
      const target = randomNote(clef);
      const L = M.letterName(target);
      const others = shuffle(M.RANGE[clef].filter(n => M.letterName(n) !== L)).slice(0, 3);
      return mcStaff(`Which one is <b>${L}</b>?`, { clef, notes: target + '/w' }, others.map(n => ({ clef, notes: n + '/w' })), {
        explain: `This is <b>${L}</b>.`, explainVisual: { staff: { clef, notes: target + '/w%' } }
      });
    };
  }
  G['find-treble'] = findNote('treble');
  G['find-bass'] = findNote('bass');

  function secretWord(clef) {
    return () => {
      const word = pick(WORDS);
      const tokens = word.split('').map(ch => {
        const opts = M.RANGE[clef].filter(n => M.letterName(n) === ch);
        return pick(opts) + '/q';
      }).join(' ');
      const wrongs = shuffle(WORDS.filter(w => w !== word && w.length === word.length)).slice(0, 3);
      while (wrongs.length < 3) wrongs.push(shuffle(word.split('')).join(''));
      return mc('🕵️ Secret word! What word do these notes spell?', word, uniq(wrongs).filter(w => w !== word), {
        visual: { staff: { clef, notes: tokens, play: true } },
        explain: `The notes spell <b>${word.split('').join(' - ')}</b>!`
      });
    };
  }
  G['word-treble'] = secretWord('treble');
  G['word-bass'] = secretWord('bass');

  // ----- 5. Note values -----
  const VALS = ['w', 'h', 'hd', 'q', '8'];
  G['value-name'] = () => {
    const v = pick(VALS);
    const n = pick(['g4', 'a4', 'f4', 'd5', 'c5', 'e4']);
    return mc('What is this note called?', NOTE_SYMBOL[v], shuffle(VALS.filter(x => x !== v).map(x => NOTE_SYMBOL[x])), {
      visual: { staff: { clef: 'treble', notes: `${n}/${v}`, width: 160 } },
      explain: `This is a <b>${NOTE_SYMBOL[v]}</b>. It lasts <b>${M.beatsText(M.BEATS[v])}</b>.`
    });
  };
  G['value-beats'] = () => {
    const v = pick(VALS);
    const n = pick(['g4', 'a4', 'f4', 'd5', 'c5', 'e4']);
    const c = M.beatsText(M.BEATS[v]);
    return mc(`How many crotchet beats does this <b>${NOTE_SYMBOL[v].toLowerCase()}</b> last?`, c,
      shuffle(['½ beat', '1 beat', '2 beats', '3 beats', '4 beats'].filter(x => x !== c)), {
        visual: { staff: { clef: 'treble', notes: `${n}/${v}`, width: 160 } },
        explain: `A ${NOTE_SYMBOL[v].toLowerCase()} lasts <b>${c}</b>.`
      });
  };
  function addUp(withRests) {
    return () => {
      const pool = withRests ? ['w', 'h', 'hd', 'q', '88', 'qr', 'hr', 'wr'] : ['w', 'h', 'hd', 'q', '88'];
      const count = rand(2, 3);
      const parts = [];
      let total = 0;
      for (let i = 0; i < count; i++) {
        const u = pick(pool);
        if (u === '88') { parts.push('[g4/8 g4/8]'); total += 1; }
        else if (u.endsWith('r')) { parts.push('r/' + u[0]); total += M.BEATS[u[0]]; }
        else { parts.push('g4/' + u); total += M.BEATS[u]; }
      }
      if (withRests && !parts.some(p => p.startsWith('r'))) { parts[0] = 'r/q'; total = 0; parts.forEach(p => { total += p.startsWith('[') ? 1 : M.BEATS[p.split('/')[1]]; }); }
      const wrongs = uniq([total - 1, total + 1, total + 2, total - 2, total + 0.5].filter(x => x > 0 && x !== total)).slice(0, 3);
      return mc('Add up the crotchet beats. How many altogether? ➕', String(total), shuffle(wrongs.map(String)), {
        visual: { staff: { clef: 'none', notes: parts.join(' '), spacing: 55 } },
        explain: 'Add each one: ' + parts.map(p => {
          if (p.startsWith('[')) return '2 quavers = 1';
          const d = p.split('/')[1];
          return (p.startsWith('r') ? M.REST_NAMES[d].uk.toLowerCase() : NOTE_SYMBOL[d].toLowerCase()) + ' = ' + M.BEATS[d];
        }).join(', ') + `. Total = <b>${total}</b>.`
      });
    };
  }
  G['add-beats'] = addUp(false);
  G['value-facts'] = fact([
    ['In America, a crotchet is called a…', 'Quarter note', ['Half note', 'Whole note', 'Eighth note'], 'Crotchet = <b>quarter note</b>. (It is a quarter of a semibreve.)'],
    ['In America, a minim is called a…', 'Half note', ['Quarter note', 'Whole note', 'Eighth note'], 'Minim = <b>half note</b>. (Half of a semibreve.)'],
    ['In America, a semibreve is called a…', 'Whole note', ['Half note', 'Quarter note', 'Big note'], 'Semibreve = <b>whole note</b>.'],
    ['In America, a quaver is called an…', 'Eighth note', ['Quarter note', 'Half note', 'Whole note'], 'Quaver = <b>eighth note</b>. (8 quavers fit in a semibreve!)'],
    ['A dot after a note makes it longer by…', 'Half of its value', ['Double its value', '1 more beat always', 'Nothing'], 'A dot adds <b>half the note\'s value</b>: minim (2) + dot (1) = 3 beats.'],
    ['How many quavers fit into one crotchet beat?', '2', ['1', '3', '4'], '<b>Two</b> quavers make one crotchet beat. 🍒'],
    ['How many crotchets fit into a semibreve?', '4', ['2', '3', '8'], 'A semibreve lasts 4 beats, so <b>4 crotchets</b> fit inside.'],
    ['Minim + crotchet lasts the same as a…', 'Dotted minim', ['Semibreve', 'Quaver', 'Crotchet'], '2 + 1 = 3 beats = a <b>dotted minim</b>.']
  ]);

  // ----- 6. Rests -----
  const RVALS = ['w', 'h', 'q'];
  G['rest-name'] = () => {
    const v = pick(RVALS);
    return mc('What is this rest called? 🤫', M.REST_NAMES[v].uk, RVALS.filter(x => x !== v).map(x => M.REST_NAMES[x].uk), {
      visual: { staff: { clef: 'treble', notes: `r/${v}`, width: 160 } },
      explain: `This is a <b>${M.REST_NAMES[v].uk}</b>: ${M.beatsText(M.REST_NAMES[v].beats)} of silence.` + (v === 'w' ? ' It hangs down from the line like a submarine! 🛳️' : v === 'h' ? ' It sits on top of the line like a hat. 🎩' : '')
    });
  };
  G['rest-beats'] = () => {
    const v = pick(RVALS);
    const c = M.beatsText(M.REST_NAMES[v].beats);
    return mc('How many beats of silence is this rest?', c, ['1 beat', '2 beats', '3 beats', '4 beats'].filter(x => x !== c), {
      visual: { staff: { clef: 'treble', notes: `r/${v}`, width: 160 } },
      explain: `A ${M.REST_NAMES[v].uk.toLowerCase()} = <b>${c}</b> of silence.`
    });
  };
  G['add-beats-rests'] = addUp(true);
  G['rest-facts'] = fact([
    ['Which rest HANGS DOWN from a line?', 'Semibreve rest', ['Minim rest', 'Crotchet rest', 'Quaver'], 'Think "<b>semibreve submarine</b>": it hangs down below the line. 🛳️'],
    ['Which rest SITS ON TOP of a line?', 'Minim rest', ['Semibreve rest', 'Crotchet rest', 'Dotted rest'], 'The <b>minim rest</b> sits on top of the middle line, like a hat. 🎩'],
    ['For a whole bar of silence in ANY time signature, use a…', 'Semibreve rest', ['Minim rest', 'Crotchet rest', 'Dotted minim rest'], 'A <b>semibreve rest</b> means "a whole bar of silence", whatever the time signature.'],
    ['For 3 beats of silence at Grade 1 you write…', 'A minim rest and a crotchet rest', ['A dotted minim rest', 'A semibreve rest', 'Three minim rests'], 'We do <b>not</b> dot rests here. Write a <b>minim rest + crotchet rest</b> (2 + 1).'],
    ['A rest tells you to…', 'Be silent for some beats', ['Play louder', 'Play faster', 'Repeat the music'], 'A rest is a <b>silence</b>. Keep counting while you rest!']
  ]);

  // ----- 7. Bars & time signatures -----
  G['time-facts'] = fact([
    ['In a time signature, the TOP number tells you…', 'How many beats are in each bar', ['How fast to play', 'How loud to play', 'Which hand to use'], 'Top number = <b>how many beats</b> in each bar.'],
    ['At Grade 1, the BOTTOM number 4 means the beats are…', 'Crotchets', ['Minims', 'Quavers', 'Semibreves'], 'A bottom number of <b>4</b> means we count in <b>crotchet</b> beats.'],
    ['The sign C (common time) means the same as…', '4/4', ['3/4', '2/4', '2/2'], '<b>C</b> stands for common time, which is another way to write <b>4/4</b>.'],
    ['The line that divides music into bars is called a…', 'Bar line', ['Leger line', 'Beam', 'Stave'], 'A <b>bar line</b> separates one bar from the next.'],
    ['A double bar line (one thin, one thick) at the end means…', 'The end of the piece', ['Play faster', 'Repeat 3 times', 'Take a breath'], 'The <b>double bar line</b> shows the end of the music. 🏁'],
    ['Which beat of a bar usually feels a little stronger?', 'The first beat', ['The last beat', 'The middle beat', 'None of them'], 'The <b>first beat</b> of each bar feels a bit stronger: ONE two three, ONE two three…']
  ]);
  G['beats-in-bar'] = () => {
    const t = pick(['2/4', '3/4', '4/4', 'C']);
    const n = t === 'C' ? 4 : +t[0];
    return mc('How many crotchet beats go in each bar here?', String(n), ['2', '3', '4', '1'].filter(x => x !== String(n)), {
      visual: { staff: { clef: 'treble', time: t, notes: rhythmBar(n, { pitch: () => pick(['e4', 'g4', 'a4', 'c5']) }) + ' | ' + rhythmBar(n, { pitch: () => pick(['f4', 'g4', 'b4', 'd5']) }) + ' |]', play: true } },
      explain: t === 'C' ? '<b>C</b> means common time = 4/4, so <b>4 beats</b> in each bar.' : `The top number is <b>${n}</b>, so there are ${n} crotchet beats in each bar.`
    });
  };
  G['which-time'] = () => {
    const n = pick([2, 3, 4]);
    const bars = [rhythmBar(n), rhythmBar(n)];
    return mc('Count the beats. Which time signature is missing? 🔍', `${n}/4`, ['2/4', '3/4', '4/4'].filter(x => x !== `${n}/4`), {
      visual: { staff: { clef: 'none', notes: bars.join(' | ') + ' |]', spacing: 46 } },
      explain: `Each bar adds up to <b>${n}</b> crotchet beats, so the time signature is <b>${n}/4</b>.`,
      explainVisual: { staff: { clef: 'none', time: `${n}/4`, notes: bars.join(' | ') + ' |]', spacing: 46 } }
    });
  };
  G['missing-note'] = () => {
    const n = pick([3, 4, 4, 2]);
    const missing = pick(n === 2 ? [1, 2] : n === 3 ? [1, 2, 3] : [1, 2, 3, 4].filter(x => x !== 4 || true).slice(0, 3));
    const start = rhythmBar(n - missing, { allowed: ['h', 'q', '88'] });
    const names = { 1: 'Crotchet (1 beat)', 2: 'Minim (2 beats)', 3: 'Dotted minim (3 beats)', 4: 'Semibreve (4 beats)' };
    const time = n + '/4';
    return mc(`This bar of <b>${time}</b> is not full yet. Which ONE note would finish it?`, names[missing],
      Object.keys(names).filter(k => +k !== missing).map(k => names[k]), {
        visual: { staff: { clef: 'treble', time, notes: start.replace(/b4/g, 'g4') + ' |', width: 260 } },
        explain: `${time} needs ${n} beats. There are ${n - missing} already, so we need <b>${missing}</b> more: a <b>${names[missing].split(' (')[0].toLowerCase()}</b>.`,
        explainVisual: { staff: { clef: 'treble', time, notes: start.replace(/b4/g, 'g4') + ` g4/${{ 1: 'q', 2: 'h', 3: 'hd', 4: 'w' }[missing]}% |]`, width: 260, play: true } }
      });
  };

  // ----- 8. Tones & semitones -----
  G['tone-semitone'] = () => {
    const pairs = [['c4', 'd4'], ['d4', 'e4'], ['e4', 'f4'], ['f4', 'g4'], ['g4', 'a4'], ['a4', 'b4'], ['b4', 'c5'], ['e5', 'f5'], ['c5', 'd5'], ['b3', 'c4']];
    const pool = pairs.concat([['e4', 'f4'], ['b4', 'c5']]);
    const [a, b] = pick(pool);
    const semi = (M.midi(b) - M.midi(a)) === 1;
    const flip = Math.random() < 0.5;
    const clef = 'treble';
    return mc('Is the distance between these two notes a <b>tone</b> or a <b>semitone</b>?', semi ? 'Semitone' : 'Tone', [semi ? 'Tone' : 'Semitone'], {
      visual: { staff: { clef, notes: flip ? `${b}/w ${a}/w` : `${a}/w ${b}/w`, play: true } },
      explain: semi ? `${nice(a)} and ${nice(b)} are next-door keys with <b>no black key</b> between them, so it is a <b>semitone</b>.` : `There is a <b>black key</b> between ${nice(a)} and ${nice(b)}, so it is a <b>tone</b> (two semitones).`,
      explainVisual: { kb: { start: 'c4', whites: 8, labels: 'all', marks: { [a.replace(/\d/, '4')]: { color: '#fde047' }, [b === 'c5' && a === 'b4' ? 'c5' : b.replace(/\d/, '4')]: { color: '#fde047' } } } }
    });
  };
  G['semitone-facts'] = fact([
    ['A semitone is…', 'Half a tone', ['Two tones', 'A very loud note', 'A type of rest'], '"Semi" means <b>half</b>, so a semitone is half a tone.'],
    ['On a piano, a semitone is the distance from one key to…', 'The very next key (black or white)', ['The key two away', 'The next C', 'Any black key'], 'A semitone is from one key to its <b>next-door neighbour</b>, black or white.'],
    ['Which pair of white keys has NO black key between them?', 'E and F', ['C and D', 'F and G', 'G and A'], '<b>E–F</b> and <b>B–C</b> are the white-key semitones.'],
    ['Which pair of white keys has NO black key between them?', 'B and C', ['A and B', 'D and E', 'C and D'], '<b>B–C</b> and <b>E–F</b> are the white-key semitones.'],
    ['How many semitones make one tone?', '2', ['1', '3', '4'], 'Two semitones = <b>one tone</b>.']
  ]);

  // ----- 9. Accidentals -----
  G['acc-name'] = () => {
    const kind = pick(['#', 'b', 'n']);
    const name = { '#': 'Sharp ♯', b: 'Flat ♭', n: 'Natural ♮' }[kind];
    const n = pick(['f', 'c', 'g', 'b', 'e', 'a']) + pick(['4', '5']);
    return mc('What is the sign in front of this note called?', name, ['Sharp ♯', 'Flat ♭', 'Natural ♮'].filter(x => x !== name), {
      visual: { staff: { clef: 'treble', notes: `${n[0]}${kind}${n[1]}/w`, width: 170 } },
      explain: { '#': 'A <b>sharp</b> raises the note by a semitone. It looks like a hashtag #.', b: 'A <b>flat</b> lowers the note by a semitone. It looks like a little b.', n: 'A <b>natural</b> cancels a sharp or flat.' }[kind]
    });
  };
  G['acc-facts'] = fact([
    ['A sharp ♯ makes a note…', 'A semitone higher', ['A semitone lower', 'Louder', 'Longer'], 'Sharp = <b>up</b> a semitone. ⬆️'],
    ['A flat ♭ makes a note…', 'A semitone lower', ['A semitone higher', 'Softer', 'Shorter'], 'Flat = <b>down</b> a semitone. ⬇️'],
    ['A natural ♮ …', 'Cancels a sharp or flat', ['Makes the note louder', 'Raises the note a tone', 'Means rest'], 'A natural <b>cancels</b> an earlier sharp or flat.'],
    ['How long does an accidental last?', 'Until the end of the bar', ['For one note only', 'For the whole piece', 'For 2 bars'], 'An accidental keeps working on that line/space <b>until the next bar line</b> (or until another accidental cancels it).'],
    ['Where do we write an accidental?', 'Just BEFORE the note', ['Just after the note', 'Above the stave', 'At the end of the bar'], 'Accidentals go <b>in front of</b> the note, on the same line or space.'],
    ['Signs like ♯, ♭ and ♮ placed before notes are called…', 'Accidentals', ['Dynamics', 'Clefs', 'Time signatures'], 'They are called <b>accidentals</b>.']
  ]);
  G['name-acc'] = () => {
    const opts = [['f#4', 'F♯'], ['bb4', 'B♭'], ['c#5', 'C♯'], ['eb4', 'E♭'], ['g#4', 'G♯'], ['bb3', 'B♭'], ['f#5', 'F♯'], ['ab4', 'A♭'], ['d#5', 'D♯'], ['eb5', 'E♭']];
    const [n, name] = pick(opts);
    const L = name[0];
    const wrongs = uniq([L + (name[1] === '♯' ? '♭' : '♯'), L, M.LETTERS[(M.LETTERS.indexOf(L.toLowerCase()) + 1) % 7].toUpperCase() + name[1], M.LETTERS[(M.LETTERS.indexOf(L.toLowerCase()) + 6) % 7].toUpperCase() + name[1]]);
    return mc('What is the name of this note?', name, wrongs, {
      visual: { staff: { clef: 'treble', notes: `${n}/w`, width: 170, play: true } },
      explain: `The note is <b>${L}</b> and it has a ${name[1] === '♯' ? 'sharp' : 'flat'} in front, so it is <b>${name}</b>.`
    });
  };
  G['acc-key'] = () => {
    const opts = [['f#4', 'F♯'], ['bb4', 'B♭'], ['c#4', 'C♯'], ['eb4', 'E♭'], ['g#4', 'G♯'], ['ab4', 'A♭'], ['d#4', 'D♯']];
    const [n, name] = pick(opts);
    return {
      type: 'keys', prompt: `Tap the piano key for <b>${name}</b>. (Hint: it's a black key!)`,
      kb: { start: 'c4', whites: 8, labels: 'all', blackClickable: true },
      answerPc: M.midi(n) % 12, answerText: name,
      explain: `${name} is the black key just ${name[1] === '♯' ? '<b>above</b> (to the right of)' : '<b>below</b> (to the left of)'} ${name[0]}.`,
      explainVisual: { kb: { start: 'c4', whites: 8, labels: 'all', marks: { [M.str(M.fromIndex(M.dIndex(n), '')).replace(/\d/, '') + '4']: { color: '#fde68a' } } } }
    };
  };

  // ----- 10 & 12. Scales and keys -----
  G['scale-facts'] = fact([
    ['The 1st degree (note) of a scale is called the…', 'Tonic', ['Clef', 'Octave', 'Interval'], 'The 1st note of a scale is the <b>tonic</b>. It is the "home" note. 🏠'],
    ['Another name for the tonic is…', 'Doh', ['Ray', 'Me', 'Soh'], 'The tonic can also be called <b>doh</b>.'],
    ['Which major scale uses only the white keys?', 'C major', ['G major', 'F major', 'All of them'], '<b>C major</b> is the only major scale with just white keys.'],
    ['In a major scale, the semitones are between degrees…', '3–4 and 7–8', ['1–2 and 5–6', '2–3 and 6–7', '4–5 and 7–8'], 'Every major scale has semitones between <b>3–4</b> and <b>7–8</b>. All the other steps are tones.'],
    ['Music in a major key often begins and ends on the…', 'Tonic', ['5th degree', '7th degree', 'Highest note'], 'Tunes love to start and finish on the <b>tonic</b>: it sounds like home. 🏠'],
    ['Which note needs a sharp in G major?', 'F', ['C', 'B', 'E'], 'G major needs <b>F♯</b> to make a semitone between degrees 7 and 8.'],
    ['Which note needs a flat in F major?', 'B', ['E', 'F', 'A'], 'F major needs <b>B♭</b> to make a semitone between degrees 3 and 4.'],
    ['How many notes are in a one-octave scale (counting both tonics)?', '8', ['7', '5', '12'], '1 2 3 4 5 6 7 8: <b>8</b> notes, starting and finishing on the tonic.']
  ]);
  G['degree'] = () => {
    const key = pick(['C', 'G', 'F']);
    const clef = pick(['treble', 'bass']);
    const oct = clef === 'treble' ? 4 : (key === 'C' ? 3 : 2);
    const s = M.scale(key, oct);
    const d = rand(2, 7);
    const correct = nice(s[d - 1]);
    const wrongs = shuffle(uniq(s.slice(0, 7).map(n => nice(n)).filter(x => x !== correct))).slice(0, 3);
    return mc(`What is the <b>${ORD[d]} degree</b> of ${M.KEYS[key].name}?`, correct, wrongs, {
      visual: { staff: { clef, key, notes: s.map((n, i) => `${n.replace(/[#b]/, '')}/w@${i + 1}`).join(' '), spacing: 38 } },
      explain: `Count up from the tonic ${nice(s[0])}: ${s.slice(0, d).map(n => nice(n)).join(', ')}. The ${ORD[d]} degree is <b>${correct}</b>.`
    });
  };
  G['spot-scale'] = () => {
    const key = pick(['C', 'G', 'F']);
    const clef = 'treble';
    const s = M.scale(key, 4);
    const good = { clef, notes: s.map(n => n + '/w').join(' '), spacing: 30 };
    const bad1 = M.scale(key, 4, false); // missing accidental (for C use a wrong note)
    let wrongs = [];
    if (key === 'C') {
      wrongs.push({ clef, notes: s.map((n, i) => (i === 3 ? 'f#4' : n) + '/w').join(' '), spacing: 30 });
      wrongs.push({ clef, notes: s.map((n, i) => (i === 6 ? 'bb4' : n) + '/w').join(' '), spacing: 30 });
    } else {
      wrongs.push({ clef, notes: bad1.map(n => n + '/w').join(' '), spacing: 30 });
      wrongs.push({ clef, notes: s.map((n, i) => (i === 2 ? M.str(Object.assign(M.parse(n), { acc: key === 'G' ? '#' : 'b' })) : n) + '/w').join(' '), spacing: 30 });
    }
    return mcStaff(`Which one is a correct scale of <b>${M.KEYS[key].name}</b>?`, good, wrongs, {
      explain: key === 'C' ? 'C major uses <b>only white notes</b>: no sharps or flats.' : `${M.KEYS[key].name} needs <b>${key === 'G' ? 'F♯' : 'B♭'}</b> and no other sharps or flats.`,
      explainVisual: { staff: Object.assign({}, good, { play: true, brackets: [[2, 3, 'S'], [6, 7, 'S']] }) }
    });
  };

  // ----- 11. Tonic triad -----
  G['triad-facts'] = fact([
    ['A chord is…', 'Two or more notes played together', ['A very long note', 'A type of rest', 'A loud note'], 'A <b>chord</b> = two or more notes sounding at the same time.'],
    ['A tonic triad is made from degrees…', '1, 3 and 5', ['1, 2 and 3', '1, 4 and 5', '2, 4 and 6'], 'Tonic triad = the <b>1st, 3rd and 5th</b> notes of the scale.'],
    ['Which Roman numeral shows a tonic triad?', 'I', ['V', 'IV', 'X'], 'The tonic triad is built on degree 1, so we write Roman numeral <b>I</b>.'],
    ['In C major, the chord symbol for the tonic triad is…', 'C', ['I', 'G', 'F'], 'Chord symbols use the letter name, so it is <b>C</b> (written above the stave).'],
    ['Where do we usually write the Roman numeral?', 'Below the stave', ['Above the stave', 'Inside the clef', 'At the end'], 'Roman numerals go <b>below</b>; chord symbols go <b>above</b>.']
  ]);
  G['triad-notes'] = () => {
    const key = pick(['C', 'G', 'F']);
    const t = M.triad(key, 4).map(n => nice(n)).join(' ');
    const s = M.scale(key, 4).map(n => nice(n));
    const wrongs = uniq([[s[0], s[1], s[2]], [s[0], s[3], s[4]], [s[1], s[3], s[5]], [s[0], s[2], s[5]]].map(x => x.join(' ')));
    return mc(`Which notes make the <b>tonic triad of ${M.KEYS[key].name}</b>?`, t, shuffle(wrongs), {
      explain: `Take degrees 1, 3 and 5 of ${M.KEYS[key].name}: <b>${t}</b>.`,
      explainVisual: { staff: { clef: 'treble', key, notes: M.triad(key, 4).join('.') + '/w@I', width: 180, play: true } }
    });
  };
  G['triad-id'] = () => {
    const key = pick(['C', 'G', 'F']);
    const clef = pick(['treble', 'bass']);
    const oct = clef === 'treble' ? 4 : (key === 'C' ? 3 : 2);
    return mc('Look at the key signature. Which key does this tonic triad belong to?', M.KEYS[key].name, ['C major', 'G major', 'F major'].filter(x => x !== M.KEYS[key].name), {
      visual: { staff: { clef, key, notes: M.triad(key, oct, false).join('.') + '/w', width: 180, play: true } },
      explain: `The key signature has ${M.KEYS[key].sigText}, and the bottom note is the tonic <b>${nice(M.KEYS[key].tonic + '4')}</b>, so it is <b>${M.KEYS[key].name}</b>.`
    });
  };

  // ----- 13. Key signatures -----
  G['keysig-id'] = () => {
    const key = pick(['C', 'G', 'F', 'G', 'F']);
    const clef = pick(['treble', 'bass']);
    return mc('Which major key has this key signature? 🔑', M.KEYS[key].name, ['C major', 'G major', 'F major'].filter(x => x !== M.KEYS[key].name), {
      visual: { staff: { clef, key, notes: '', width: 160 } },
      explain: `${M.KEYS[key].name} has <b>${M.KEYS[key].sigText}</b>.`
    });
  };
  G['keysig-facts'] = fact([
    ['Where is the key signature written?', 'At the start of every stave', ['Only at the end', 'Above every note', 'Only in the first bar'], 'The key signature goes at the <b>beginning of every stave</b>, just after the clef.'],
    ['In G major, the F♯ in the key signature makes…', 'Every F a sharp, high or low', ['Only the top F sharp', 'Only the first F sharp', 'Every note sharp'], 'A key signature works for <b>every F</b> in the piece, in any register.'],
    ['Which key signature has NO sharps or flats?', 'C major', ['G major', 'F major', 'None of them'], '<b>C major</b> has no sharps or flats.'],
    ['G major has which key signature?', 'One sharp: F♯', ['One flat: B♭', 'No sharps or flats', 'Two sharps'], 'G major = <b>one sharp, F♯</b>.'],
    ['F major has which key signature?', 'One flat: B♭', ['One sharp: F♯', 'No sharps or flats', 'One flat: E♭'], 'F major = <b>one flat, B♭</b>.'],
    ['Why do composers use a key signature?', 'To save writing the same sharp or flat again and again', ['To make the music louder', 'To show the speed', 'To show the end'], 'It keeps the music <b>tidy and easy to read</b>.']
  ]);
  G['key-from-music'] = () => {
    const key = pick(['C', 'G', 'F']);
    const s = M.scale(key, 4);
    const idx = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 6);
    if (key === 'G' && !idx.includes(6)) idx[0] = 6;
    if (key === 'F' && !idx.includes(3)) idx[0] = 3;
    const tune = idx.map(i => s[i] + '/q').join(' ') + ` ${s[0]}/h |]`;
    return mc('No key signature here! Look at the accidentals. Which major key is this tune in?', M.KEYS[key].name, ['C major', 'G major', 'F major'].filter(x => x !== M.KEYS[key].name), {
      visual: { staff: { clef: 'treble', notes: tune, play: true } },
      explain: key === 'C' ? 'There are <b>no sharps or flats</b>, so it is <b>C major</b>.' : key === 'G' ? 'There is an <b>F♯</b>, so it is <b>G major</b>.' : 'There is a <b>B♭</b>, so it is <b>F major</b>.'
    });
  };

  // ----- 14. Intervals -----
  G['interval-name'] = () => {
    const clef = pick(['treble', 'bass']);
    const nums = [1, 2, 3, 4, 5, 8];
    const num = pick(nums);
    const lowPool = clef === 'treble' ? M.RANGE.treble.filter(n => M.dIndex(n) + num - 1 <= M.dIndex('a5') && M.dIndex(n) >= M.dIndex('c4')) : M.RANGE.bass.filter(n => M.dIndex(n) + num - 1 <= M.dIndex('c4') && M.dIndex(n) >= M.dIndex('f2'));
    const a = pick(lowPool);
    const b = M.str(M.fromIndex(M.dIndex(a) + num - 1));
    const harmonic = num !== 1 && Math.random() < 0.5;
    const correct = M.INTERVAL_NAMES[num];
    const notes = num === 1 ? `${a}/w ${b}/w` : harmonic ? `${a}.${b}/w` : `${a}/w ${b}/w`;
    const counting = [];
    for (let i = 0; i < num; i++) counting.push(M.str(M.fromIndex(M.dIndex(a) + i)) + `/q@${i + 1}`);
    return mc('Count up from the bottom note. What is this interval? 📏', correct, shuffle(nums.filter(x => x !== num).map(x => M.INTERVAL_NAMES[x])), {
      visual: { staff: { clef, notes, width: 180, play: true } },
      explain: num === 1 ? 'Both notes are the same: that is a <b>unison</b>.' : num === 8 ? 'The notes have the same letter name, 8 steps apart: an <b>octave</b>.' : `Count the bottom note as 1 and step up: the top note is number ${num}, so it is a <b>${correct}</b>.`,
      explainVisual: num > 1 ? { staff: { clef, notes: counting.join(' ').replace(/\/q/g, '/qx'), spacing: 34 } } : null
    });
  };
  G['interval-facts'] = fact([
    ['When counting an interval, the bottom note counts as…', '1', ['0', '2', 'Nothing'], 'Always count the bottom note as <b>1</b>.'],
    ['Two notes that are exactly the same are a…', 'Unison', ['2nd', 'Octave', 'Semitone'], 'Same note twice = a <b>unison</b>.'],
    ['From C up to the next C is a…', 'Octave', ['7th', 'Unison', '5th'], 'Same letter name, 8 notes apart = an <b>octave</b>.'],
    ['In a 3rd or 5th, both notes are…', 'Both on lines or both in spaces', ['One on a line, one in a space', 'Always on leger lines', 'Always the same note'], '3rds and 5ths (and unisons): <b>line–line</b> or <b>space–space</b>.'],
    ['In a 2nd, 4th or octave…', 'One note is on a line and one is in a space', ['Both notes are on lines', 'Both notes are in spaces', 'The notes are the same'], '2nds, 4ths and octaves always use <b>a line and a space</b>.'],
    ['An interval is…', 'The distance between two notes', ['A break in the middle of a concert', 'A loud chord', 'A kind of rest'], 'An <b>interval</b> is the distance between two notes. (Yes, also a break in a concert! 🍦)']
  ]);

  // ----- 15. Circle of 5ths -----
  G['circle-facts'] = fact([
    ['On the circle of 5ths, which key is one step clockwise from C (up a 5th)?', 'G major', ['F major', 'D major', 'A major'], 'Go up a 5th from C: C D E F <b>G</b>. G major has one sharp.'],
    ['On the circle of 5ths, which key is one step anticlockwise from C (down a 5th)?', 'F major', ['G major', 'B♭ major', 'E major'], 'Go down a 5th from C: C B A G <b>F</b>. F major has one flat.'],
    ['The major key with ONE SHARP is…', 'G major', ['F major', 'C major', 'D major'], 'One sharp (F♯) = <b>G major</b>.'],
    ['The major key with ONE FLAT is…', 'F major', ['G major', 'C major', 'B♭ major'], 'One flat (B♭) = <b>F major</b>.'],
    ['Which key sits at the very top of the circle of 5ths?', 'C major', ['G major', 'F major', 'A minor'], '<b>C major</b> is at the top, with no sharps or flats.'],
    ['The circle of 5ths is like a…', 'Map of the keys', ['Clock for counting beats', 'Type of rest', 'Drum pattern'], 'It is a <b>map of keys</b> showing how many sharps or flats each one has. 🗺️']
  ]);

  // ----- 16. Arpeggios -----
  G['arp-facts'] = fact([
    ['An arpeggio is…', 'A chord played one note at a time', ['All notes played together', 'A very fast scale', 'A kind of rest'], 'An <b>arpeggio</b> is a "broken chord": the notes of a chord played one after another.'],
    ['Which degrees does a one-octave arpeggio use going up?', '1 3 5 8', ['1 2 3 4', '1 4 5 8', '1 3 6 8'], 'Up: <b>1 3 5 8</b>. Down again: 8 5 3 1.'],
    ['The notes of a C major arpeggio are…', 'C E G C', ['C D E F', 'C F A C', 'C E A C'], 'C major arpeggio = <b>C E G C</b> (and back down).'],
    ['The notes of a G major arpeggio are…', 'G B D G', ['G A B C', 'G C E G', 'G B E G'], 'G major arpeggio = <b>G B D G</b>.'],
    ['The notes of an F major arpeggio are…', 'F A C F', ['F G A B♭', 'F A D F', 'F B♭ C F'], 'F major arpeggio = <b>F A C F</b>.'],
    ['Another name for an arpeggio is a…', 'Broken chord', ['Broken scale', 'Long rest', 'Double bar'], 'Arpeggios are sometimes called <b>broken chords</b>.']
  ]);
  G['arp-spot'] = () => {
    const key = pick(['C', 'G', 'F']);
    const clef = pick(['treble', 'bass']);
    const oct = clef === 'treble' ? 4 : (key === 'C' ? 3 : 2);
    const s = M.scale(key, oct, false);
    const good = { clef, key, notes: M.arpeggio(key, oct, false).map(n => n + '/q').join(' '), spacing: 32 };
    const w1 = { clef, key, notes: [s[0], s[1], s[2], s[3], s[2], s[1], s[0]].map(n => n + '/q').join(' '), spacing: 32 };
    const w2 = { clef, key, notes: [s[0], s[3], s[4], s[7], s[4], s[3], s[0]].map(n => n + '/q').join(' '), spacing: 32 };
    return mcStaff(`Which is a one-octave arpeggio of <b>${M.KEYS[key].name}</b>, going up and down?`, good, [w1, w2], {
      explain: `An arpeggio uses degrees <b>1 3 5 8 5 3 1</b>: ${M.arpeggio(key, oct).map(n => nice(n)).join(' ')}.`,
      explainVisual: { staff: Object.assign({}, good, { play: true }) }
    });
  };
  G['arp-direction'] = () => {
    const key = pick(['C', 'G', 'F']);
    const up = Math.random() < 0.5;
    const a = M.arpeggio(key, 4, false).slice(0, 4);
    const seq = up ? a : a.slice().reverse();
    return mc('Is this arpeggio going <b>up</b> or <b>down</b>?', up ? 'Going up ⬆️' : 'Going down ⬇️', [up ? 'Going down ⬇️' : 'Going up ⬆️'], {
      visual: { staff: { clef: 'treble', key, notes: seq.map(n => n + '/q').join(' '), width: 230, play: true } },
      explain: up ? 'Each note is higher than the one before, so it is <b>going up</b>.' : 'Each note is lower than the one before, so it is <b>going down</b>.'
    });
  };

  // ----- 17. Beaming quavers -----
  const p = 'g4';
  const BEAM_CASES = [
    { time: '4/4', good: `[${p}/8 ${p}/8 ${p}/8 ${p}/8] ${p}/q ${p}/q`, bad: [`${p}/q [${p}/8 ${p}/8 ${p}/8 ${p}/8] ${p}/q`, `[${p}/8 ${p}/8 ${p}/8] ${p}/8 ${p}/q ${p}/q`], why: 'In 4/4, four quavers can be beamed across beats 1–2 or beats 3–4, but <b>never across the middle</b> (beats 2–3).' },
    { time: '4/4', good: `${p}/q [${p}/8 ${p}/8] [${p}/8 ${p}/8] ${p}/q`, bad: [`${p}/q [${p}/8 ${p}/8 ${p}/8 ${p}/8] ${p}/q`], why: 'Those quavers are on beats 2 and 3. That crosses the invisible middle barrier in 4/4, so beam them in <b>pairs</b>.' },
    { time: '3/4', good: `[${p}/8 ${p}/8 ${p}/8 ${p}/8 ${p}/8 ${p}/8]`, bad: [`[${p}/8 ${p}/8 ${p}/8] [${p}/8 ${p}/8 ${p}/8]`], why: 'In 3/4, a whole bar of six quavers is <b>beamed all together</b>. (Groups of three would look like a different time!)' },
    { time: '2/4', good: `[${p}/8 ${p}/8] [${p}/8 ${p}/8]`, bad: [`[${p}/8 ${p}/8 ${p}/8] ${p}/8`, `${p}/8 [${p}/8 ${p}/8] ${p}/8`], why: 'In 2/4, quavers are grouped by the beat: each crotchet beat gets <b>its own pair</b> (or all four together).' },
    { time: '3/4', good: `${p}/q [${p}/8 ${p}/8] [${p}/8 ${p}/8]`, bad: [`${p}/q ${p}/8 [${p}/8 ${p}/8] ${p}/8`, `[${p}/q] [${p}/8 ${p}/8 ${p}/8] ${p}/8`], why: 'Each pair of quavers should fill <b>one crotchet beat</b>, starting on the beat.' },
    { time: '4/4', good: `${p}/q ${p}/q [${p}/8 ${p}/8 ${p}/8 ${p}/8]`, bad: [`${p}/q ${p}/8 [${p}/8 ${p}/8 ${p}/8] ${p}/8`], why: 'Beats 3–4 are a group, so the four quavers there can be <b>beamed together</b>.' }
  ];
  G['beam-spot'] = () => {
    const c = pick(BEAM_CASES);
    return mcStaff(`Which bar of <b>${c.time}</b> has its quavers beamed correctly? 🌉`, { clef: 'none', time: c.time, notes: c.good + ' |', spacing: 36 },
      c.bad.map(b => ({ clef: 'none', time: c.time, notes: b.replace('[g4/q]', 'g4/q') + ' |', spacing: 36 })), { explain: c.why });
  };
  G['beam-facts'] = fact([
    ['The thick line that joins quavers together is called a…', 'Beam', ['Stem', 'Slur', 'Bar line'], 'Joined quavers are <b>beamed</b> together. 🌉'],
    ['Two quavers beamed together last…', '1 crotchet beat', ['2 beats', '½ beat', '4 beats'], '½ + ½ = <b>1 beat</b>.'],
    ['In 4/4, you must never beam quavers across…', 'The middle of the bar (beats 2 and 3)', ['Beats 1 and 2', 'Beats 3 and 4', 'Any beats at all'], 'Imagine an <b>invisible wall</b> in the middle of a 4/4 bar. 🧱'],
    ['In 3/4, a whole bar of six quavers is usually…', 'Beamed all together', ['Beamed in threes', 'Never beamed', 'Beamed one at a time'], 'In 3/4, <b>all six</b> can be beamed together.'],
    ['Why do we beam quavers?', 'To show the beats clearly and make music easy to read', ['To make them louder', 'To make them longer', 'To show the end'], 'Beaming shows <b>where the beats are</b>.']
  ]);

  // ----- 18. Grouping rests -----
  const REST_CASES = [
    { time: '4/4', good: `${p}/q ${p}/q r/h`, bad: [`${p}/q r/q r/q ${p}/q`.replace('r/q r/q', 'r/h').replace(`r/h ${p}/q`, `r/h ${p}/q`)], why: 'In 4/4 a minim rest is fine on beats 3–4 (or 1–2), but <b>not across the middle</b> on beats 2–3.' , badNotes: [`${p}/q r/h ${p}/q`] },
    { time: '3/4', good: `${p}/q r/q r/q`, badNotes: [`${p}/q r/h`], why: 'In 3/4, two beats of silence after beat 1 are written as <b>two crotchet rests</b>.' },
    { time: '4/4', good: 'r/w', badNotes: ['r/h r/h', 'r/q r/q r/q r/q'], why: 'A whole bar of silence is always a <b>semibreve rest</b>.' },
    { time: '3/4', good: 'r/w', badNotes: ['r/hd', 'r/h r/q'], why: 'Even in 3/4, a whole silent bar uses the <b>semibreve rest</b>.' },
    { time: '4/4', good: `r/h ${p}/q ${p}/q`, badNotes: [`r/q r/q ${p}/q ${p}/q`], why: 'Two beats of silence at the start of a 4/4 bar (beats 1–2) are written as <b>one minim rest</b>.' },
    { time: '2/4', good: `${p}/q r/q`, badNotes: [`${p}/q r/h`], why: 'Count the beats: 2/4 only has 2 beats, so after a crotchet we need just <b>one crotchet rest</b>.' }
  ];
  G['rest-spot'] = () => {
    const c = pick(REST_CASES);
    return mcStaff(`Which bar of <b>${c.time}</b> has its rests written correctly?`, { clef: 'none', time: c.time, notes: c.good + ' |', spacing: 40, width: 220 },
      c.badNotes.map(b => ({ clef: 'none', time: c.time, notes: b + ' |', spacing: 40, width: 220 })), { explain: c.why });
  };
  G['rest-group-facts'] = fact([
    ['A whole bar of silence in 3/4 is written with a…', 'Semibreve rest', ['Dotted minim rest', 'Minim rest', 'Three minim rests'], 'Whole bar silent, any time = <b>semibreve rest</b>.'],
    ['In 4/4, a minim rest should start on…', 'Beat 1 or beat 3', ['Beat 2', 'Beat 4', 'Any beat'], 'Minim rests go on <b>beats 1–2 or 3–4</b>, never across the middle.'],
    ['In 3/4, how do you write two beats of silence after the first beat?', 'Two crotchet rests', ['One minim rest', 'A semibreve rest', 'A dotted rest'], 'In 3/4 use <b>two crotchet rests</b> for beats 2 and 3.'],
    ['A semibreve rest in the middle of an empty bar is placed…', 'In the middle of the bar', ['At the start of the bar', 'At the end of the bar', 'Above the stave'], 'Semibreve rests usually sit in the <b>middle</b> of an empty bar.']
  ]);

  // ----- 19. Rhythm & Ostinato -----
  G['ostinato-facts'] = fact([
    ['An ostinato is…', 'A pattern that repeats over and over', ['A very loud ending', 'A long rest', 'A kind of clef'], 'An <b>ostinato</b> is a little pattern played again and again. 🔁'],
    ['The plural of ostinato is…', 'Ostinati', ['Ostinatos', 'Ostinatoes', 'Ostinatum'], 'One ostinato, two <b>ostinati</b>.'],
    ['Ostinati are often used to…', 'Accompany a tune', ['End a piece', 'Show the key', 'Tune the piano'], 'Ostinati often <b>accompany</b> (support) a tune, like in pop and rap music.'],
    ['When answering a rhythm, a good answer…', 'Uses part of the first rhythm and sounds finished', ['Copies the rhythm exactly', 'Has as many notes as possible', 'Changes the time signature'], 'A great answer <b>borrows an idea</b> from the question and <b>ends</b> with a long note so it sounds finished.']
  ]);
  const OST = [
    { time: '4/4', bar: '[c3/8 g3/8] c3/q [c3/8 g3/8] c3/q' },
    { time: '3/4', bar: 'f2/q a2/q c3/q' },
    { time: '2/4', bar: 'g2/q [d3/8 g3/8]' },
    { time: '4/4', bar: 'c3/h g2/h' },
    { time: '3/4', bar: 'e3/h [c3/8 d3/8]' },
    { time: '2/4', bar: '[c3/8 e3/8 g3/8 e3/8]' }
  ];
  G['ostinato-next'] = () => {
    const o = pick(OST);
    const others = shuffle(OST.filter(x => x.time === o.time && x !== o));
    const tweak = o.bar.replace(/c3/, 'f3').replace(/g2/, 'a2').replace(/f2/, 'b2');
    const wrongBars = uniq([tweak].concat(others.map(x => x.bar))).filter(b => b !== o.bar).slice(0, 2);
    return mcStaff('This ostinato repeats. Which bar comes next? 🔁', { clef: 'bass', notes: o.bar + ' |', width: 200 },
      wrongBars.map(b => ({ clef: 'bass', notes: b + ' |', width: 200 })), {
        visual: { staff: { clef: 'bass', time: o.time, notes: `${o.bar} | ${o.bar} |`, play: true } },
        explain: 'An ostinato repeats <b>exactly the same</b> pattern each time.'
      });
  };
  G['answer-rhythm'] = () => {
    const n = pick([2, 3, 4]);
    const time = n + '/4';
    const q1 = rhythmBar(n, { allowed: ['q', '88', 'h'] });
    const q2 = rhythmBar(n, { allowed: ['q', '88', 'h', 'hd'] });
    const end = n === 2 ? `${R}/h` : n === 3 ? `${R}/hd` : `${R}/w`;
    const good = `${q1} | ${end} |]`;
    const tooMany = `${q1} ${R}/q | ${end} |]`;
    const tooFew = `${q1} | ${n === 2 ? `${R}/q` : n === 3 ? `${R}/h` : `${R}/hd`} |]`;
    return mcStaff(`Which is the best 2-bar <b>answer</b> to this ${time} rhythm?`, { clef: 'none', notes: good, spacing: 36 },
      [{ clef: 'none', notes: tooMany, spacing: 36 }, { clef: 'none', notes: tooFew, spacing: 36 }], {
        visual: { staff: { clef: 'none', time, notes: `${q1} | ${q2} |`, spacing: 40 } },
        explain: `The best answer has exactly <b>${n} beats in every bar</b>, borrows an idea from the question, and finishes on a long note so it sounds complete.`
      });
  };

  // ----- 20. Words & symbols -----
  G['dynamic-meaning'] = () => {
    const [sym, word, meaning] = pick(TERMS);
    if (Math.random() < 0.5) {
      return mc(`What does <i class="dyn">${sym}</i> (<i>${word}</i>) mean?`, meaning, shuffle(TERMS.filter(t => t[0] !== sym).map(t => t[2])), {
        explain: `<i class="dyn">${sym}</i> = <i>${word}</i> = <b>${meaning}</b>.`
      });
    }
    return mc(`Which sign means <b>${meaning}</b>?`, sym, shuffle(TERMS.filter(t => t[0] !== sym).map(t => t[0])), {
      explain: `<i class="dyn">${sym}</i> (<i>${word}</i>) means <b>${meaning}</b>.`, optionClass: 'dyn-options'
    });
  };
  G['dynamic-order'] = () => {
    const softest = Math.random() < 0.5;
    const set = shuffle(TERMS).slice(0, 4);
    const sorted = set.slice().sort((a, b) => TERMS.indexOf(a) - TERMS.indexOf(b));
    const c = softest ? sorted[0] : sorted[3];
    return mc(`Which one is the <b>${softest ? 'softest 🤫' : 'loudest 📢'}</b>?`, c[0], set.filter(x => x !== c).map(x => x[0]), {
      explain: `From soft to loud: <i class="dyn">pp p mp mf f ff</i>. The ${softest ? 'softest' : 'loudest'} here is <i class="dyn">${c[0]}</i> (${c[2]}).`, optionClass: 'dyn-options'
    });
  };
  G['term-meaning'] = () => {
    const [w, meaning] = pick(WORDS_MEANING);
    if (Math.random() < 0.6) {
      return mc(`What does <b>${w}</b> mean?`, meaning, shuffle(WORDS_MEANING.filter(x => x[0] !== w).map(x => x[1])), { explain: `<b>${w}</b> means <b>${meaning}</b>.` });
    }
    return mc(`Which word means <b>${meaning}</b>?`, w, shuffle(WORDS_MEANING.filter(x => x[0] !== w).map(x => x[0])), { explain: `<b>${w}</b> means ${meaning}.` });
  };
  G['symbol-id'] = () => {
    const cases = [
      { spec: { clef: 'treble', notes: "c5/q! d5/q> e5/h" }, ans: 'Play the note with an accent (extra push)', why: 'The <b>></b> sign is an <b>accent</b>.', notes: "c5/q d5/q>! e5/h" },
      { spec: { clef: 'treble', notes: "g4/q' a4/q' b4/q' c5/q'" }, ans: 'Play short and detached (staccato)', why: 'Dots above or below the notes mean <b>staccato</b>: short and bouncy.' },
      { spec: { clef: 'treble', notes: 'e4/q( f4/q g4/q a4/q)' }, ans: 'Play the notes smoothly (slur)', why: 'A curved line over different notes is a <b>slur</b>: play smoothly.' },
      { spec: { clef: 'treble', notes: 'c4/q d4/q e4/q f4/q', hairpins: [[0, 3, 'cresc']] }, ans: 'Get gradually louder', why: 'The opening "hairpin" <b>&lt;</b> means <b>crescendo</b>: getting louder.' },
      { spec: { clef: 'treble', notes: 'f4/q e4/q d4/q c4/q', hairpins: [[0, 3, 'dim']] }, ans: 'Get gradually softer', why: 'The closing "hairpin" <b>&gt;</b> means <b>diminuendo</b>: getting softer.' },
      { spec: { clef: 'treble', notes: 'c4/q e4/q g4/h', repeat: true }, ans: 'Repeat the music', why: 'The two dots before the double bar line are <b>repeat marks</b>.' }
    ];
    const c = pick(cases);
    const all = cases.map(x => x.ans);
    const spec = Object.assign({}, c.spec, { width: 260 });
    if (c.notes) spec.notes = c.notes;
    return mc('What does the special sign in this music tell you?', c.ans, shuffle(all.filter(x => x !== c.ans)), { visual: { staff: spec }, explain: c.why });
  };

  // ----- 21. Analysis -----
  G['analysis'] = () => {
    const pc = pick(PIECES);
    const f = pc.facts;
    const qs = [
      () => mc('Which major key is this piece in?', f.key, ['C major', 'G major', 'F major'].filter(x => x !== f.key), { explain: `Look at the key signature and the last note: it is <b>${f.key}</b>.` }),
      () => mc('How many crotchet beats are there in each bar?', String(f.beats), ['2', '3', '4', '1'].filter(x => x !== String(f.beats)), { explain: `The time signature is ${pc.time}, so <b>${f.beats}</b>.` }),
      () => mc(`What does <b>${pc.tempo}</b> mean?`, f.tempoMeaning, ['Fast', 'At a walking pace', 'At a moderate (medium) speed', 'Getting slower'].filter(x => x !== f.tempoMeaning), { explain: `<b>${pc.tempo}</b> means ${f.tempoMeaning.toLowerCase()}.` }),
      () => mc('How should the player start this piece?', f.startDyn, ['Softly (piano)', 'Medium loud (mezzo forte)', 'Loudly (forte)', 'Very softly (pianissimo)'].filter(x => x !== f.startDyn), { explain: `The dynamic under the first note tells you: <b>${f.startDyn}</b>.` }),
      () => mc('Name the interval between the two notes marked with *', f.interval, ['2nd', '3rd', '4th', '5th', 'Octave'].filter(x => x !== f.interval), { explain: `Count up from the lower note: it is a <b>${f.interval}</b>.` }),
      () => mc('What is the letter name of the lowest note?', f.lowest, shuffle(['C', 'D', 'E', 'F', 'G', 'A', 'B'].filter(x => x !== f.lowest)), { explain: `The lowest note is <b>${f.lowest}</b>.` }),
      () => mc('Where does the tune finish?', f.ending, ['On the 5th degree', 'On the 7th degree', 'On a rest'], { explain: `It finishes <b>${f.ending.toLowerCase()}</b>, which makes it sound finished. 🏠` })
    ];
    if (f.slur) qs.push(() => mc('What does the curved line (slur) mean?', f.slur, ['Play the notes short and detached', 'Get louder', 'Repeat the music'], { explain: 'A slur over different notes means <b>play smoothly</b> (legato).' }));
    if (f.staccatoBar) qs.push(() => mc('In which bar should the notes be played staccato?', f.staccatoBar, ['Bar 1', 'Bar 2', 'Bar 3', 'Bar 5', 'Bar 6'].filter(x => x !== f.staccatoBar), { explain: `The staccato dots are in <b>${f.staccatoBar.toLowerCase()}</b>.` }));
    if (f.rest) qs.push(() => mc('What is the rest in bar 2?', f.rest, ['A minim rest (2 beats of silence)', 'A semibreve rest (4 beats of silence)', 'A quaver'], { explain: `It is <b>${f.rest.toLowerCase()}</b>.` }));
    const q = pick(qs)();
    q.visual = { staff: { clef: pc.clef, key: pc.key, time: pc.time, tempo: pc.tempo, notes: pc.notes, play: true, spacing: 30 } };
    q.prompt = `🎼 <b>"${pc.title}"</b>: ${q.prompt}`;
    return q;
  };

  global.Questions = { G, PIECES };
})(window);
