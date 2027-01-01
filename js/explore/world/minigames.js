// Minigames with a place in the world: the Delve, the Moriquende, the Arena and the Narrows.
'use strict';

// ═══ THE STONEHEART DELVE ═══════════════════════════════════════════
// Torvi's letter (js/explore_folk.js, after Finals) puts Stonedeep on the world map; there the Delve
// (js/mine.js) opens with your own wizard: its duels use your Explore HP (one pool, hp / setHp), it lives in
// quests.mine.S, and closing it leaves you at Stonedeep on the map. Each name the Thane gives the Delve pays
// once, only when it beats your best (MINE_PRIZE); a Hold of Renown or better brings Durin into your company.
const MINE_PRIZE = {
  'a Hole in the Hill': { purse: Money.s(10), spill: 0 },
  'a Fair Working': { purse: Money.s(30), spill: 2 },
  'a Hold of Renown': { purse: Money.c(3), spill: 4 },
  'a Wonder of the Anvilfells': { purse: Money.c(5), spill: 8 }
};
const MINE_RANK = Object.keys(MINE_PRIZE);
// the Xangar pit (js/arena.js): the Pit played with your own wizard and purse, its state in quests.arena.
// Every bout is a spar on the battle screen (Mother Lagg'virr mends everyone), so wounds never carry out.
function openArena(view) {
  if (!window.Arena || busy) return;
  const key = wizKeys[wizIdx];
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  running = false;
  const defs = () => {
    if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
  };
  defs();
  window.Arena.open({
    view,
    explore: {
      kid: isKid(), // no betting
      wizKey: () => (defs(), key),
      purse: () => purse,
      party: () => fitAllies().map(a => a.name || (chars[a.key] && chars[a.key].name) || a.key),
      addMoney: n => {
        purse = Math.max(0, purse + n);
      },
      load: () => (quests.arena ? JSON.parse(JSON.stringify(quests.arena)) : null),
      store: st => {
        quests.arena = JSON.parse(JSON.stringify(st));
        save();
      },
      leave: () => {
        el.root.classList.remove('active');
        defs();
      },
      back: () => {
        el.root.classList.add('active');
        resize();
        syncMusic();
      },
      closed: () => {
        running = true;
        busy = false;
        resize();
        syncMusic();
        renderHp();
        save();
        last = performance.now();
        requestAnimationFrame(frame);
      }
    }
  });
}
function openMine(o) {
  if (!window.Mine || busy || !hero) return;
  const key = wizKeys[wizIdx],
    q = quests.mine || (quests.mine = {});
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  fade(true).then(() => {
    running = false;
    el.root.classList.remove('active');
    fade(false);
    syncMusic();
    if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
    window.Mine.open({
      explore: {
        wizKey: key,
        name: folkApi.wizName(),
        hp: () => hpOf(key),
        maxHp: () => maxHp(key),
        setHp: v => {
          vit[key] = Math.max(0, Math.min(maxHp(key), Math.round(v)));
        },
        state: q.S || null,
        onSave: S => {
          q.S = S;
          save();
        },
        onEnd: (S, E) => mineEnd(q, E, S),
        canon: () => !!q.canon,
        onClose: () => {
          el.root.classList.add('active');
          running = true;
          busy = false;
          resize();
          syncMusic();
          renderHp();
          renderSpill();
          save();
          last = performance.now();
          requestAnimationFrame(frame);
          if (!(o && o.here)) openWorld('travel');
        }
      }
    });
  });
}
// the hold that was (docs/companion-quests-design.md, "Replaying"): the first Delve you finish is kept read
// only (quests.mine.canon, MineEngine.canon) and the walkable hold is built from it. A later finish that the
// Thane names higher may take its place, your choice at Stonedeep, until Durin's own quest has begun.
const canonFixed = () => !!(quests.durin && quests.durin.started);
function keepCanon(q, S, E) {
  if (!S || !window.MineEngine || !MineEngine.canon) return '';
  if (!q.canon) {
    q.canon = MineEngine.canon(S);
    forgetMaps('delve');
    return 'This is the hold that was: Durin will show you round it.';
  }
  const was = MINE_RANK.indexOf(q.canon.ending ? q.canon.ending.name : ''),
    now = MINE_RANK.indexOf(E.name);
  if (now > was && !canonFixed()) {
    q.canonOffer = MineEngine.canon(S);
    return 'Durin asks, at Stonedeep, whether this should be the hold that was.';
  }
  return '';
}
function takeCanonOffer() {
  const q = quests.mine || {};
  if (!q.canonOffer || canonFixed()) return false;
  q.canon = q.canonOffer;
  q.canonOffer = null;
  forgetMaps('delve');
  save();
  return true;
}
function mineEnd(q, E, S) {
  const was = q.best ? MINE_RANK.indexOf(q.best) : -1,
    now = MINE_RANK.indexOf(E.name),
    out = [];
  const kept = keepCanon(q, S, E);
  if (now >= 0) noteDeed('mine_' + now);
  if (E.kind) approve('heart_' + E.kind);
  if (now > was) {
    const P = MINE_PRIZE[E.name],
      O = was >= 0 ? MINE_PRIZE[q.best] : { purse: 0, spill: 0 };
    const g = P.purse - O.purse,
      sp = P.spill - O.spill;
    if (g > 0) {
      purse += g;
      out.push(Money.say(g) + ' from the Thane');
    }
    if (sp > 0) {
      spill.earth = (spill.earth || 0) + sp;
      out.push(sp + ' ' + SPILL.earth[0]);
    }
    q.best = E.name;
  }
  if (now >= MINE_RANK.indexOf('a Hold of Renown') && !q.durin) {
    q.durin = true;
    folkApi.addAlly({ key: 'durin', wizard: true, name: 'Durin' });
    out.push('Durin himself, who joins your companions');
  }
  save();
  return (out.length ? 'You take from the Delve ' + out.join(', ') + '. ' : '') + kept;
}

// ═══ THE MORIQUENDE ═════════════════════════════════════════════════
// Mother Agathe's errand (js/explore_folk.js, after Finals) leads to Elfhome (maps/elfhome.json; its people
// in js/explore_elfhome.js). The forest year (js/forest.js) opens from the Watch Table there, fought by your
// own wizard; it lives in quests.forest.S, and closing it leaves you standing in Elfhome. Your HP is one
// pool: the year starts its fights from it and writes their wounds back (hp / setHp); the Healing House
// heals it. Each ending pays once, only when it beats your best (FOREST_PRIZE); the best of all brings
// Sylvara into your companions.
const FOREST_PRIZE = {
  song: { purse: Money.c(3), spill: 6 },
  endures: { purse: Money.s(30), spill: 3 },
  scarred: { purse: Money.s(10), spill: 0 },
  fallen: { purse: 0, spill: 0 }
};
const FOREST_RANK = ['fallen', 'scarred', 'endures', 'song'];
function openForest(o) {
  if (!window.Forest || busy || !hero) return;
  const key = wizKeys[wizIdx],
    q = quests.forest || (quests.forest = {}),
    G = (o && o.glass && Wood && q.glass) || null; // Olwen's Glass: a year apart, with no wounds and no prize
  if (o && o.fresh && q.S && q.S.over) q.S = null; // another year (Sylvara offers it after one that fell short)
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  fade(true).then(() => {
    running = false;
    el.root.classList.remove('active');
    fade(false);
    syncMusic();
    if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
    window.Forest.open({
      explore: {
        wizKey: key,
        name: folkApi.wizName(),
        element: hero.elem,
        hp: () => (G ? maxHp(key) : hpOf(key)),
        maxHp: () => maxHp(key),
        setHp: v => {
          if (!G) vit[key] = Math.max(0, Math.min(maxHp(key), Math.round(v)));
        },
        state: (G ? G.S : q.S) || null,
        cats: key === 'hero' && magic && !magic.grad ? magic.cats || [] : null,
        rings: key === 'hero' && magic && !magic.grad ? magic.rings || 1 : null,
        onSave: S => {
          (G || q).S = S;
          save();
        },
        scenario: G ? (G.kind === 'plain' ? null : G.kind) : null,
        glass: !!G,
        onEnd: (S, sc) => (G ? Wood.glassEnd(folkApi, S, sc) : forestEnd(q, sc, S)),
        onClose: () => {
          el.root.classList.add('active');
          running = true;
          busy = false;
          resize();
          syncMusic();
          renderHp();
          renderSpill();
          save();
          grace = 1.5;
          last = performance.now();
          requestAnimationFrame(frame);
        }
      }
    });
  });
}
// a game with a screen of its own that knows nothing of Explore (the Winks table, the Ossuary Crusade): Explore
// steps aside, and comes back when that screen closes. For a little explorer's games (js/explore_kids.js)
function openOver(id, open) {
  if (busy) return;
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  fade(true).then(() => {
    running = false;
    el.root.classList.remove('active');
    fade(false);
    syncMusic();
    open();
    const d = document.getElementById(id);
    const back = new MutationObserver(() => {
      if (d.classList.contains('active')) return;
      back.disconnect();
      el.root.classList.add('active');
      running = true;
      busy = false;
      resize();
      stopTheme();
      syncMusic();
      last = performance.now();
      requestAnimationFrame(frame);
    });
    back.observe(d, { attributes: true, attributeFilter: ['class'] });
  });
}
// Run the Narrows (js/sailing.js, from Captain Crake in Gilden): Explore steps aside like the Moriquende;
// a boarding fight uses your HP, and the run takes six hours at sea
function openSailing(o) {
  if (!window.Sailing || busy) return;
  const key = wizKeys[wizIdx];
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  fade(true).then(() => {
    running = false;
    el.root.classList.remove('active');
    fade(false);
    syncMusic();
    if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = chars[key];
    window.Sailing.open({
      explore: {
        wizKey: key,
        kid: isKid(), // one Varg ship, and softer rocks
        element: key === 'hero' && hero ? hero.elem : null,
        runs: o.runs || 0,
        cats: key === 'hero' && magic && !magic.grad ? magic.cats || [] : null,
        tired: () => tired(),
        hp: () => hpOf(key),
        setHp: v => {
          vit[key] = Math.max(0, Math.min(maxHp(key), Math.round(v)));
        },
        onEnd: res => {
          addTime(6 * 60);
          return o.onEnd ? o.onEnd(res) : null;
        },
        onClose: () => {
          el.root.classList.add('active');
          running = true;
          busy = false;
          resize();
          syncMusic();
          renderHp();
          renderSpill();
          save();
          grace = 1.5;
          last = performance.now();
          requestAnimationFrame(frame);
        }
      }
    });
  });
}
function forestEnd(q, sc, S) {
  if (Wood && Wood.keep(folkApi, q, S)) folkApi.refreshExits(); // the year that was: the wood opens
  q.years = (q.years || 0) + 1;
  if (sc.ending) noteDeed('forest_' + sc.ending);
  const was = q.best ? FOREST_RANK.indexOf(q.best) : -1,
    now = FOREST_RANK.indexOf(sc.ending),
    out = [];
  if (now > was) {
    const P = FOREST_PRIZE[sc.ending],
      O = was >= 0 ? FOREST_PRIZE[q.best] : { purse: 0, spill: 0 };
    const g = P.purse - O.purse,
      sp = P.spill - O.spill;
    if (g > 0) {
      purse += g;
      out.push(Money.say(g));
    }
    if (sp > 0) {
      spill.earth = (spill.earth || 0) + sp;
      out.push(sp + ' ' + SPILL.earth[0]);
    }
    q.best = sc.ending;
  }
  if (sc.ending === 'song' && !q.sylvara) {
    q.sylvara = true;
    folkApi.addAlly({ key: 'sylvara', wizard: true, name: 'Sylvara' });
    out.push('Sylvara herself, who joins your companions');
  }
  save();
  return out.length ? 'You leave the Moriquende with ' + out.join(', ') + '.' : '';
}
