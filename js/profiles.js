// ── PLAYER PROFILES ────────────────────────────────────────
// Named player profiles saved on this device (localStorage 'wd-profiles'): win rates, who you've
// beaten, favourite wizards, rank/XP progression and recent matches. js/duel reports results through
// Profiles.record*() and maps seats to profiles with Profiles.seats; training and the balance sim never record.
// Each profile can carry a date of birth (month and year, `born: {y, m}`) for age-restricted content:
// Profiles.ageOk(minAge, who) is false when the age isn't known, so guests and older profiles are kept out.
// A parent PIN (db.pin, salted hash) locks every date of birth, making profiles and deleting them,
// and playing as a 15+ profile (PIN_AGE), so a child can't borrow an older player's age.
// Content ratings: RATINGS.all (everyone, guests too), RATINGS.age8 (8+), RATINGS.age15 (15+);
// gate content with Profiles.canSee(rating[, who]) or, for a shared screen, everyoneCanSee(rating).
// Uses js/duel globals (CHAR_DEFS, SURVIVAL_WAVES) only at call time, so it can load before js/duel.
const Profiles = (() => {
  const KEY = 'wd-profiles',
    HISTORY = 25,
    NAME_MAX = 16;
  // XP for a result, and the ranks it climbs through
  const XP = {
    win: 100,
    draw: 40,
    loss: 25,
    newFoe: 50,
    arcadeStage: 15,
    arcadeClear: 300,
    encounterWin: 60,
    survivalWave: 20
  };
  const RANKS = [
    { xp: 0, name: 'Novice', ico: '🕯' },
    { xp: 300, name: 'Apprentice', ico: '📜' },
    { xp: 800, name: 'Initiate', ico: '🔮' },
    { xp: 1600, name: 'Adept', ico: '✨' },
    { xp: 3000, name: 'Magus', ico: '🌙' },
    { xp: 5000, name: 'Sorcerer', ico: '🔥' },
    { xp: 8000, name: 'Archmage', ico: '⚡' },
    { xp: 12000, name: 'Grand Archmage', ico: '👑' }
  ];
  const MODE_NAMES = {
    arcade: 'Arcade',
    versus: '2 Player',
    multi: '3–4 Wizards',
    encounter: 'Survival',
    duel: 'Duel'
  };

  let db = { v: 1, active: null, list: {} };
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && d.list) db = d;
  } catch (e) {}
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {}
  }

  const rec = () => ({ g: 0, w: 0, l: 0, d: 0 });
  function blank(name, born) {
    return {
      id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      born: born || null,
      created: Date.now(),
      lastPlayed: null,
      xp: 0,
      games: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      rounds: 0,
      streak: 0,
      bestStreak: 0,
      modes: {},
      played: {},
      vsChar: {},
      vsPlayer: {},
      bands: {},
      arcade: { runs: 0, clears: 0, best: 0, clearedWith: {} },
      history: []
    };
  }
  const esc = s =>
    String(s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const cleanName = s =>
    String(s || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, NAME_MAX);
  const byName = n => Object.values(db.list).find(p => p.name.toLowerCase() === n.toLowerCase());

  function rankOf(xp) {
    let i = 0;
    while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
    const r = RANKS[i],
      next = RANKS[i + 1];
    return { i, name: r.name, ico: r.ico, next, pct: next ? (xp - r.xp) / (next.xp - r.xp) : 1 };
  }
  const pct = r => (r.g ? Math.round((100 * r.w) / r.g) : 0);
  const charName = k => (typeof CHAR_DEFS !== 'undefined' && CHAR_DEFS[k] && CHAR_DEFS[k].name) || k;
  const charCol = k => (typeof CHAR_DEFS !== 'undefined' && CHAR_DEFS[k] && CHAR_DEFS[k].col) || '#f0cc6a';
  const isChar = k => typeof CHAR_DEFS !== 'undefined' && !!CHAR_DEFS[k];

  // ── Age ──
  // A date of birth is a month and year ({y, m}, m 1–12); no day, so it asks for as little as it can.
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const AGE_MAX = 110;
  function cleanBorn(y, m) {
    y = parseInt(y, 10);
    m = parseInt(m, 10);
    const now = new Date();
    if (!y || !m) return { error: 'Enter your month and year of birth.' };
    if (m < 1 || m > 12 || y < now.getFullYear() - AGE_MAX)
      return { error: 'That date of birth looks wrong.' };
    if (y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth() + 1))
      return { error: "That date of birth hasn't happened yet." };
    return { born: { y, m } };
  }
  // Age in whole years (a birthday month counts from its first day); null when unknown
  function ageOfProfile(p, now) {
    if (!p || !p.born) return null;
    now = now || new Date();
    let a = now.getFullYear() - p.born.y;
    if (now.getMonth() + 1 < p.born.m) a--;
    return Math.max(0, a);
  }
  // who: a profile id, a seat ('p1', 'p2', …) or nothing for the active profile
  const profileFor = who =>
    who == null ? active() : db.list[who] || (seats[who] !== undefined ? db.list[seats[who]] : null) || null;
  const ageOf = who => ageOfProfile(profileFor(who));
  // May this player see content rated minAge+? Unknown age (guest, no date of birth) → no.
  function ageOk(minAge, who) {
    const a = ageOf(who);
    return a != null && a >= minAge;
  }
  // The content ratings: under 8 sees only 'all', 8–14 adds age8, 15 and over sees everything
  const RATINGS = { all: 0, age8: 8, age15: 15 };
  const RATING_NAMES = { 0: 'All ages', 8: '8+', 15: '15+' };
  // The highest rating this player may see (0 / 8 / 15); unknown age → 0
  function tierOf(who) {
    const a = ageOf(who);
    if (a == null) return 0;
    return a >= RATINGS.age15 ? RATINGS.age15 : a >= RATINGS.age8 ? RATINGS.age8 : RATINGS.all;
  }
  // May this player see content with this rating? 'all' content is open to everyone, guests included.
  const canSee = (rating, who) => (rating || 0) <= tierOf(who);
  // For content everyone at the screen sees: the youngest seated profile decides (or the active
  // profile when no seats are set); with no known age, only 'all' content.
  function everyoneCanSee(rating) {
    const y = Object.keys(seats).length ? youngest() : ageOf();
    const t = y == null ? 0 : y >= RATINGS.age15 ? RATINGS.age15 : y >= RATINGS.age8 ? RATINGS.age8 : 0;
    return (rating || 0) <= t;
  }
  // The youngest age among the profiles seated in this match (null if none is known), so content
  // shown to everyone at the screen can follow the youngest player.
  function youngest() {
    const ages = Object.values(seats)
      .map(id => ageOfProfile(db.list[id]))
      .filter(a => a != null);
    return ages.length ? Math.min(...ages) : null;
  }
  // ── Parent PIN ──
  // 4–8 digits, kept as a salted hash so it isn't readable at a glance in storage. It stops a child
  // changing their age in the game; it can't stop someone clearing the browser's site data.
  const PIN_RE = /^\d{4,8}$/;
  function hashPin(pin, salt) {
    let h1 = 0x811c9dc5,
      h2 = 0x01000193;
    const str = salt + ':' + pin;
    for (let r = 0; r < 500; r++)
      for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
        h2 = Math.imul(h2 ^ (c + r), 2246822519) >>> 0;
      }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }
  const hasPin = () => !!db.pin;
  // With a PIN set, playing as a profile that sees everything (15+, here or in another seat) needs it
  const PIN_AGE = 15;
  const needsPin = id => !!db.pin && (ageOfProfile(db.list[id]) || 0) >= PIN_AGE;
  const checkPin = pin => !db.pin || hashPin(String(pin || ''), db.pin.salt) === db.pin.h;
  function setPin(newPin, oldPin) {
    if (db.pin && !checkPin(oldPin)) return { error: 'Wrong parent PIN.' };
    newPin = String(newPin || '');
    if (!PIN_RE.test(newPin)) return { error: 'A PIN is 4 to 8 digits.' };
    const salt = Math.random().toString(36).slice(2, 10);
    db.pin = { salt, h: hashPin(newPin, salt) };
    save();
    return { ok: true };
  }
  function removePin(oldPin) {
    if (!db.pin) return { ok: true };
    if (!checkPin(oldPin)) return { error: 'Wrong parent PIN.' };
    delete db.pin;
    save();
    return { ok: true };
  }

  function setBorn(id, y, m, pin) {
    const p = db.list[id];
    if (!p) return { error: 'No such profile.' };
    const pe = pinError(pin);
    if (pe) return pe;
    const b = cleanBorn(y, m);
    if (b.error) return b;
    p.born = b.born;
    save();
    return { profile: p };
  }

  // ── Profile management ──
  // With a parent PIN set, only a parent can make a profile (and so set its age)
  const pinError = pin =>
    checkPin(pin) ? null : { error: pin ? 'Wrong parent PIN.' : 'Enter the parent PIN.' };
  function create(name, y, m, pin) {
    name = cleanName(name);
    if (!name) return { error: 'Enter a name.' };
    if (byName(name)) return { error: 'That name is taken.', taken: byName(name).id };
    const pe = pinError(pin);
    if (pe) return pe;
    const b = cleanBorn(y, m);
    if (b.error) return b;
    const p = blank(name, b.born);
    const age = ageOfProfile(p);
    p.diff = age != null && age < KID_DIFF_AGE ? 'easy' : 'normal'; // a starting point; the player can change it
    db.list[p.id] = p;
    save();
    return { profile: p };
  }
  // ── Casting difficulty (each player's own) ──
  // A profile keeps the minigames' difficulty ('easy' / 'normal' / 'hard'). New profiles start from their
  // age (Easy under KID_DIFF_AGE, else Normal). One made before this has none: under that age it's Easy,
  // else whatever the device's Options said (fallback), so nobody's setting changes under them.
  const KID_DIFF_AGE = 8;
  const DIFFS = ['easy', 'normal', 'hard'];
  function diffOfProfile(p, fallback) {
    if (!p) return null;
    if (DIFFS.includes(p.diff)) return p.diff;
    const a = ageOfProfile(p);
    return a != null && a < KID_DIFF_AGE ? 'easy' : fallback || 'normal';
  }
  // who: a seat ('p1', …) or nothing for the active profile. A seat set for this match decides (a guest
  // seat gives null: the device setting); with no seats set, the active profile plays.
  function diffOf(who, fallback) {
    let p;
    if (who == null) p = active();
    else if (Object.keys(seats).length) p = seats[who] != null ? db.list[seats[who]] : null;
    else p = who === 'p1' ? active() : null;
    return diffOfProfile(p, fallback);
  }
  // The device's own setting (Options, for guests); js/duel/core/options.js defines it after this file loads
  const deviceDiff = () => (typeof GAME_OPTIONS !== 'undefined' && GAME_OPTIONS.diff) || 'normal';
  function setDiff(id, d) {
    const p = db.list[id];
    if (!p || !DIFFS.includes(d)) return { error: 'No such difficulty.' };
    p.diff = d;
    save();
    return { profile: p };
  }
  function rename(id, name) {
    name = cleanName(name);
    const p = db.list[id];
    if (!p || !name) return { error: 'Enter a name.' };
    const o = byName(name);
    if (o && o.id !== id) return { error: 'That name is taken.' };
    p.name = name;
    save();
    return { profile: p };
  }
  function remove(id, pin) {
    const pe = pinError(pin);
    if (pe) return pe;
    delete db.list[id];
    Object.values(db.list).forEach(p => delete p.vsPlayer[id]);
    if (db.active === id) db.active = null;
    try {
      // their Explore games go with them (the old single save, and every slot)
      const pre = 'wd-explore-save:' + id,
        gone = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k === pre || (k && k.startsWith(pre + ':'))) gone.push(k);
      }
      gone.forEach(k => localStorage.removeItem(k));
    } catch (e) {}
    save();
  }
  function setActive(id, pin) {
    if (id && needsPin(id) && !checkPin(pin)) return pinError(pin);
    db.active = id && db.list[id] ? id : null;
    db.asked = true;
    save();
    refreshChip();
    return { ok: true };
  }
  const active = () => db.list[db.active] || null;
  const get = id => db.list[id] || null;
  const all = () =>
    Object.values(db.list).sort((a, b) => (b.lastPlayed || b.created) - (a.lastPlayed || a.created));

  // Seat → profile id for the match being played ({p1:id, p2:id|null, …}); null seats are guests or AI
  let seats = {};
  function setSeats(map) {
    seats = Object.assign({}, map);
  }
  function nameOf(who) {
    const p = db.list[seats[who]];
    return p ? p.name : null;
  }

  // ── Recording ──
  function bump(r, result) {
    r.g++;
    r[result === 'win' ? 'w' : result === 'loss' ? 'l' : 'd']++;
  }
  // One finished game for one profile. o: {mode, char, result:'win'|'loss'|'draw', rounds,
  //   foes:[{char, pid}] (who they fought; a foe beaten when result is 'win'), place, band, arcadeStage, arcadeClear}
  // Returns what changed, for the end-of-game summary.
  function recordGame(pid, o) {
    const p = db.list[pid];
    if (!p) return null;
    const before = rankOf(p.xp);
    let xp = XP[o.result] || 0;
    const newFoes = [];
    p.games++;
    p.rounds += o.rounds || 0;
    p.lastPlayed = Date.now();
    if (o.result === 'win') {
      p.wins++;
      p.streak = p.streak > 0 ? p.streak + 1 : 1;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
    } else if (o.result === 'loss') {
      p.losses++;
      p.streak = 0;
    } else p.draws++;
    bump((p.modes[o.mode] = p.modes[o.mode] || rec()), o.result);
    if (o.char) bump((p.played[o.char] = p.played[o.char] || rec()), o.result);
    (o.foes || []).forEach(f => {
      if (f.char && isChar(f.char)) {
        const v = (p.vsChar[f.char] = p.vsChar[f.char] || rec());
        if (o.result === 'win' && !v.w) {
          newFoes.push(f.char);
          xp += XP.newFoe;
        }
        bump(v, o.result);
      }
      if (f.pid && f.pid !== pid && db.list[f.pid]) {
        const h = (p.vsPlayer[f.pid] = p.vsPlayer[f.pid] || { w: 0, l: 0, d: 0 });
        h[o.result === 'win' ? 'w' : o.result === 'loss' ? 'l' : 'd']++;
      }
    });
    // Survival runs: waves cleared (XP for each) and the best run
    if (o.waves != null) {
      const sv = (p.survival = p.survival || { runs: 0, best: 0, bestWith: null, clears: 0 });
      sv.runs++;
      xp += XP.survivalWave * o.waves;
      if (o.waves > sv.best) {
        sv.best = o.waves;
        sv.bestWith = o.char;
      }
      if (o.result === 'win') sv.clears++;
    }
    if (o.band) {
      const b = (p.bands[o.band] = p.bands[o.band] || { g: 0, w: 0 });
      b.g++;
      if (o.result === 'win') {
        b.w++;
        xp += XP.encounterWin;
      }
    }
    if (o.arcadeStage && o.result === 'win') {
      p.arcade.best = Math.max(p.arcade.best, o.arcadeStage);
      xp += XP.arcadeStage * o.arcadeStage;
    }
    if (o.arcadeClear) {
      p.arcade.clears++;
      p.arcade.clearedWith[o.char] = (p.arcade.clearedWith[o.char] || 0) + 1;
      xp += XP.arcadeClear;
    }
    p.xp += xp;
    p.history.unshift({
      t: Date.now(),
      mode: o.mode,
      char: o.char,
      foes: (o.foes || []).map(f => f.char),
      band: o.band || null,
      waves: o.waves != null ? o.waves : null,
      result: o.result,
      place: o.place || null,
      rounds: o.rounds || 0,
      clear: !!o.arcadeClear
    });
    p.history.length = Math.min(p.history.length, HISTORY);
    save();
    const after = rankOf(p.xp);
    return {
      pid,
      name: p.name,
      xp,
      result: o.result,
      rankUp: after.i > before.i ? after : null,
      newFoes,
      streak: p.streak
    };
  }
  function arcadeRun(pid) {
    const p = db.list[pid];
    if (p) {
      p.arcade.runs++;
      save();
    }
  }

  // The line under the win/lose overlay: XP, rank-ups and first wins over a wizard
  function showSummary(results) {
    const el = document.getElementById('ovprof');
    if (!el) return;
    results = (results || []).filter(Boolean);
    el.innerHTML = results
      .map(r => {
        const bits = [`<b>${esc(r.name)}</b> +${r.xp} XP`];
        if (r.streak >= 3) bits.push(`🔥 ${r.streak} wins in a row`);
        if (r.newFoes.length)
          bits.push(
            'First win over ' +
              r.newFoes.map(k => `<span style="color:${charCol(k)}">${esc(charName(k))}</span>`).join(', ') +
              '!'
          );
        if (r.rankUp) bits.push(`<span class="pf-rankup">${r.rankUp.ico} Rank up: ${r.rankUp.name}!</span>`);
        return `<div class="ovp-line">${bits.join(' · ')}</div>`;
      })
      .join('');
    el.style.display = results.length ? '' : 'none';
  }

  // ── UI ──
  const $ = id => document.getElementById(id);
  let view = 'main',
    viewId = null,
    pickCb = null,
    pickCancel = null,
    pickExclude = [],
    unlockId = null,
    unlockFrom = 'main',
    bornId = null, // the profile whose birthday the 'born' view sets
    bornFrom = 'main',
    flash = ''; // a one-off line at the top of the profiles list

  function refreshChip() {
    const chip = $('btn-profile');
    if (!chip) return;
    const p = active();
    if (p) {
      const r = rankOf(p.xp);
      chip.innerHTML = `<span class="pfc-ico">${r.ico}</span><span class="pfc-txt"><b>${esc(p.name)}</b><small>${r.name}</small></span>`;
    } else
      chip.innerHTML =
        '<span class="pfc-ico">👤</span><span class="pfc-txt"><b>Guest</b><small>Tap to sign in</small></span>';
    try {
      document.dispatchEvent(new Event('wd-profile-changed'));
    } catch (e) {}
  }
  function open(v, id) {
    view = v || 'main';
    viewId = id || null;
    render();
    $('profile-overlay').classList.add('show');
  }
  function close() {
    $('profile-overlay').classList.remove('show');
    pickCb = null;
    if (!db.asked) {
      db.asked = true;
      save();
    }
    refreshChip();
  }

  const pinInput = (id, ph) =>
    `<input class="pf-pin" id="${id}" type="password" inputmode="numeric" pattern="\\d*" maxlength="8" autocomplete="off" placeholder="${ph}" aria-label="${ph}">`;
  // Asking for the PIN before playing as a 15+ profile
  function renderUnlock() {
    const p = db.list[unlockId];
    if (!p) return '';
    return (
      `<div class="mo-title">🔒 ${esc(p.name)}</div><div class="mo-sub">★ A 15+ profile ★</div>` +
      `<div class="pf-intro">Enter the parent PIN to play as ${esc(p.name)}.</div>` +
      `<form class="pf-new pf-pin-form" id="pf-unlock-form" autocomplete="off">${pinInput('pf-unlock-pin', 'Parent PIN')}` +
      `<button class="mo-opt on" type="submit">Unlock</button></form><div class="pf-err" id="pf-err"></div>` +
      `<button class="btn btn-training-back-btn" data-act="unlock-back">← Back</button>`
    );
  }
  function askUnlock(id) {
    unlockId = id;
    unlockFrom = view;
    view = 'unlock';
    render();
    const f = $('pf-unlock-pin');
    if (f) f.focus();
  }
  function renderPin() {
    return (
      `<div class="mo-title">Parent PIN</div><div class="mo-sub">★ Locks every profile's date of birth ★</div>` +
      `<div class="pf-intro">${
        db.pin
          ? 'A parent PIN is set. Ages can only be set or changed with it.'
          : "Set a PIN so only a parent can set or change a profile's date of birth, which decides what age-restricted content it can see."
      }</div>` +
      `<form class="pf-new pf-pin-form" id="pf-pin-form" autocomplete="off">` +
      (db.pin ? pinInput('pf-pin-old', 'Current PIN') : '') +
      pinInput('pf-pin-new', db.pin ? 'New PIN' : 'New PIN (4–8 digits)') +
      pinInput('pf-pin-new2', 'New PIN again') +
      `<button class="mo-opt on" type="submit">${db.pin ? 'Change PIN' : 'Set PIN'}</button></form>` +
      `<div class="pf-err" id="pf-err"></div>` +
      (db.pin ? `<button class="mo-opt pf-del" data-act="pin-remove">Remove PIN</button>` : '') +
      `<div class="pf-note">Forgot it? Clearing this site's data in the browser removes the PIN, but also every profile and save.</div>` +
      `<button class="btn btn-training-back-btn" data-act="back">← Back</button>`
    );
  }
  // Month and year pickers for a date of birth
  function bornPickers(pre, born) {
    const y0 = new Date().getFullYear();
    const mo = MONTHS.map(
      (n, i) => `<option value="${i + 1}"${born && born.m === i + 1 ? ' selected' : ''}>${n}</option>`
    ).join('');
    let ys = '';
    for (let y = y0; y >= y0 - AGE_MAX; y--)
      ys += `<option value="${y}"${born && born.y === y ? ' selected' : ''}>${y}</option>`;
    return (
      `<span class="pf-born"><span>Born</span>` +
      `<select id="${pre}-m" aria-label="Month of birth"><option value="">Month</option>${mo}</select>` +
      `<select id="${pre}-y" aria-label="Year of birth"><option value="">Year</option>${ys}</select></span>`
    );
  }
  function newForm(btnLabel) {
    return `<form class="pf-new" id="pf-new-form" autocomplete="off">
      <input id="pf-new-name" maxlength="${NAME_MAX}" placeholder="Enter your name" aria-label="Your name">
      <button class="mo-opt on" type="submit">${btnLabel || 'Create'}</button>${bornPickers('pf-new')}${db.pin ? pinInput('pf-new-pin', 'Parent PIN') : ''}</form>${db.pin ? '<div class="pf-note">🔒 Only a parent can add a profile: it needs the parent PIN.</div>' : ''}<div class="pf-err" id="pf-err"></div>`;
  }
  function profileRow(p, attrs, extra) {
    const r = rankOf(p.xp);
    return (
      `<button class="pf-row" ${attrs}><span class="pf-row-ico">${r.ico}</span>` +
      `<span class="pf-row-txt"><b>${esc(p.name)}</b><small>${r.name} · ${p.games} games · ${pct({ g: p.games, w: p.wins })}% won</small></span>${extra || ''}</button>`
    );
  }
  function render() {
    const box = $('pf-body');
    if (!box) return;
    if (view === 'pick') {
      box.innerHTML = renderPick();
      return;
    }
    if (view === 'unlock') {
      box.innerHTML = renderUnlock();
      return;
    }
    if (view === 'born') {
      box.innerHTML = renderBorn();
      return;
    }
    if (view === 'pin') {
      box.innerHTML = renderPin();
      return;
    }
    if (view === 'stats') {
      box.innerHTML = renderStats(db.list[viewId]);
      return;
    }
    const list = all(),
      a = active();
    box.innerHTML =
      `<div class="mo-title">Wizard Profiles</div><div class="mo-sub">★ Saved on this device ★</div>` +
      (flash ? `<div class="pf-flash">${flash}</div>` : '') +
      (list.some(p => !p.born)
        ? `<div class="pf-note">🎂 Tap <b>Add birthday</b> on a profile to give it an age. Its stats and saved games stay as they are.</div>`
        : '') +
      (list.length
        ? `<div class="pf-section">Who's playing?</div>` +
          list
            .map(p =>
              profileRow(
                p,
                `data-use="${p.id}"`,
                (p.id === db.active ? '<span class="pf-tag">Active</span>' : '') +
                  (p.born
                    ? ''
                    : `<span class="pf-bday-btn" data-born="${p.id}" role="button">🎂 Add birthday</span>`) +
                  `<span class="pf-stats-btn" data-stats="${p.id}" role="button" aria-label="Stats">📊</span>`
              )
            )
            .join('')
        : `<div class="pf-intro">Enter your name to keep your win rate, the wizards you've beaten and your rank.</div>`) +
      `<div class="pf-section">New player</div>` +
      newForm() +
      (a ? `<button class="btn" data-stats="${a.id}">📊 ${esc(a.name)}'s Stats</button>` : '') +
      `<button class="btn btn-training-back-btn" data-act="pin">🔒 Parent PIN${db.pin ? ' (set)' : ''}</button>` +
      `<button class="btn btn-training-back-btn" data-act="guest">${a ? 'Sign out (Guest)' : 'Play as Guest'}</button>` +
      `<button class="btn btn-training-back-btn" data-act="close">Done</button>`;
    flash = '';
  }
  // Setting one profile's birthday on its own page (reached from the list, the stats page, or typing
  // an existing name into New player). Only the date of birth changes: stats and saves are untouched.
  function renderBorn() {
    const p = db.list[bornId];
    if (!p) return '';
    return (
      `<div class="mo-title">🎂 ${esc(p.name)}'s birthday</div><div class="mo-sub">★ Month and year ★</div>` +
      `<div class="pf-intro">${esc(p.name)}'s stats and saved games stay just as they are.</div>` +
      `<form class="pf-new" id="pf-bday-form" autocomplete="off">${bornPickers('pf-bday', p.born)}` +
      (db.pin ? pinInput('pf-bday-pin', 'Parent PIN') : '') +
      `<button class="mo-opt on" type="submit">Save</button></form><div class="pf-err" id="pf-err"></div>` +
      `<button class="btn btn-training-back-btn" data-act="born-back">← Back</button>`
    );
  }
  function askBorn(id) {
    bornId = id;
    bornFrom = view === 'stats' ? 'stats' : 'main';
    view = 'born';
    render();
    const box = document.querySelector('#profile-overlay .pf-box');
    if (box) box.scrollTop = 0;
  }
  // Choosing the profile for another player seat (2 Player, 3–4 Wizards)
  let pickLabel = '';
  function renderPick() {
    const list = all().filter(p => !pickExclude.includes(p.id));
    return (
      `<div class="mo-title">${esc(pickLabel)}</div><div class="mo-sub">★ Who's playing this seat? ★</div>` +
      list.map(p => profileRow(p, `data-pick="${p.id}"`)).join('') +
      `<div class="pf-section">New player</div>` +
      newForm('Add') +
      `<button class="btn btn-training-back-btn" data-pick="">Guest (no stats)</button>` +
      `<button class="btn btn-training-back-btn" data-act="pick-cancel">← Back</button>`
    );
  }
  function recordTable(rows, head) {
    if (!rows.length) return '<div class="pf-empty">Nothing yet.</div>';
    return (
      `<table class="pf-table"><tr><th>${head}</th><th>P</th><th>W</th><th>L</th><th>%</th></tr>` +
      rows
        .map(
          ([k, r]) =>
            `<tr><td><img src="portraits/small/${esc(k)}.jpg" alt=""><span style="color:${charCol(k)}">${esc(charName(k))}</span></td>` +
            `<td>${r.g}</td><td>${r.w}</td><td>${r.l}</td><td>${pct(r)}</td></tr>`
        )
        .join('') +
      '</table>'
    );
  }
  // their Explore game: the most recently played of their save slots (js/explore.js)
  function exploreStats(id, tile) {
    let s = null;
    try {
      const pre = 'wd-explore-save:' + id;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k !== pre && !(k && k.startsWith(pre + ':'))) continue;
        const v = JSON.parse(localStorage.getItem(k) || 'null');
        if (v && (!s || (v.t || 0) > (s.t || 0))) s = v;
      }
    } catch (e) {}
    if (!s) return '';
    const books = window.ExploreRooms ? window.ExploreRooms.BOOKS.length : 20;
    const spill = Object.values(s.spill || {}).reduce((a, b) => a + b, 0);
    return (
      `<div class="pf-section">Corvanthe</div><div class="pf-tiles">${tile(Money.short(s.money ? s.purse || 0 : Money.fromOldGold(s.gold)), 'Money')}${tile(spill, 'Quintessence')}${tile((s.visited || []).length, 'Places')}` +
      `${tile((s.booksRead || []).length + ' / ' + books, 'Lore')}${tile((s.allies || []).length, 'Allies')}${tile(Object.keys(s.cleared || {}).length, 'Echo groups broken')}</div>`
    );
  }
  function renderStats(p) {
    if (!p) return '';
    const r = rankOf(p.xp);
    const keys = typeof CHAR_DEFS !== 'undefined' ? Object.keys(CHAR_DEFS) : [];
    const beaten = keys.filter(k => p.vsChar[k] && p.vsChar[k].w);
    const played = Object.entries(p.played).sort((a, b) => b[1].g - a[1].g);
    const foes = Object.entries(p.vsChar)
      .filter(([k]) => isChar(k))
      .sort((a, b) => b[1].g - a[1].g);
    const nemesis = foes.filter(([, v]) => v.l > v.w).sort((a, b) => b[1].l - b[1].w - (a[1].l - a[1].w))[0];
    const modes = Object.entries(p.modes);
    const h2h = Object.entries(p.vsPlayer).filter(([id]) => db.list[id]);
    const bands = Object.entries(p.bands);
    const bandName = id => {
      const b = typeof BANDS !== 'undefined' && BANDS.find(x => x.id === id);
      return b ? b.icon + ' ' + b.name : id;
    };
    const tile = (n, l) => `<div class="pf-tile"><b>${n}</b><small>${l}</small></div>`;
    const hist = p.history
      .map(h => {
        const res = h.result === 'win' ? 'W' : h.result === 'loss' ? 'L' : 'D';
        const vs =
          h.waves != null
            ? 'the waves (' + h.waves + ' cleared)'
            : h.band
              ? bandName(h.band)
              : h.foes.map(charName).join(', ');
        const d = new Date(h.t);
        return (
          `<div class="pf-hist pf-${h.result}"><span class="pf-res">${res}</span>` +
          `<img src="portraits/small/${esc(h.char)}.jpg" alt=""><span class="pf-hist-txt">${esc(charName(h.char))} vs ${esc(vs)}` +
          `<small>${MODE_NAMES[h.mode] || h.mode}${h.place ? ' · ' + ['1st', '2nd', '3rd', '4th'][h.place - 1] : ''}${h.clear ? ' · 🏆 Cleared' : ''} · ${h.rounds} rds · ${d.toLocaleDateString()}</small></span></div>`
        );
      })
      .join('');
    return `<div class="mo-title">${esc(p.name)}</div>
      <div class="pf-rank">${r.ico} ${r.name}</div>
      <div class="pf-age">${p.born ? 'Age ' + ageOfProfile(p) + ' · sees ' + RATING_NAMES[tierOf(p.id)] + ' content' : `<button class="mo-opt on pf-bday-cta" data-born="${p.id}">🎂 Add birthday</button>`}</div>
      <div class="pf-diff"><span>Casting difficulty</span>${DIFFS.map(d => `<button class="mo-opt${diffOfProfile(p, deviceDiff()) === d ? ' on' : ''}" data-pdiff="${d}" data-pid="${p.id}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</div>
      <div class="pf-xpbar"><div style="width:${Math.round(r.pct * 100)}%"></div></div>
      <div class="pf-xptxt">${p.xp} XP${r.next ? ' · ' + (r.next.xp - p.xp) + ' to ' + r.next.name : ' · Highest rank'}</div>
      <div class="pf-tiles">${tile(p.games, 'Games')}${tile(pct({ g: p.games, w: p.wins }) + '%', 'Win rate')}${tile(`${p.wins}-${p.losses}-${p.draws}`, 'W-L-D')}
        ${tile(p.streak, 'Streak')}${tile(p.bestStreak, 'Best streak')}${tile(p.arcade.clears, 'Arcade clears')}</div>
      <div class="pf-section">Wizards defeated · ${beaten.length} / ${keys.length}</div>
      <div class="pf-grid">${keys.map(k => `<img src="portraits/small/${esc(k)}.jpg" alt="${esc(charName(k))}" title="${esc(charName(k))}${p.vsChar[k] ? ` (${p.vsChar[k].w}-${p.vsChar[k].l})` : ''}" class="${p.vsChar[k] && p.vsChar[k].w ? 'won' : ''}">`).join('')}</div>
      ${nemesis ? `<div class="pf-nemesis">☠ Nemesis: <span style="color:${charCol(nemesis[0])}">${esc(charName(nemesis[0]))}</span> (${nemesis[1].w}-${nemesis[1].l})</div>` : ''}
      ${modes.length ? `<div class="pf-section">By mode</div><table class="pf-table"><tr><th>Mode</th><th>P</th><th>W</th><th>L</th><th>%</th></tr>${modes.map(([m, v]) => `<tr><td>${MODE_NAMES[m] || m}</td><td>${v.g}</td><td>${v.w}</td><td>${v.l}</td><td>${pct(v)}</td></tr>`).join('')}</table>` : ''}
      ${p.arcade.runs ? `<div class="pf-note">Arcade: ${p.arcade.runs} runs, furthest stage ${p.arcade.best}${p.arcade.clears ? ', cleared with ' + Object.keys(p.arcade.clearedWith).map(charName).join(', ') : ''}</div>` : ''}
      <div class="pf-section">Your wizards</div>${recordTable(played, 'Wizard')}
      <div class="pf-section">Against</div>${recordTable(foes, 'Opponent')}
      ${h2h.length ? `<div class="pf-section">Head to head</div><table class="pf-table"><tr><th>Player</th><th>W</th><th>L</th><th>D</th></tr>${h2h.map(([id, v]) => `<tr><td>${esc(db.list[id].name)}</td><td>${v.w}</td><td>${v.l}</td><td>${v.d}</td></tr>`).join('')}</table>` : ''}
      ${p.survival && p.survival.runs ? `<div class="pf-section">Survival</div><div class="pf-tiles">${tile(p.survival.runs, 'Runs')}${tile(p.survival.best, 'Best wave')}${tile(p.survival.clears, 'Full clears')}</div>${p.survival.bestWith ? `<div class="pf-xptxt">Best run with ${esc(charName(p.survival.bestWith))}</div>` : ''}` : ''}
      ${bands.length ? `<div class="pf-section">Encounters (old bands)</div><table class="pf-table"><tr><th>Band</th><th>P</th><th>W</th><th>%</th></tr>${bands.map(([id, v]) => `<tr><td>${esc(bandName(id))}</td><td>${v.g}</td><td>${v.w}</td><td>${pct(v)}</td></tr>`).join('')}</table>` : ''}
      ${exploreStats(p.id, tile)}
      <div class="pf-section">Recent matches</div>${hist || '<div class="pf-empty">No matches yet. Training doesn\'t count.</div>'}
      <div class="pf-section">Manage</div>
      <form class="pf-new" id="pf-rename-form" autocomplete="off"><input id="pf-rename" maxlength="${NAME_MAX}" value="${esc(p.name)}" aria-label="Name"><button class="mo-opt" type="submit">Rename</button></form>
      <form class="pf-new" id="pf-born-form" autocomplete="off">${bornPickers('pf-born', p.born)}<button class="mo-opt" type="submit">${p.born ? 'Save' : 'Set age'}</button>${db.pin ? pinInput('pf-manage-pin', 'Parent PIN') : ''}</form>
      ${db.pin ? '<div class="pf-note">🔒 Changing the age or deleting the profile needs the parent PIN.</div>' : ''}
      <div class="pf-err" id="pf-err"></div>
      <button class="mo-opt pf-del" data-del="${p.id}">Delete profile</button>
      <button class="btn btn-training-back-btn" data-act="back">← Back</button>`;
  }

  // Ask for the profile behind each extra player seat, one at a time; done(ids) with null for guests
  function choosePlayers(labels, done, cancel) {
    pickCancel = cancel || null;
    const ids = [];
    const exclude = db.active ? [db.active] : [];
    const next = () => {
      if (ids.length >= labels.length) {
        close();
        done(ids);
        return;
      }
      pickLabel = labels[ids.length];
      pickExclude = exclude.concat(ids.filter(Boolean));
      pickCb = id => {
        ids.push(id || null);
        next();
      };
      open('pick');
    };
    if (!labels.length) {
      done([]);
      return;
    }
    next();
  }

  function wire() {
    const ov = $('profile-overlay');
    if (!ov) return;
    $('btn-profile').addEventListener('click', () => open('main'));
    ov.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('pf-err');
      if (e.target.id === 'pf-new-form') {
        const pinEl = $('pf-new-pin');
        const res = create(
          $('pf-new-name').value,
          $('pf-new-y').value,
          $('pf-new-m').value,
          pinEl ? pinEl.value : undefined
        );
        if (res.taken) {
          // an existing name with a date: that profile's birthday, nothing new made
          const old = db.list[res.taken],
            y = $('pf-new-y').value,
            m = $('pf-new-m').value;
          if (old && !old.born && y && m) {
            const r2 = setBorn(old.id, y, m, pinEl ? pinEl.value : undefined);
            if (r2.error) {
              err.textContent = r2.error;
              return;
            }
            flash = '🎂 Birthday added to ' + esc(old.name) + "'s profile. Stats and saves kept.";
            if (view === 'pick' && pickCb) {
              pickCb(old.id);
              return;
            }
            render();
            return;
          }
          if (old && !old.born) {
            askBorn(old.id);
            return;
          }
        }
        if (res.error) {
          err.textContent = res.error;
          return;
        }
        if (view === 'pick' && pickCb) {
          pickCb(res.profile.id);
          return;
        }
        setActive(res.profile.id, pinEl ? pinEl.value : undefined);
        render();
      } else if (e.target.id === 'pf-unlock-form') {
        const pin = $('pf-unlock-pin').value;
        const pe = pinError(pin);
        if (pe) {
          err.textContent = pe.error;
          return;
        }
        const id = unlockId;
        view = unlockFrom;
        unlockId = null;
        if (view === 'pick' && pickCb) {
          pickCb(id);
          return;
        }
        setActive(id, pin);
        render();
      } else if (e.target.id === 'pf-rename-form') {
        const res = rename(viewId, $('pf-rename').value);
        if (res.error) {
          err.textContent = res.error;
          return;
        }
        render();
        refreshChip();
      } else if (e.target.id === 'pf-born-form') {
        const pinEl = $('pf-manage-pin');
        const res = setBorn(
          viewId,
          $('pf-born-y').value,
          $('pf-born-m').value,
          pinEl ? pinEl.value : undefined
        );
        if (res.error) {
          err.textContent = res.error;
          return;
        }
        render();
      } else if (e.target.id === 'pf-bday-form') {
        const pinEl = $('pf-bday-pin');
        const res = setBorn(
          bornId,
          $('pf-bday-y').value,
          $('pf-bday-m').value,
          pinEl ? pinEl.value : undefined
        );
        if (res.error) {
          err.textContent = res.error;
          return;
        }
        flash = '🎂 Birthday saved for ' + esc(res.profile.name) + '. Stats and saves kept.';
        view = bornFrom;
        if (view === 'stats') viewId = bornId;
        render();
      } else if (e.target.id === 'pf-pin-form') {
        const n = $('pf-pin-new').value;
        if (n !== $('pf-pin-new2').value) {
          err.textContent = "The new PINs don't match.";
          return;
        }
        const old = $('pf-pin-old');
        const res = setPin(n, old ? old.value : undefined);
        if (res.error) {
          err.textContent = res.error;
          return;
        }
        view = 'main';
        render();
      }
    });
    ov.addEventListener('click', e => {
      const t = e.target.closest(
        '[data-pdiff],[data-born],[data-stats],[data-use],[data-pick],[data-act],[data-del]'
      );
      if (!t) return;
      if (t.dataset.pdiff) {
        e.stopPropagation();
        setDiff(t.dataset.pid, t.dataset.pdiff);
        const box = ov.querySelector('.pf-box'),
          top = box ? box.scrollTop : 0;
        render();
        const nb = ov.querySelector('.pf-box');
        if (nb) nb.scrollTop = top;
        return;
      }
      if (t.dataset.born) {
        e.stopPropagation();
        askBorn(t.dataset.born);
        return;
      }
      if (t.dataset.stats) {
        e.stopPropagation();
        view = 'stats';
        viewId = t.dataset.stats;
        render();
        ov.querySelector('.pf-box').scrollTop = 0;
        return;
      }
      if (t.dataset.use) {
        if (needsPin(t.dataset.use) && t.dataset.use !== db.active) {
          askUnlock(t.dataset.use);
          return;
        }
        setActive(t.dataset.use);
        render();
        return;
      }
      if (t.dataset.pick !== undefined && view === 'pick' && pickCb) {
        if (t.dataset.pick && needsPin(t.dataset.pick)) {
          askUnlock(t.dataset.pick);
          return;
        }
        pickCb(t.dataset.pick || null);
        return;
      }
      if (t.dataset.del) {
        const p = db.list[t.dataset.del];
        const pinEl = $('pf-manage-pin');
        const pe = pinError(pinEl ? pinEl.value : undefined);
        if (pe) {
          $('pf-err').textContent = pe.error;
          return;
        }
        if (p && confirm('Delete ' + p.name + "'s profile and all its stats?")) {
          remove(p.id, pinEl ? pinEl.value : undefined);
          view = 'main';
          render();
          refreshChip();
        }
        return;
      }
      const a = t.dataset.act;
      if (a === 'close') close();
      else if (a === 'guest') {
        setActive(null);
        close();
      } else if (a === 'born-back') {
        view = bornFrom;
        if (view === 'stats') viewId = bornId;
        render();
      } else if (a === 'unlock-back') {
        view = unlockFrom;
        unlockId = null;
        render();
      } else if (a === 'pin') {
        view = 'pin';
        render();
      } else if (a === 'pin-remove') {
        const old = $('pf-pin-old');
        const res = removePin(old ? old.value : '');
        if (res.error) {
          $('pf-err').textContent = res.error;
          return;
        }
        view = 'main';
        render();
      } else if (a === 'back') {
        view = 'main';
        render();
      } else if (a === 'pick-cancel') {
        const c = pickCancel;
        pickCancel = null;
        close();
        if (c) c();
      }
    });
    refreshChip();
    // First visit: ask for a name
    // (wait until the splash screen's Play is pressed, so it doesn't cover the art)
    const firstVisit = () => {
      if (!db.asked && !all().length) open('main');
    };
    const splash = document.getElementById('splash-screen');
    if (splash && splash.classList.contains('active'))
      document.addEventListener('wd-splash-done', firstVisit, { once: true });
    else firstVisit();
  }
  document.addEventListener('DOMContentLoaded', wire);

  return {
    create,
    rename,
    setBorn,
    diffOf,
    setDiff,
    hasPin,
    needsPin,
    setPin,
    removePin,
    ageOf,
    ageOk,
    youngest,
    RATINGS,
    tierOf,
    canSee,
    everyoneCanSee,
    remove,
    setActive,
    active,
    get,
    all,
    rankOf,
    RANKS,
    XP,
    setSeats,
    get seats() {
      return seats;
    },
    nameOf,
    recordGame,
    arcadeRun,
    showSummary,
    choosePlayers,
    open,
    refreshChip
  };
})();
