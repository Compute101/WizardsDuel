// Checks the dialogue files (dialogue/*.md) against the scripts that read them:
//   node tools/dialogue_check.js
// - every id a script asks for is in its file, a list where the script wants a list;
// - every {word} the script fills in is still in the text (and says so if a new one isn't filled in);
// - no two entries share an id, and no entry is left that nothing asks for;
// - index.html loads every file.
// Exits 1 on a problem; warnings don't.
const fs = require('fs'),
  path = require('path');
const ROOT = path.join(__dirname, '..');
const Dialogue = require('../js/dialogue.js');
const LATER = new Set(['name', 'me', 'partner', 'who']); // {words} some scripts fill in afterwards themselves
const problems = [],
  warnings = [],
  books = {};
for (const f of fs.readdirSync(path.join(ROOT, 'dialogue'))) {
  if (!f.endsWith('.md') || f === 'README.md') continue;
  const name = f.slice(0, -3);
  books[name] = Dialogue.parse(fs.readFileSync(path.join(ROOT, 'dialogue', f), 'utf8'), m =>
    problems.push('dialogue/' + f + ': ' + m)
  );
}
// the names in a dlg() call's { a: …, b }: its keys at the top level only
function keysOf(src, i) {
  const keys = [];
  let depth = 0,
    want = false,
    quote = null;
  for (; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') quote = c;
    else if ('{(['.includes(c)) {
      depth++;
      if (depth === 1) want = true;
    } else if ('})]'.includes(c)) {
      if (--depth === 0) return keys;
    } else if (c === ',' && depth === 1) want = true;
    else if (want && depth === 1 && /[A-Za-z_$]/.test(c)) {
      const m = /^[\w$]+/.exec(src.slice(i));
      keys.push(m[0]);
      i += m[0].length - 1;
      want = false;
    }
  }
  return keys;
}
const used = {};
let asked = 0;
// js/explore/'s files share their top-level names: `dlg` is defined once for all of them, in core/basics.js
const SHARED = 'explore/',
  sharedBook = /const dlg = .*/.exec(
    fs.readFileSync(path.join(ROOT, 'js/explore/core/basics.js'), 'utf8')
  )[0];
for (const f of fs.readdirSync(path.join(ROOT, 'js'), { recursive: true }).sort()) {
  if (!f.endsWith('.js') || f === 'dialogue.js') continue;
  const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  const h = /const dlg = Dialogue\.book\('([\w-]+)'\)/.exec(f.startsWith(SHARED) ? sharedBook : src);
  if (!h) continue;
  const book = books[h[1]];
  if (!book) {
    problems.push('js/' + f + ' reads dialogue/' + h[1] + '.md, which is not there');
    continue;
  }
  used[h[1]] = used[h[1]] || new Set();
  // a whole section at once: dlg.under('hanno') uses everything in it (its {words} are the script's own business)
  for (const m of src.matchAll(/\bdlg\.under\(\s*'([^']+)'/g)) {
    const ids = Object.keys(book).filter(id => id.startsWith(m[1] + '.'));
    asked++;
    if (!ids.length) problems.push('js/' + f + ' no section "' + m[1] + '" in dialogue/' + h[1] + '.md');
    ids.forEach(id => used[h[1]].add(id));
  }
  const re = /\bdlg(\.list)?\(\s*'([^']+)'\s*(,?)/g;
  let m;
  while ((m = re.exec(src))) {
    asked++;
    const at = 'js/' + f + ':' + src.slice(0, m.index).split('\n').length + ' ',
      id = m[2],
      v = book[id];
    used[h[1]].add(id);
    if (v == null) {
      problems.push(at + 'no "' + id + '" in dialogue/' + h[1] + '.md');
      continue;
    }
    if (!v.length) problems.push(at + '"' + id + '" is empty in dialogue/' + h[1] + '.md');
    if (m[1]) continue; // one line will do for a list
    if (Array.isArray(v)) {
      problems.push(at + '"' + id + '" is a list in dialogue/' + h[1] + '.md, but the script wants one line');
      continue;
    }
    const has = new Set((v.match(/\{\w+\}/g) || []).map(x => x.slice(1, -1))),
      gives = m[3] ? keysOf(src, re.lastIndex) : [];
    for (const k of gives) if (!has.has(k)) warnings.push(at + '"' + id + '" no longer says {' + k + '}');
    for (const k of has)
      if (!gives.includes(k) && !LATER.has(k))
        problems.push(at + '"' + id + '" says {' + k + '}, which the script does not fill in');
  }
}
for (const b in books)
  for (const id in books[b])
    if (!used[b] || !used[b].has(id)) warnings.push('dialogue/' + b + '.md: nothing asks for "' + id + '"');
const index = /Dialogue\.load\(\[([^\]]*)\]/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
const loaded = new Set((((index && index[1]) || '').match(/'([\w-]+)'/g) || []).map(x => x.slice(1, -1)));
for (const b in books) if (!loaded.has(b)) problems.push('index.html does not load dialogue/' + b + '.md');
for (const b of loaded)
  if (!books[b]) problems.push('index.html loads dialogue/' + b + '.md, which is not there');
warnings.forEach(w => console.log('warning: ' + w));
problems.forEach(p => console.log('PROBLEM: ' + p));
const n = Object.values(books).reduce((a, b) => a + Object.keys(b).length, 0);
console.log(
  Object.keys(books).length +
    ' files, ' +
    n +
    ' entries, ' +
    asked +
    ' uses: ' +
    (problems.length ? problems.length + ' problems' : 'all well')
);
process.exit(problems.length ? 1 : 0);
