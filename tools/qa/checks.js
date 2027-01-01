#!/usr/bin/env node
// Fast checks with no browser and nothing to install (Node, git and python3), run on every pull request by
// .github/workflows/checks.yml:
//
//   node tools/qa/checks.js          # everything but the version numbers
//   node tools/qa/checks.js <base>   # and that every script or stylesheet changed since <base> (a commit, say
//                                    # origin/main) has a higher ?v= in index.html
//
// It checks: no merge conflict markers; every JS, JSON and Python file parses; every file index.html names is
// there; the dialogue files match the scripts; every character's and fighter's art is there; the maps match
// their generators; and every piece on a map is in a tileset the game loads. Exits 1 if anything fails, listing
// it all.
'use strict';
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  vm = require('vm');
const { execFileSync, spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const base = process.argv[2];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f));
const git = (...a) =>
  execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'pipe'] });
// tracked files and new ones not yet added, less any deleted or left out of a sparse checkout
const files = [
  ...new Set(git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean))
].filter(exists);
const ext = (...e) => files.filter(f => e.includes(path.extname(f)));

let failed = 0;
function check(name, fn) {
  let bad;
  try {
    bad = fn();
  } catch (e) {
    bad = ['the check itself broke: ' + (e.stack || e)];
  }
  if (bad.length) failed++;
  console.log((bad.length ? '✗ ' : '✓ ') + name);
  bad.forEach(b => console.log('    ' + b));
}

check('no merge conflict markers', () =>
  ext('.js', '.json', '.css', '.html', '.py', '.md', '.yml', '.toml').flatMap(f =>
    read(f)
      .split('\n')
      .flatMap((l, i) => (/^(<{7}|>{7}|\|{7})( |$)/.test(l) ? [`${f}:${i + 1}`] : []))
  )
);

check('JavaScript parses', () =>
  ext('.js').flatMap(f => {
    try {
      // wrapped as Node wraps a module, so a top-level return is allowed as it is there
      new vm.Script('(function(){' + read(f).replace(/^#!.*/, '') + '\n})', { filename: f });
      return [];
    } catch (e) {
      return [`${String(e.stack).split('\n')[0]}: ${e.message}`];
    }
  })
);

check('JSON parses', () =>
  ext('.json').flatMap(f => {
    try {
      JSON.parse(read(f));
      return [];
    } catch (e) {
      return [`${f}: ${e.message}`];
    }
  })
);

check('Python parses', () => {
  const src =
    'import ast, sys\n' +
    'for f in sys.stdin.read().split("\\n"):\n' +
    '    try:\n' +
    '        ast.parse(open(f, encoding="utf8").read(), f)\n' +
    '    except SyntaxError as e:\n' +
    '        print(f"{f}:{e.lineno}: {e.msg}")\n';
  const out = execFileSync('python3', ['-W', 'ignore', '-c', src], {
    cwd: ROOT,
    encoding: 'utf8',
    input: ext('.py').join('\n')
  });
  return out.split('\n').filter(Boolean);
});

// {file: version} for every local script and stylesheet index.html loads, by a tag or in its Dialogue.then list
const TAG = /["']([\w./-]+\.(?:js|css))(?:\?v=([\d.]+))?["']/g;
const versions = html =>
  Object.fromEntries([...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(TAG)].map(m => [m[1], m[2]]));
const now = versions(read('index.html'));

check('every file index.html loads is there, with a ?v= number', () =>
  Object.entries(now).flatMap(([f, v]) =>
    !exists(f) ? [`${f} is missing`] : v ? [] : [`${f} has no ?v= number`]
  )
);

check(
  'the duel and Explore (js/duel, js/explore): every file is loaded, and no name is defined in two places',
  () => {
    // their files share their top-level names, with each other and with every other plain script, so a second
    // `function x` would quietly replace the first
    const bad = [],
      owner = {};
    for (const f of files.filter(f => now[f] || /^js\/(duel|explore)\//.test(f))) {
      if (!f.endsWith('.js')) continue;
      if (!now[f]) bad.push(`${f} isn't in index.html`);
      for (const m of read(f).matchAll(/^(?:async )?(?:function\*?|const|let|class) (\w+)/gm)) {
        if (owner[m[1]]) bad.push(`${m[1]} is defined in ${owner[m[1]]} and ${f}`);
        owner[m[1]] = f;
      }
    }
    return bad;
  }
);

if (base)
  check(`changed files have a higher ?v= than in ${base}`, () => {
    const was = versions(git('show', base + ':index.html'));
    const changed = git('diff', '--name-only', '--no-renames', '-z', base).split('\0');
    // 1.79 → 1.80, 9 → 10: part by part, as numbers
    const higher = (a, b) => {
      const [x, y] = [a, b].map(s => s.split('.').map(Number));
      for (let i = 0; i < Math.max(x.length, y.length); i++)
        if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
      return false;
    };
    return changed
      .filter(f => now[f] && was[f] && !higher(now[f], was[f]))
      .map(f => `${f} changed: raise its ?v= in index.html above ${was[f]} (it's ${now[f]})`);
  });

check('dialogue files match the scripts (tools/dialogue_check.js)', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/dialogue_check.js')], { encoding: 'utf8' });
  return r.status === 0 ? [] : (r.stdout + r.stderr).split('\n').filter(Boolean);
});

check("every character's and fighter's art is there", () => {
  const bad = [];
  const need = (who, f) => f && !exists(f) && bad.push(`${who}: ${f} is missing`);
  for (const file of ['characters.json', 'fighters.json'])
    for (const [key, c] of Object.entries(JSON.parse(read(file)))) {
      if (!c || typeof c !== 'object' || c.needsArt) continue;
      need(key, c.sprite);
      need(key, c.face);
      if (file === 'characters.json') need(key, `portraits/small/${key}.jpg`);
      if (c.arena) need(key, `backgrounds/${c.arena}.jpg`);
    }
  return bad;
});

check('maps match their generators', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wd-maps-'));
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'tools/build_maps.js')], {
      env: Object.assign({}, process.env, { MAPS_OUT: tmp }),
      stdio: ['ignore', 'ignore', 'pipe']
    });
    return fs.readdirSync(tmp).flatMap(f => {
      const built = fs.readFileSync(path.join(tmp, f), 'utf8');
      return exists('maps/' + f) && read('maps/' + f) === built
        ? []
        : [`maps/${f} is out of date: run node tools/build_maps.js ${f.replace('.json', '')}`];
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

check('every map piece is in a tileset the game loads', () => {
  const list = read('js/explore/core/assets.js').match(/const ATLAS_NAMES = \[([\s\S]*?)\]/);
  if (!list) return ['ATLAS_NAMES not found in js/explore/core/assets.js: update this check'];
  const names = [...list[1].matchAll(/'(\w+)'/g)].map(m => m[1]);
  const bad = names.filter((n, i) => names.indexOf(n) !== i).map(n => `${n} is in ATLAS_NAMES twice`);
  const owner = {};
  const sheet = n => {
    for (const x of ['.png', '.json'])
      if (!exists(`sprites/ruins/${n}${x}`)) bad.push(`sprites/ruins/${n}${x} is missing`);
    return exists(`sprites/ruins/${n}.json`)
      ? Object.keys(JSON.parse(read(`sprites/ruins/${n}.json`))).filter(k => k[0] !== '_')
      : [];
  };
  for (const n of names)
    for (const k of sheet(n)) {
      if (owner[k]) bad.push(`piece ${k} is in both ${owner[k]} and ${n}`);
      owner[k] = n;
    }
  const palettes = {};
  for (const f of files.filter(f => /^maps\/[^/]+\.json$/.test(f))) {
    const m = JSON.parse(read(f));
    if (!m.objects) continue; // the world map
    const pal = m.palette
      ? (palettes[m.palette] = palettes[m.palette] || new Set(sheet('sector_' + m.palette)))
      : null;
    const lost = new Set(m.objects.map(o => o[0]).filter(k => !owner[k] && !(pal && pal.has(k))));
    lost.forEach(k => bad.push(`${f}: no piece called ${k}`));
  }
  return bad;
});

console.log(failed ? `\n${failed} check${failed > 1 ? 's' : ''} failed` : '\nAll good');
process.exit(failed ? 1 : 0);
