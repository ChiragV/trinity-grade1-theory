# 🦉 Music Theory Quest: Grade 1

Kid-friendly lessons and quizzes for the Trinity College London Grade 1 Theory of Music exam.

**Try it live: [chiragv.github.io/trinity-grade1-theory](https://chiragv.github.io/trinity-grade1-theory/)**

- 21 lessons, from the stave and clefs to intervals, key signatures and musical terms
- Notation drawn live with VexFlow, with listen buttons and a playable piano keyboard
- Fresh quiz questions every time, plus spaced-repetition practice, stars, badges and a mock exam
- Progress saves in your browser (localStorage). No accounts, no server, no tracking

## Run it

Double-click `index.html`. It works offline, with no build step.

## Files

```
index.html            the page (incl. Open Graph / Twitter share-preview tags)
og-image.png          share-preview image shown by WhatsApp, X, etc. (source: og-image.svg)
apple-touch-icon.png  home-screen icon
css/style.css         the styles
js/music.js           music theory helpers + piano sound (Web Audio)
js/notation.js        draws staves, notes and the keyboard
js/questions.js       the question generators (one per skill)
js/lessons.js         the lesson text and examples
js/app.js             map, lessons, quizzes, practice, exam, badges, saving
js/vendor/vexflow.js  VexFlow 4.2.5 (MIT licence, see VEXFLOW-LICENSE)
```

To add a lesson, edit `js/lessons.js`. To add a question type, add a generator in `js/questions.js` and list its id in a lesson's `skills`.

_An independent practice tool, not made or endorsed by Trinity College London._
