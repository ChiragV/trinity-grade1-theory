/* lessons.js - the lesson content. Written for young learners preparing for
   Trinity College London Grade 1 Theory of Music.

   Block types:
   say   - Ollie the owl speaks          p    - a paragraph (HTML allowed)
   staff - music (see notation.js)       grand - treble + bass staves together
   kb    - piano keyboard                tip  - "Top tip" box      fact - "Did you know?" box
   check - a quick question (skill id)   list - bullet list         table - rows of [left, right]
   explore - a keyboard you can play that names each key you press
*/
(function (global) {
  'use strict';

  const L = [];

  // 1 ---------------------------------------------------------------
  L.push({
    id: 'stave', title: 'The Stave', emoji: '🎼', color: '#f97316',
    blurb: 'The five lines where music lives',
    skills: ['stave-facts', 'line-or-space', 'which-line', 'stem-rule', 'high-low'],
    pages: [
      [
        { t: 'say', text: "Hoo-hoo! I'm <b>Ollie the Owl</b> 🦉 and I'm going to help you read and write music. Ready? Let's go!" },
        { t: 'p', html: 'When you read a story, you are reading somebody\'s <b>words</b>. When you read music, you are reading somebody\'s <b>musical ideas</b>. Writing music down means anyone, anywhere, can play your tune!' },
        { t: 'p', html: 'Music is written on <b>five lines</b>. Together they are called a <b>stave</b> (some people say <i>staff</i>).' },
        { t: 'staff', spec: { clef: 'none', notes: '', width: 300 }, caption: 'A stave: 5 lines and 4 spaces' },
        { t: 'tip', html: 'Count the lines from the <b>bottom</b> up: line 1 is at the bottom and line 5 is at the top. The same goes for spaces: space 1 is the lowest.' }
      ],
      [
        { t: 'say', text: 'Notes sit on the stave like birds on telephone wires! 🐦' },
        { t: 'p', html: 'The round part of a note is the <b>note-head</b>. It is <b>oval</b>, like an egg lying on its side, not a perfect circle.' },
        { t: 'p', html: 'A note can sit <b>on a line</b> (the line goes right through its middle):' },
        { t: 'staff', spec: { clef: 'none', notes: 'e4/w g4/w b4/w d5/w f5/w', width: 300 } },
        { t: 'p', html: '…or <b>in a space</b> (snuggled between two lines):' },
        { t: 'staff', spec: { clef: 'none', notes: 'f4/w a4/w c5/w e5/w', width: 260 } },
        { t: 'check', skill: 'line-or-space' }
      ],
      [
        { t: 'say', text: 'Up the stave = up in pitch. Down the stave = down in pitch. Like climbing stairs! 🪜' },
        { t: 'p', html: '<b>High</b> notes are written near the top of the stave and <b>low</b> notes near the bottom. Press Listen to hear the notes climb up.' },
        { t: 'staff', spec: { clef: 'treble', notes: 'e4/q f4/q g4/q a4/q b4/q c5/q d5/q e5/q f5/q', play: true } },
        { t: 'check', skill: 'high-low' }
      ],
      [
        { t: 'say', text: 'Some notes have a stick called a <b>stem</b>. There is a simple rule for which way it goes.' },
        { t: 'list', items: [
          'Notes <b>below</b> the middle line: stem goes <b>UP</b>, on the <b>right</b> side of the note-head. ⬆️',
          'Notes <b>above</b> the middle line: stem goes <b>DOWN</b>, on the <b>left</b> side. ⬇️',
          'Notes <b>on</b> the middle line: the stem can go either way.'
        ] },
        { t: 'staff', spec: { clef: 'none', notes: 'e4/q f4/q g4/q a4/q b4/qU b4/qD c5/q d5/q e5/q f5/q' }, caption: 'Low notes: stems up. High notes: stems down.' },
        { t: 'tip', html: 'Keep stems about as tall as the stave is high (about three spaces) and draw them nice and straight.' },
        { t: 'fact', html: 'Some note-heads are coloured in (black) and some are hollow (white). That tells you how long the note lasts. You will learn about that soon!' },
        { t: 'check', skill: 'stem-rule' }
      ]
    ]
  });

  // 2 ---------------------------------------------------------------
  L.push({
    id: 'clefs', title: 'Clefs & Middle C', emoji: '🗝️', color: '#eab308',
    blurb: 'Treble clef, bass clef and the most famous note',
    skills: ['clef-facts', 'clef-id', 'middle-c'],
    pages: [
      [
        { t: 'say', text: 'Notes have names, just like you! But we only use <b>seven letters</b>: A B C D E F G.' },
        { t: 'p', html: 'After G, the letters start again: A B C D E F G A B C… round and round, higher and higher.' },
        { t: 'fact', html: 'People have been naming notes with letters for more than 2,000 years. The Ancient Greeks did it too! 🏛️' },
        { t: 'p', html: 'But how do we know <i>which</i> note is on each line? That is the job of the <b>clef</b>, the special sign at the start of every stave.' }
      ],
      [
        { t: 'say', text: 'Meet the <b>treble clef</b>. It looks like a fancy swirl! 🌀' },
        { t: 'staff', spec: { clef: 'treble', notes: 'g4/w@G', width: 180 } },
        { t: 'p', html: 'The treble clef is used for <b>higher</b> notes. On the piano, your <b>right hand</b> usually reads it.' },
        { t: 'p', html: 'Its curly middle wraps around the <b>2nd line</b>, which is where the note <b>G</b> lives. That is why it is also called the <b>G clef</b>.' },
        { t: 'tip', html: 'To draw one: start with a line going down, then loop up and around, finishing with a curl around the 2nd line. Practise it on paper. Draw it in one smooth line!' }
      ],
      [
        { t: 'say', text: 'And this is the <b>bass clef</b>. It has two dots, like eyes! 👀' },
        { t: 'staff', spec: { clef: 'bass', notes: 'f3/w@F', width: 180 } },
        { t: 'p', html: 'The bass clef is used for <b>lower</b> notes. On the piano, your <b>left hand</b> usually reads it.' },
        { t: 'p', html: 'Its two dots sit either side of the <b>4th line</b>, which is where <b>F</b> lives. So it is also called the <b>F clef</b>.' },
        { t: 'check', skill: 'clef-id' }
      ],
      [
        { t: 'say', text: 'Now for a superstar note: <b>Middle C</b>! ⭐' },
        { t: 'p', html: 'Middle C is called "middle" because it is near the <b>middle of the piano</b>. Find it on this keyboard:' },
        { t: 'kb', opts: { start: 'c3', whites: 15, labels: 'c', marks: { c4: { color: '#fde047', text: 'C' } } } },
        { t: 'p', html: 'Middle C can be written in <b>both</b> clefs. It sits on its own little line called a <b>leger line</b>: just <b>below</b> the treble stave, or just <b>above</b> the bass stave. Both mean exactly the same note!' },
        { t: 'grand', spec: { treble: 'c4/w', bass: 'c4/w', width: 220, play: [{ midis: [60], beats: 2 }] } },
        { t: 'tip', html: 'A leger line is drawn the same distance from the stave as the stave lines are from each other, and only a little wider than the note-head.' },
        { t: 'list', items: ['Middle C in the <b>treble</b> clef: usually played with the <b>right hand</b>.', 'Middle C in the <b>bass</b> clef: usually played with the <b>left hand</b>.'] },
        { t: 'check', skill: 'middle-c' }
      ]
    ]
  });

  // 3 ---------------------------------------------------------------
  L.push({
    id: 'treble-notes', title: 'Treble Clef Notes', emoji: '🎹', color: '#22c55e',
    blurb: 'Name every note in the treble clef',
    skills: ['name-treble', 'find-treble', 'word-treble'],
    pages: [
      [
        { t: 'say', text: "Let's learn the treble clef notes. Here are <b>all</b> the ones you need for Grade 1!" },
        { t: 'staff', spec: { clef: 'treble', notes: 'b3/q@B c4/q!@C d4/q@D e4/q@E f4/q@F g4/q@G a4/q@A b4/q@B c5/q@C d5/q@D e5/q@E f5/q@F g5/q@G a5/q@A', play: true, spacing: 34 } },
        { t: 'p', html: 'Start at Middle C (red) and go up one step at a time: line, space, line, space… saying the alphabet as you go.' }
      ],
      [
        { t: 'say', text: 'Here is a trick: learn the <b>lines</b> and the <b>spaces</b> separately.' },
        { t: 'p', html: '<b>Lines</b> (bottom to top): E G B D F' },
        { t: 'staff', spec: { clef: 'treble', notes: 'e4/w@E g4/w@G b4/w@B d5/w@D f5/w@F', width: 300 } },
        { t: 'tip', html: 'Make up a silly sentence: <b>E</b>very <b>G</b>reen <b>B</b>us <b>D</b>rives <b>F</b>ast 🚌 or <b>E</b>lephants <b>G</b>o <b>B</b>ouncing <b>D</b>own <b>F</b>ields 🐘' },
        { t: 'p', html: '<b>Spaces</b> (bottom to top): F A C E. They spell a word!' },
        { t: 'staff', spec: { clef: 'treble', notes: 'f4/w@F a4/w@A c5/w@C e5/w@E', width: 260 } },
        { t: 'tip', html: 'The spaces spell <b>FACE</b> 😊 easy to remember!' }
      ],
      [
        { t: 'say', text: 'Try it! Press any key and I\'ll tell you its name.' },
        { t: 'explore', clef: 'treble' },
        { t: 'fact', html: 'Two notes with the same letter but in different places on the stave are in different <b>registers</b>. The distance from one note to the next one with the same name is called an <b>octave</b>.' },
        { t: 'check', skill: 'name-treble' }
      ],
      [
        { t: 'say', text: 'Secret code time! 🕵️ Notes can spell words.' },
        { t: 'staff', spec: { clef: 'treble', notes: 'b4/q@B a4/q@A g4/q@G', width: 200, play: true } },
        { t: 'p', html: 'These notes spell <b>BAG</b>! In the quiz you will crack more secret words.' },
        { t: 'check', skill: 'word-treble' }
      ]
    ]
  });

  // 4 ---------------------------------------------------------------
  L.push({
    id: 'bass-notes', title: 'Bass Clef Notes', emoji: '🐻', color: '#14b8a6',
    blurb: 'Name every note in the bass clef',
    skills: ['name-bass', 'find-bass', 'word-bass'],
    pages: [
      [
        { t: 'say', text: 'Now the low notes, in the <b>bass clef</b>. Grrr! 🐻' },
        { t: 'staff', spec: { clef: 'bass', notes: 'e2/q@E f2/q@F g2/q@G a2/q@A b2/q@B c3/q@C d3/q@D e3/q@E f3/q@F g3/q@G a3/q@A b3/q@B c4/q!@C d4/q@D', play: true, spacing: 34 } },
        { t: 'p', html: 'Notice Middle C (red) is now at the <b>top</b>, on a leger line above the stave.' },
        { t: 'tip', html: 'Careful! The bass clef notes are <b>not</b> in the same places as the treble clef notes. Always check the clef first.' }
      ],
      [
        { t: 'say', text: 'Lines and spaces again, with new sentences.' },
        { t: 'p', html: '<b>Lines</b> (bottom to top): G B D F A' },
        { t: 'staff', spec: { clef: 'bass', notes: 'g2/w@G b2/w@B d3/w@D f3/w@F a3/w@A', width: 300 } },
        { t: 'tip', html: '<b>G</b>ood <b>B</b>oys <b>D</b>eserve <b>F</b>un <b>A</b>lways 🎉 or <b>G</b>rizzly <b>B</b>ears <b>D</b>on\'t <b>F</b>ly <b>A</b>eroplanes ✈️' },
        { t: 'p', html: '<b>Spaces</b> (bottom to top): A C E G' },
        { t: 'staff', spec: { clef: 'bass', notes: 'a2/w@A c3/w@C e3/w@E g3/w@G', width: 260 } },
        { t: 'tip', html: '<b>A</b>ll <b>C</b>ows <b>E</b>at <b>G</b>rass 🐄' }
      ],
      [
        { t: 'say', text: 'Use the F clef to help! The dots point to F. Count up or down from there.' },
        { t: 'explore', clef: 'bass' },
        { t: 'check', skill: 'name-bass' }
      ],
      [
        { t: 'say', text: 'Can you crack a bass clef secret word? 🕵️' },
        { t: 'staff', spec: { clef: 'bass', notes: 'f3/q@F a3/q@A c3/q@C e3/q@E', width: 220, play: true } },
        { t: 'p', html: 'F, A, C, E… that spells <b>FACE</b>!' },
        { t: 'check', skill: 'word-bass' }
      ]
    ]
  });

  // 5 ---------------------------------------------------------------
  L.push({
    id: 'note-values', title: 'Note Values', emoji: '⏱️', color: '#3b82f6',
    blurb: 'How long does each note last?',
    skills: ['value-name', 'value-beats', 'add-beats', 'value-facts'],
    pages: [
      [
        { t: 'say', text: 'Notes don\'t just tell you <i>which</i> sound to play. They also tell you <b>how long</b> to hold it! ⏳' },
        { t: 'p', html: 'Musicians feel a steady <b>beat</b>, like a ticking clock or your heartbeat. At Grade 1 we count in <b>crotchet</b> beats.' },
        { t: 'staff', spec: { clef: 'none', time: '4/4', notes: 'b4/q b4/q b4/q b4/q | b4/q b4/q b4/q b4/q |', play: true }, caption: 'Clap along: 1 2 3 4, 1 2 3 4' }
      ],
      [
        { t: 'say', text: 'Here is the family of notes, from longest to shortest:' },
        { t: 'table', rows: [
          [{ staff: { clef: 'none', notes: 'b4/w', width: 90, small: true } }, '<b>Semibreve</b>: 4 beats. Hold it! 1-2-3-4'],
          [{ staff: { clef: 'none', notes: 'b4/hd', width: 90, small: true } }, '<b>Dotted minim</b>: 3 beats'],
          [{ staff: { clef: 'none', notes: 'b4/h', width: 90, small: true } }, '<b>Minim</b>: 2 beats'],
          [{ staff: { clef: 'none', notes: 'b4/q', width: 90, small: true } }, '<b>Crotchet</b>: 1 beat'],
          [{ staff: { clef: 'none', notes: '[b4/8 b4/8]', width: 110, small: true } }, '<b>Quavers</b>: ½ beat each. Two quavers = 1 beat. At Grade 1 they are joined in pairs (or groups)']
        ] },
        { t: 'fact', html: 'A semibreve is the whole thing. A minim is half of it. A crotchet is a quarter. That is why Americans call them <b>whole, half and quarter notes</b>! 🍕' }
      ],
      [
        { t: 'say', text: 'What is that little dot doing? 🔴' },
        { t: 'p', html: 'A <b>dot</b> after a note makes it longer by <b>half of its value</b>.' },
        { t: 'p', html: 'Minim (2 beats) + half of 2 (1 beat) = <b>3 beats</b>. That is a <b>dotted minim</b>!' },
        { t: 'staff', spec: { clef: 'none', notes: 'b4/h@2 b4/q@+1 || b4/hd@=3', width: 280 } },
        { t: 'tip', html: 'If the note is in a <b>space</b>, put the dot in the same space. If the note is on a <b>line</b>, put the dot in the space just above.' },
        { t: 'check', skill: 'value-beats' }
      ],
      [
        { t: 'say', text: 'Maths time! Add up the beats. ➕' },
        { t: 'staff', spec: { clef: 'none', notes: '[b4/8 b4/8] b4/q b4/h', spacing: 60 } },
        { t: 'p', html: '½ + ½ + 1 + 2 = <b>4 crotchet beats</b>' },
        { t: 'table', rows: [['Crotchet', 'Quarter note'], ['Minim', 'Half note'], ['Semibreve', 'Whole note'], ['Quaver', 'Eighth note']], head: ['UK name', 'Other name (USA)'] },
        { t: 'check', skill: 'add-beats' }
      ]
    ]
  });

  // 6 ---------------------------------------------------------------
  L.push({
    id: 'rests', title: 'Rests', emoji: '🤫', color: '#6366f1',
    blurb: 'Silence counts too!',
    skills: ['rest-name', 'rest-beats', 'add-beats-rests', 'rest-facts'],
    pages: [
      [
        { t: 'say', text: 'Shhh! 🤫 A <b>rest</b> is a silence. You still count the beats, you just don\'t play.' },
        { t: 'table', rows: [
          [{ staff: { clef: 'treble', notes: 'r/w', width: 120, small: true } }, '<b>Semibreve rest</b>: 4 beats of silence, or a <b>whole bar</b> of silence in any time signature. It <b>hangs down</b> from the 4th line.'],
          [{ staff: { clef: 'treble', notes: 'r/h', width: 120, small: true } }, '<b>Minim rest</b>: 2 beats. It <b>sits on</b> the middle line.'],
          [{ staff: { clef: 'treble', notes: 'r/q', width: 120, small: true } }, '<b>Crotchet rest</b>: 1 beat. A squiggly zig-zag.']
        ] }
      ],
      [
        { t: 'say', text: 'The semibreve rest and minim rest look like twins. Here\'s how to tell them apart:' },
        { t: 'tip', html: '🛳️ "<b>Semibreve submarine</b>": it hangs DOWN under the line, like a submarine under the sea.<br>🎩 The <b>minim rest</b> sits ON the line, like a hat on a head.' },
        { t: 'p', html: 'For a 3-beat silence at Grade 1, don\'t use a dotted rest. Write a <b>minim rest + crotchet rest</b>.' },
        { t: 'staff', spec: { clef: 'treble', notes: 'r/h%@2 r/q%@+1', width: 200 } },
        { t: 'check', skill: 'rest-name' }
      ],
      [
        { t: 'say', text: 'Rests and notes add up together. Count everything!' },
        { t: 'staff', spec: { clef: 'none', notes: 'r/q b4/w', spacing: 70 } },
        { t: 'p', html: '1 + 4 = <b>5 crotchet beats</b>' },
        { t: 'check', skill: 'add-beats-rests' }
      ]
    ]
  });

  // 7 ---------------------------------------------------------------
  L.push({
    id: 'time', title: 'Bars & Time Signatures', emoji: '🥁', color: '#8b5cf6',
    blurb: 'Counting beats in groups',
    skills: ['time-facts', 'beats-in-bar', 'which-time', 'missing-note'],
    pages: [
      [
        { t: 'say', text: 'Beats like to travel in little groups called <b>bars</b>. 🚃' },
        { t: 'p', html: 'A <b>bar line</b> shows where one bar ends and the next begins. A <b>double bar line</b> (thin + thick) shows the end of the piece. 🏁' },
        { t: 'staff', spec: { clef: 'none', notes: 'b4/q b4/q | b4/q b4/q | b4/q b4/q | b4/h |]', play: true }, caption: '2 crotchet beats in each bar' },
        { t: 'p', html: 'The <b>first beat</b> of each bar feels a little bit stronger: <b>ONE</b> two, <b>ONE</b> two.' }
      ],
      [
        { t: 'say', text: 'The <b>time signature</b> is two numbers at the start. It tells you how to count.' },
        { t: 'list', items: ['<b>Top number</b>: how many beats in each bar.', '<b>Bottom number</b>: what kind of beat. At Grade 1 it is always <b>4</b>, which means crotchet beats.'] },
        { t: 'staff', spec: { clef: 'none', time: '2/4', notes: 'b4/q b4/q | b4/h |', play: true }, caption: '2/4 = two crotchet beats per bar (like a march: LEFT right)' },
        { t: 'staff', spec: { clef: 'none', time: '3/4', notes: 'b4/q b4/q b4/q | b4/hd |', play: true }, caption: '3/4 = three crotchet beats per bar (like a waltz: ONE two three)' },
        { t: 'staff', spec: { clef: 'none', time: '4/4', notes: 'b4/q b4/q b4/q b4/q | b4/w |', play: true }, caption: '4/4 = four crotchet beats per bar' },
        { t: 'staff', spec: { clef: 'none', time: 'C', notes: 'b4/h b4/h | b4/w |', play: true }, caption: 'C = "common time", another way to write 4/4' },
        { t: 'check', skill: 'beats-in-bar' }
      ],
      [
        { t: 'say', text: 'Detective time 🔍 Add up the beats in a bar to find the missing time signature.' },
        { t: 'staff', spec: { clef: 'none', notes: 'b4/h b4/q | b4/q [b4/8 b4/8] b4/q |]' } },
        { t: 'p', html: 'Bar 1: 2 + 1 = 3. Bar 2: 1 + 1 + 1 = 3. So the time signature is <b>3/4</b>!' },
        { t: 'check', skill: 'which-time' },
        { t: 'check', skill: 'missing-note' }
      ]
    ]
  });

  // 8 ---------------------------------------------------------------
  L.push({
    id: 'tones', title: 'Tones & Semitones', emoji: '👣', color: '#ec4899',
    blurb: 'Big steps and little steps',
    skills: ['tone-semitone', 'semitone-facts'],
    pages: [
      [
        { t: 'say', text: 'Let\'s walk along the piano! Some steps are big and some are tiny. 👣' },
        { t: 'p', html: 'A <b>semitone</b> is the smallest step: from one key to the very <b>next</b> key, black or white.' },
        { t: 'p', html: 'A <b>tone</b> is two semitones: it skips over one key in between.' },
        { t: 'kb', opts: { start: 'c4', whites: 8, labels: 'all', marks: { e4: { color: '#fbcfe8' }, f4: { color: '#fbcfe8' }, b4: { color: '#fbcfe8' }, c5: { color: '#fbcfe8' } } }, caption: 'Pink: E–F and B–C are semitones (no black key between)' }
      ],
      [
        { t: 'say', text: 'Here is the easy rule for white keys:' },
        { t: 'list', items: ['If there is a <b>black key</b> in between: it is a <b>tone</b>. (C–D, D–E, F–G, G–A, A–B)', 'If there is <b>no black key</b> in between: it is a <b>semitone</b>. (E–F and B–C)'] },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4/w d4/w e4/w f4/w g4/w a4/w b4/w c5/w', brackets: [[2, 3, 'S'], [6, 7, 'S']], play: true }, caption: 'Play every white note from C to C: the scale of C major' },
        { t: 'fact', html: 'String players can feel tones and semitones with their fingers: semitone fingers sit close together and tone fingers are further apart!' },
        { t: 'check', skill: 'tone-semitone' }
      ]
    ]
  });

  // 9 ---------------------------------------------------------------
  L.push({
    id: 'accidentals', title: 'Sharps, Flats & Naturals', emoji: '♯', color: '#f43f5e',
    blurb: 'Signs that move notes up or down',
    skills: ['acc-name', 'acc-facts', 'name-acc', 'acc-key'],
    pages: [
      [
        { t: 'say', text: 'Accidentals are little signs that change a note. No accident about it! 😄' },
        { t: 'table', rows: [
          [{ staff: { clef: 'treble', notes: 'f#4/w', width: 110, small: true } }, '<b>Sharp ♯</b>: raises the note by a <b>semitone</b> (moves up to the very next key). F → F♯'],
          [{ staff: { clef: 'treble', notes: 'bb4/w', width: 110, small: true } }, '<b>Flat ♭</b>: lowers the note by a <b>semitone</b> (moves down to the very next key). B → B♭'],
          [{ staff: { clef: 'treble', notes: 'bn4/w', width: 110, small: true } }, '<b>Natural ♮</b>: cancels a sharp or flat and takes the note back to normal.']
        ] },
        { t: 'kb', opts: { start: 'c4', whites: 8, labels: 'all', marks: { 'f#4': { color: '#f43f5e', text: 'F♯' }, 'a#4': { color: '#3b82f6', text: 'B♭' } } } }
      ],
      [
        { t: 'say', text: 'Some important accidental rules:' },
        { t: 'list', items: ['We write the accidental just <b>before</b> the note, on the <b>same</b> line or space.', 'An accidental lasts until the <b>end of the bar</b>. The bar line cancels it.', 'It only affects notes on <b>exactly the same</b> line or space.'] },
        { t: 'staff', spec: { clef: 'treble', time: '4/4', notes: 'f#4/q! g4/q f4/q! e4/q | f4/w |', play: true }, caption: 'Both red notes are F♯ (the sharp lasts the whole bar). The F in bar 2 is a normal F.' },
        { t: 'tip', html: 'When you write a sharp, make sure its middle box sits exactly on the line or space of the note, so nobody gets muddled.' },
        { t: 'check', skill: 'name-acc' },
        { t: 'check', skill: 'acc-key' }
      ]
    ]
  });

  // 10 ---------------------------------------------------------------
  L.push({
    id: 'c-major', title: 'C Major Scale', emoji: '🏠', color: '#0ea5e9',
    blurb: 'Your first key, and the "home" note',
    skills: ['scale-facts', 'degree', 'tone-semitone'],
    pages: [
      [
        { t: 'say', text: 'When a piece is "in the key of C major", most of its notes come from the <b>scale of C major</b>.' },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4/w@1 d4/w@2 e4/w@3 f4/w@4 g4/w@5 a4/w@6 b4/w@7 c5/w@8', brackets: [[2, 3, 'S'], [6, 7, 'S']], play: true } },
        { t: 'p', html: 'Each step of the scale has a number called a <b>degree</b>. Semitones (S) are between degrees <b>3–4</b> and <b>7–8</b>. All the other steps are tones.' }
      ],
      [
        { t: 'say', text: 'The 1st degree is the most important note of all: the <b>tonic</b>! 🏠' },
        { t: 'p', html: 'The tonic is the <b>home note</b>. It can also be called <b>doh</b>. In C major, the tonic is <b>C</b>.' },
        { t: 'p', html: 'Tunes often <b>start and finish</b> on the tonic. Listen: doesn\'t this tune sound finished?' },
        { t: 'staff', spec: { clef: 'treble', time: '4/4', notes: 'c4/q e4/q g4/q e4/q | f4/q d4/q b3/q d4/q | c4/w |]', play: true } },
        { t: 'check', skill: 'degree' }
      ]
    ]
  });

  // 11 ---------------------------------------------------------------
  L.push({
    id: 'triad', title: 'The Tonic Triad', emoji: '⛄', color: '#06b6d4',
    blurb: 'A snowman chord of three notes',
    skills: ['triad-facts', 'triad-notes'],
    pages: [
      [
        { t: 'say', text: 'A <b>chord</b> is two or more notes played at the same time. 🎶' },
        { t: 'p', html: 'A <b>tonic triad</b> is a chord made from the <b>1st, 3rd and 5th</b> degrees of the scale.' },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4/w%@1 d4/w e4/w%@3 f4/w g4/w%@5 a4/w b4/w c5/w', spacing: 34 } },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4.e4.g4/w@I', width: 160, play: true }, caption: 'Tonic triad of C major: C E G. It looks like a snowman! ⛄' }
      ],
      [
        { t: 'say', text: 'There are two ways to label a tonic triad:' },
        { t: 'list', items: ['A <b>Roman numeral I</b> written <b>below</b> the stave (because it is built on degree 1).', 'A <b>chord symbol</b> (the letter name, e.g. <b>C</b>) written <b>above</b> the stave. Guitar players love these! 🎸'] },
        { t: 'grand', spec: { treble: 'c4.e4.g4/w', bass: 'c3.e3.g3/w', width: 200, play: [{ midis: [48, 52, 55, 60, 64, 67], beats: 3 }] } },
        { t: 'p', html: 'Any chord using only C, E and G (high or low) is a C chord. Tunes made of C, E and G fit beautifully with it.' },
        { t: 'check', skill: 'triad-notes' }
      ]
    ]
  });

  // 12 ---------------------------------------------------------------
  L.push({
    id: 'g-f-major', title: 'G Major & F Major', emoji: '🌈', color: '#10b981',
    blurb: 'Two new keys with a sharp and a flat',
    skills: ['scale-facts', 'degree', 'spot-scale'],
    pages: [
      [
        { t: 'say', text: 'Every major scale must follow the same pattern: semitones between <b>3–4</b> and <b>7–8</b>.' },
        { t: 'p', html: 'C major works with only white keys. But if we start on G, the step from 7 to 8 (F to G) is a tone, not a semitone. Oops!' },
        { t: 'p', html: 'Fix: raise F to <b>F♯</b>. Now 7–8 (F♯–G) is a semitone. 🎉' },
        { t: 'staff', spec: { clef: 'treble', notes: 'g4/w@1 a4/w@2 b4/w@3 c5/w@4 d5/w@5 e5/w@6 f#5/w!@7 g5/w@8', brackets: [[2, 3, 'S'], [6, 7, 'S']], play: true, spacing: 36 }, caption: 'G major: one sharp, F♯' }
      ],
      [
        { t: 'say', text: 'Now let\'s start on F.' },
        { t: 'p', html: 'From F, the step from 3 to 4 (A to B) is a tone. We need a semitone, so lower B to <b>B♭</b>.' },
        { t: 'staff', spec: { clef: 'treble', notes: 'f4/w@1 g4/w@2 a4/w@3 bb4/w!@4 c5/w@5 d5/w@6 e5/w@7 f5/w@8', brackets: [[2, 3, 'S'], [6, 7, 'S']], play: true, spacing: 36 }, caption: 'F major: one flat, B♭' },
        { t: 'staff', spec: { clef: 'bass', notes: 'g2/w a2/w b2/w c3/w d3/w e3/w f#3/w! g3/w', play: true, spacing: 34 }, caption: 'G major in the bass clef' },
        { t: 'tip', html: 'When the scale goes <b>down</b>, the degrees go 8 7 6 5 4 3 2 1.' },
        { t: 'check', skill: 'spot-scale' }
      ]
    ]
  });

  // 13 ---------------------------------------------------------------
  L.push({
    id: 'key-signatures', title: 'Key Signatures', emoji: '🔑', color: '#a855f7',
    blurb: 'The secret code after the clef',
    skills: ['keysig-id', 'keysig-facts', 'triad-id', 'key-from-music'],
    pages: [
      [
        { t: 'say', text: 'Writing ♯ in front of every F gets tiring! So composers use a shortcut: the <b>key signature</b>. 🔑' },
        { t: 'p', html: 'A key signature goes at the start of <b>every stave</b>, right after the clef. It means "make these notes sharp (or flat) all the way through, in every register".' },
        { t: 'staff', spec: { clef: 'treble', time: '3/4', notes: 'g4/q f#4/q! e4/q | f#5/h! d5/q |', play: true }, caption: 'Without a key signature: lots of sharps' },
        { t: 'staff', spec: { clef: 'treble', key: 'G', time: '3/4', notes: 'g4/q f4/q e4/q | f5/h d5/q |', play: true }, caption: 'With a key signature: same music, tidier!' }
      ],
      [
        { t: 'say', text: 'Here are the three Grade 1 key signatures. Learn where they sit!' },
        { t: 'table', rows: [
          ['<b>C major</b><br>no sharps or flats', { staff: { clef: 'treble', notes: '', width: 120, small: true } }, { staff: { clef: 'bass', notes: '', width: 120, small: true } }],
          ['<b>G major</b><br>F♯', { staff: { clef: 'treble', key: 'G', notes: '', width: 120, small: true } }, { staff: { clef: 'bass', key: 'G', notes: '', width: 120, small: true } }],
          ['<b>F major</b><br>B♭', { staff: { clef: 'treble', key: 'F', notes: '', width: 120, small: true } }, { staff: { clef: 'bass', key: 'F', notes: '', width: 120, small: true } }]
        ] },
        { t: 'tip', html: 'The F♯ sits on the <b>top line</b> in the treble clef and the <b>4th line</b> in the bass clef. The B♭ sits on the <b>middle line</b> in the treble clef and the <b>2nd line</b> in the bass clef.' },
        { t: 'check', skill: 'keysig-id' }
      ],
      [
        { t: 'say', text: 'Using the key signature, you can find the tonic triad too!' },
        { t: 'table', rows: [
          [{ staff: { clef: 'treble', key: 'G', notes: 'g4.b4.d5/w', width: 130, small: true } }, 'G major tonic triad: <b>G B D</b>. Label: <b>I</b> or <b>G</b>'],
          [{ staff: { clef: 'treble', key: 'F', notes: 'f4.a4.c5/w', width: 130, small: true } }, 'F major tonic triad: <b>F A C</b>. Label: <b>I</b> or <b>F</b>']
        ] },
        { t: 'check', skill: 'triad-id' }
      ]
    ]
  });

  // 14 ---------------------------------------------------------------
  L.push({
    id: 'intervals', title: 'Intervals', emoji: '📏', color: '#f59e0b',
    blurb: 'Measuring the distance between notes',
    skills: ['interval-name', 'interval-facts'],
    pages: [
      [
        { t: 'say', text: 'An <b>interval</b> is the distance between two notes. Let\'s measure! 📏' },
        { t: 'p', html: 'Count up from the <b>bottom note</b>. The bottom note is always number <b>1</b>.' },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4/q@1 d4/qx@2 e4/qx@3 f4/qx@4 g4/q@5', width: 280, play: true }, caption: 'C up to G is a 5th' }
      ],
      [
        { t: 'say', text: 'These are the Grade 1 intervals:' },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4.c4/w@Unison c4.d4/w@2nd c4.e4/w@3rd c4.f4/w@4th c4.g4/w@5th c4.c5/w@Octave', spacing: 62, play: true } },
        { t: 'list', items: ['<b>Unison</b>: both notes are exactly the same.', '<b>Octave</b>: the same letter name, 8 notes apart.', '<b>Unison, 3rd, 5th</b>: both notes on lines, or both in spaces.', '<b>2nd, 4th, octave</b>: one on a line and one in a space.'] },
        { t: 'tip', html: 'Intervals can be played together (stacked) or one after the other. You count them the same way.' },
        { t: 'check', skill: 'interval-name' }
      ]
    ]
  });

  // 15 ---------------------------------------------------------------
  L.push({
    id: 'circle', title: 'The Circle of 5ths', emoji: '🗺️', color: '#84cc16',
    blurb: 'A map of all the keys',
    skills: ['circle-facts', 'keysig-id'],
    pages: [
      [
        { t: 'say', text: 'The <b>circle of 5ths</b> is a map of keys. It shows how many sharps or flats each key has. 🗺️' },
        { t: 'html', html: 'circle' },
        { t: 'list', items: ['<b>C major</b> sits at the top: no sharps or flats.', 'Go <b>one step clockwise</b> (up a 5th from C: C D E F <b>G</b>): <b>G major</b>, one sharp.', 'Go <b>one step anticlockwise</b> (down a 5th from C: C B A G <b>F</b>): <b>F major</b>, one flat.'] },
        { t: 'fact', html: 'The rest of the circle works the same way. Each step clockwise adds a sharp; each step anticlockwise adds a flat. You\'ll explore more of it in later grades!' },
        { t: 'check', skill: 'circle-facts' }
      ]
    ]
  });

  // 16 ---------------------------------------------------------------
  L.push({
    id: 'arpeggios', title: 'Arpeggios', emoji: '🪜', color: '#d946ef',
    blurb: 'Chords broken into a tune',
    skills: ['arp-facts', 'arp-spot', 'arp-direction'],
    pages: [
      [
        { t: 'say', text: 'Take a tonic triad, break it up, and play the notes one at a time. That\'s an <b>arpeggio</b>! 🪜' },
        { t: 'staff', spec: { clef: 'treble', key: 'F', notes: 'f4.a4.c5/w', width: 150 }, caption: 'Tonic triad of F major' },
        { t: 'p', html: 'A one-octave arpeggio goes up <b>1 3 5 8</b> and back down <b>5 3 1</b>.' },
        { t: 'staff', spec: { clef: 'treble', key: 'F', notes: 'f4/w@1 a4/w@3 c5/w@5 f5/w@8 c5/w@5 a4/w@3 f4/w@1', play: true, spacing: 36 } },
        { t: 'staff', spec: { clef: 'bass', key: 'G', notes: 'g2/w@1 b2/w@3 d3/w@5 g3/w@8 d3/w@5 b2/w@3 g2/w@1', play: true, spacing: 36 }, caption: 'G major arpeggio in the bass clef' },
        { t: 'fact', html: '"Arpeggio" comes from the Italian word for <b>harp</b>, because harpists play chords one string at a time. 🪕' },
        { t: 'check', skill: 'arp-spot' }
      ]
    ]
  });

  // 17 ---------------------------------------------------------------
  L.push({
    id: 'beaming', title: 'Beaming Quavers', emoji: '🌉', color: '#0891b2',
    blurb: 'Joining quavers the right way',
    skills: ['beam-spot', 'beam-facts'],
    pages: [
      [
        { t: 'say', text: 'Quavers love holding hands! The thick line joining them is a <b>beam</b>. 🌉' },
        { t: 'p', html: 'Two quavers that fill <b>one crotchet beat</b> are beamed together:' },
        { t: 'staff', spec: { clef: 'none', time: '2/4', notes: '[b4/8 b4/8] b4/q |', width: 200 } },
        { t: 'p', html: 'Four quavers that fill <b>two next-door beats</b> can be beamed together too:' },
        { t: 'staff', spec: { clef: 'none', time: '2/4', notes: '[b4/8 b4/8 b4/8 b4/8] |', width: 200 } }
      ],
      [
        { t: 'say', text: 'Watch out for the <b>invisible wall</b> in 4/4! 🧱' },
        { t: 'p', html: 'In 4/4, imagine a wall between beats 2 and 3. Never beam across it. Beat 1+2 is one team, beat 3+4 is another team.' },
        { t: 'staff', spec: { clef: 'none', time: '4/4', notes: 'b4/q [b4/8% b4/8%] [b4/8% b4/8%] b4/q |', width: 260 }, caption: '✅ Correct: two separate pairs' },
        { t: 'staff', spec: { clef: 'none', time: '4/4', notes: 'b4/q [b4/8! b4/8! b4/8! b4/8!] b4/q |', width: 260 }, caption: '❌ Wrong: this crosses the middle wall' },
        { t: 'p', html: 'In <b>3/4</b>, a whole bar of six quavers is beamed all together:' },
        { t: 'staff', spec: { clef: 'none', time: '3/4', notes: '[b4/8 b4/8 b4/8 b4/8 b4/8 b4/8] |', width: 260 } },
        { t: 'tip', html: 'Composers sometimes bend the rules in real pieces, but in your exam always follow them!' },
        { t: 'check', skill: 'beam-spot' }
      ]
    ]
  });

  // 18 ---------------------------------------------------------------
  L.push({
    id: 'grouping-rests', title: 'Grouping Rests', emoji: '🧩', color: '#7c3aed',
    blurb: 'Writing silences neatly',
    skills: ['rest-spot', 'rest-group-facts'],
    pages: [
      [
        { t: 'say', text: 'Rests have tidy-up rules too. 🧩' },
        { t: 'list', items: [
          'A <b>whole bar of silence</b> in any time signature: a <b>semibreve rest</b> in the middle of the bar.',
          'In 4/4, use a <b>minim rest</b> only on beats 1–2 or 3–4 (the same invisible wall as for quavers!).',
          'In 3/4, two beats of silence after beat 1 are <b>two crotchet rests</b>.'
        ] },
        { t: 'staff', spec: { clef: 'none', time: '4/4', notes: 'b4/q r/q% r/q% b4/q |', width: 240 }, caption: '✅ Correct: two crotchet rests (beats 2 and 3)' },
        { t: 'staff', spec: { clef: 'none', time: '4/4', notes: 'b4/q r/h! b4/q |', width: 240 }, caption: '❌ Wrong: the minim rest crosses the middle wall' },
        { t: 'staff', spec: { clef: 'none', time: '3/4', notes: 'b4/q r/q% r/q% | r/w% |', width: 260 }, caption: '✅ 3/4: two crotchet rests; then a whole bar of silence' },
        { t: 'check', skill: 'rest-spot' }
      ]
    ]
  });

  // 19 ---------------------------------------------------------------
  L.push({
    id: 'rhythm-ostinato', title: 'Rhythms & Ostinati', emoji: '🔁', color: '#e11d48',
    blurb: 'Answering rhythms and repeating patterns',
    skills: ['ostinato-facts', 'ostinato-next', 'answer-rhythm'],
    pages: [
      [
        { t: 'say', text: 'Music can be like a conversation: a <b>question</b> and an <b>answer</b>. 💬' },
        { t: 'staff', spec: { clef: 'none', time: '3/4', notes: 'b4/q [b4/8 b4/8] [b4/8 b4/8] | b4/h b4/q |', play: true }, caption: 'Question (2 bars)' },
        { t: 'staff', spec: { clef: 'none', time: '3/4', notes: 'b4/q [b4/8 b4/8] b4/q | b4/hd |]', play: true }, caption: 'A great answer (2 bars)' },
        { t: 'list', items: ['Keep the <b>same number of beats</b> in each bar.', '<b>Borrow</b> an idea from the question, but don\'t copy it all.', 'End on a <b>long note</b> so it sounds finished.'] },
        { t: 'tip', html: 'Tap or clap both rhythms out loud to feel if your answer works.' },
        { t: 'check', skill: 'answer-rhythm' }
      ],
      [
        { t: 'say', text: 'An <b>ostinato</b> is a pattern that repeats again and again and again… 🔁' },
        { t: 'staff', spec: { clef: 'bass', time: '2/4', notes: 'c3/q [g2/8 g2/8] | c3/q [g2/8 g2/8] | c3/q [g2/8 g2/8] | c3/q [g2/8 g2/8] |', play: true } },
        { t: 'p', html: 'Ostinati (that\'s the plural!) are often used to <b>accompany</b> a tune. You hear them in lots of pop and rap music. They can be short or long and can include chords too.' },
        { t: 'check', skill: 'ostinato-next' }
      ]
    ]
  });

  // 20 ---------------------------------------------------------------
  L.push({
    id: 'words-symbols', title: 'Musical Words & Signs', emoji: '📢', color: '#ea580c',
    blurb: 'How loud, how fast, how smooth',
    skills: ['dynamic-meaning', 'dynamic-order', 'term-meaning', 'symbol-id'],
    pages: [
      [
        { t: 'say', text: 'Music tells you not only <i>what</i> to play but <b>how</b> to play it. Most of these words are Italian! 🇮🇹' },
        { t: 'p', html: '<b>Dynamics</b> tell you how loud or soft to play. They usually go <b>below</b> the music.' },
        { t: 'table', rows: [
          ['<i class="dyn">pp</i>', '<i>pianissimo</i>: very soft 🐭'], ['<i class="dyn">p</i>', '<i>piano</i>: soft 🐱'],
          ['<i class="dyn">mp</i>', '<i>mezzo piano</i>: medium soft'], ['<i class="dyn">mf</i>', '<i>mezzo forte</i>: medium loud'],
          ['<i class="dyn">f</i>', '<i>forte</i>: loud 🐶'], ['<i class="dyn">ff</i>', '<i>fortissimo</i>: very loud 🦁'],
          ['<i>cresc.</i> or <b>&lt;</b>', '<i>crescendo</i>: getting gradually louder'], ['<i>dim.</i> or <b>&gt;</b>', '<i>diminuendo</i>: getting gradually softer']
        ] },
        { t: 'fact', html: '<i>Mezzo</i> means "half" or "medium". The piano\'s real name is <i>pianoforte</i>: it can play soft AND loud!' },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4/q_p d4/q e4/q f4/q g4/w_f', hairpins: [[1, 3, 'cresc']], play: true }, caption: 'Start soft, get louder, finish loud' },
        { t: 'check', skill: 'dynamic-meaning' }
      ],
      [
        { t: 'say', text: '<b>Articulation</b> marks tell you how to play each note: smooth, bouncy or punchy!' },
        { t: 'table', rows: [
          [{ staff: { clef: 'treble', notes: 'g4/q> a4/q b4/q>', width: 150, small: true } }, '<b>&gt; accent</b>: play that note with extra push'],
          [{ staff: { clef: 'treble', notes: "g4/q' a4/q' b4/q'", width: 150, small: true } }, '<b>staccato</b> (dots): short, detached, bouncy 🦘'],
          [{ staff: { clef: 'treble', notes: 'g4/q( a4/q b4/q)', width: 150, small: true } }, '<b>slur</b> (curved line): play smoothly'],
          ['<b><i>legato</i></b>', 'play smoothly 🌊']
        ] },
        { t: 'tip', html: 'Articulation marks go close to the note-heads.' },
        { t: 'check', skill: 'symbol-id' }
      ],
      [
        { t: 'say', text: '<b>Tempo</b> words tell you the speed. They go above the music at the start. 🏃' },
        { t: 'table', rows: [
          ['<b>Andante</b>', 'at a walking pace 🚶'], ['<b>Moderato</b>', 'at a moderate (medium) speed'],
          ['<b>Allegro</b>', 'fast and lively 🏃'], ['<b><i>ritenuto</i> (rit.)</b>', 'getting gradually slower 🐢']
        ] },
        { t: 'staff', spec: { clef: 'treble', notes: 'c4/q e4/q g4/h', repeat: true, width: 220 }, caption: 'Repeat marks: play the music again' },
        { t: 'check', skill: 'term-meaning' }
      ]
    ]
  });

  // 21 ---------------------------------------------------------------
  L.push({
    id: 'analysis', title: 'Music Detective', emoji: '🕵️', color: '#475569',
    blurb: 'Put it all together and analyse a piece',
    skills: ['analysis', 'analysis', 'interval-name', 'keysig-id'],
    pages: [
      [
        { t: 'say', text: 'You know SO much now! Time to be a <b>Music Detective</b> 🕵️ and look closely at a whole piece.' },
        { t: 'p', html: '<b>Analysis</b> means looking carefully at music to see how it is made. In your exam you will get a short piece and lots of questions about it.' },
        { t: 'staff', spec: { clef: 'treble', key: 'C', time: '3/4', tempo: 'Allegro', notes: "c4/q_p e4/q^* g4/q^* | e5/h> d5/q | [c5/8( b4/8] a4/q g4/q) | f4/q' e4/q' d4/q' | c4/q e4/q g4/q | c5/hd |]", play: true, spacing: 30 } },
        { t: 'list', items: [
          '🔑 <b>Key</b>: check the key signature and the last note.',
          '🥁 <b>Time</b>: the top number tells you beats per bar.',
          '🏃 <b>Tempo</b>: the word at the top (Allegro = fast).',
          '📢 <b>Dynamics</b>: the letters under the notes (<i class="dyn">p</i> = soft).',
          '📏 <b>Intervals</b>: count between the notes marked *.',
          '🪜 <b>Scales &amp; arpeggios</b>: look for notes stepping or skipping 1-3-5-8.',
          '🎨 <b>Signs</b>: slurs, staccato dots, accents, repeat marks.'
        ] },
        { t: 'tip', html: 'Bar 1 is not usually numbered, but bars are counted from it. Small numbers at the start of each line tell you the bar number.' },
        { t: 'check', skill: 'analysis' }
      ]
    ]
  });

  global.LESSONS = L;
})(window);
