// ═══════════════════════════════════════════════════════════════════════
// DIALOGUE: what people say, kept out of the code. Every word the story scripts speak is in a readable
// Markdown file in dialogue/ (dialogue/README.md says how they're laid out); a script asks for a line by its
// id, `section.sub-section.entry`:
//   const dlg = Dialogue.book('clemency');                         // dialogue/clemency.md
//   dlg('hesterTalk.hester-ashby-looks-up-from', { partner, him }) // a line, its {partner} and {him} filled in
//   dlg.list('LINES.sylvara.any')                                  // a list of lines (one is picked)
//   dlg.under('hanno')                                             // a whole section: { 'bridge.text': …, … }
// A {word} nobody fills in is left as it is: some lines ({name}) are filled in later by the script itself.
// The books load before the scripts that read them: index.html calls Dialogue.load([books]) early, then
// Dialogue.then([scripts]) to run those scripts, in order, once every book is in.
// `node tools/dialogue_check.js` checks that every id a script asks for is there, and its {words} too.
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const books = {}; // name → { id: text | [lines] }

  // ── reading a file ──
  const HEADING = /^(#{2,6}) ([\w-]+)(?: — .*)?$/;
  const INLINE = /^- (?:▸|✦|↳ \{\w+\}) `([\w-]+)` (.*)$/; // a choice, a notice, or words that fill a {slot}
  const BLOCK = /^(?:\*\*.*\*\* )?`([\w-]+)`$/; // **Speaker** `id`, then the words on the lines below
  function parse(md, onProblem) {
    const out = Object.create(null),
      path = [];
    let open = null;
    const put = (id, v) => {
      const full = path.concat(id).join('.');
      if (full in out && onProblem) onProblem('two entries called ' + full);
      out[full] = v;
    };
    const close = () => {
      if (!open) return;
      const lines = open.lines,
        full = lines.filter(l => l.trim());
      if (full.length && full.every(l => l.startsWith('- ')))
        put(
          open.id,
          full.map(l => l.slice(2).trim())
        );
      else put(open.id, lines.join('\n').trim());
      open = null;
    };
    for (const line of String(md).split(/\r?\n/)) {
      let m;
      if ((m = HEADING.exec(line))) {
        close();
        path.length = m[1].length - 2;
        path.push(m[2]);
      } else if ((m = INLINE.exec(line))) {
        close();
        put(m[1], m[2].trim());
      } else if ((m = BLOCK.exec(line))) {
        close();
        open = { id: m[1], lines: [] };
      } else if (open) open.lines.push(line);
      // anything else (a title, a note under a heading) is for the reader
    }
    close();
    return out;
  }

  // ── asking for a line ──
  function missing(name, id) {
    console.error('Dialogue: no "' + id + '" in dialogue/' + name + '.md');
    return '[' + name + ': ' + id + ']';
  }
  const fill = (text, vars) =>
    vars
      ? text.replace(/\{(\w+)\}/g, (all, k) =>
          Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : all
        )
      : text;
  function book(name) {
    const get = id => (books[name] || {})[id];
    const dlg = (id, vars) => {
      const v = get(id);
      return v == null ? missing(name, id) : fill(Array.isArray(v) ? v[0] : v, vars);
    };
    dlg.list = id => {
      const v = get(id);
      return v == null ? [missing(name, id)] : Array.isArray(v) ? v.slice() : [v];
    };
    // everything in one section, by its id within it (js/explore_travellers.js, whose people are all laid out alike)
    dlg.under = section => {
      const all = books[name] || {},
        out = {};
      for (const id in all) if (id.startsWith(section + '.')) out[id.slice(section.length + 1)] = all[id];
      if (!Object.keys(out).length) missing(name, section);
      return out;
    };
    return dlg;
  }

  // ── loading ──
  const TRIES = [0, 1000, 3000]; // ms to wait before each go
  const fetchBook = async name => {
    let err;
    for (const wait of TRIES) {
      if (wait) await new Promise(r => setTimeout(r, wait));
      try {
        const r = await fetch('dialogue/' + name + '.md', { cache: 'no-cache' }); // always the latest words
        if (!r.ok) throw new Error('HTTP ' + r.status);
        books[name] = parse(await r.text(), m => console.warn('Dialogue: dialogue/' + name + '.md has ' + m));
        return;
      } catch (e) {
        err = e;
      }
    }
    throw new Error('dialogue/' + name + '.md: ' + ((err && err.message) || err));
  };
  let ready = null;
  function load(names) {
    ready = Promise.all(names.map(fetchBook));
    ready.catch(() => {}); // then() reports it
    return ready;
  }
  // run these scripts, in order, once every book is in (they're fetched meanwhile)
  function then(scripts) {
    for (const src of scripts) {
      const l = document.createElement('link');
      l.rel = 'preload';
      l.as = 'script';
      l.href = src;
      document.head.appendChild(l);
    }
    ready.then(
      () => {
        for (const src of scripts) {
          const s = document.createElement('script');
          s.src = src;
          s.async = false; // in this order
          document.body.appendChild(s);
        }
      },
      err => {
        console.error(err);
        const b = document.createElement('button');
        b.className = 'btn dialogue-failed';
        b.textContent = "Couldn't load the story. Tap to try again.";
        b.addEventListener('click', () => location.reload());
        document.body.appendChild(b);
      }
    );
  }

  const Dialogue = { book, load, then, parse };
  root.Dialogue = Dialogue;
  if (typeof module === 'object' && module.exports) module.exports = Dialogue;
})(typeof window !== 'undefined' ? window : globalThis);
