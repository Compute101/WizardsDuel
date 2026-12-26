// ═══════════════════════════════════════════════════════════════════════
// TRADING CARDS: a little explorer's collect-them-all game (js/explore_kids.js opens it). Every card is somebody
// you can meet, in front of one of the battle paintings: cards.json has a line for each, and the pictures are cells
// of a few shared sheets (sprites/cards/, node tools/make_card_art.js). Each card also has a shiny kind: the same
// person before another painting, with a foil over it. The save keeps only how many you have of each (quests.cards):
//   { own: { tutor: 2, 'tutor*': 1 }, packs, salt, npc: { <role>: { w, out, in } }, day, won: {}, prize: {} }
// What everybody else has is never saved: a hand comes from the person's name and the date (hand()), and only what
// you've swapped with them since is written down, forgotten when their cards change.
// The first half is the rules (pure: tools/cards_sim.js runs it in Node); the second is the screens.
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const PACK_N = 4, // cards in a booster pack
    STARTER = 8, // the first time
    HAND_N = 6, // cards somebody has to swap
    HAND_DAYS = 2, // game days before they have different ones
    SHINY = 0.08,
    CLASH_N = 5, // cards each in a game of Card Clash
    BEATS = 2, // stars an opposite element adds
    WORTH = { c: 1, u: 2, r: 4, l: 8 },
    SHINY_WORTH = 3,
    FAIR = 0.75; // a swap is taken when yours are worth this much of theirs
  const ODDS = { any: { c: 62, u: 28, r: 8.5, l: 1.5 }, good: { c: 0, u: 72, r: 23, l: 5 } };
  const RING = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark']; // the spell wheel's order
  const RARITY = { c: 'Common', u: 'Uncommon', r: 'Rare', l: 'Legendary' };
  let D = null, // cards.json
    LIST = [],
    BY = {};

  // ── the rules ──
  function setData(d) {
    D = d;
    LIST = d.cards.map((row, i) => {
      const c = { i };
      d.fields.forEach((f, k) => (c[f] = row[k]));
      return c;
    });
    BY = {};
    LIST.forEach(c => (BY[c.id] = c));
  }
  const isShiny = k => k.endsWith('*');
  const cardOf = k => BY[isShiny(k) ? k.slice(0, -1) : k];
  const worth = k => WORTH[cardOf(k).rarity] * (isShiny(k) ? SHINY_WORTH : 1);
  const opposite = e => RING[(RING.indexOf(e) + 4) % 8];
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function draw(r, odds, set) {
    let roll = r() * Object.values(odds).reduce((a, n) => a + n, 0),
      rar = 'c';
    for (const k in odds)
      if ((roll -= odds[k]) < 0) {
        rar = k;
        break;
      }
    const all = LIST.filter(c => c.rarity === rar),
      near = set && r() < 0.4 ? all.filter(c => c.set === set) : [],
      from = near.length ? near : all;
    return from[Math.floor(r() * from.length)].id + (r() < SHINY ? '*' : '');
  }
  // a state from the save, made ready
  function ready(q) {
    if (!q.own) Object.assign(q, { own: {}, packs: 0, npc: {}, salt: Math.floor(Math.random() * 1e9) });
    for (const k of Object.keys(q.own)) if (!cardOf(k) || q.own[k] < 1) delete q.own[k];
    return q;
  }
  const add = (q, k, n = 1) => {
    q.own[k] = (q.own[k] || 0) + n;
    if (q.own[k] <= 0) delete q.own[k];
  };
  const kinds = q => LIST.filter(c => q.own[c.id] || q.own[c.id + '*']).length;
  const count = q => Object.values(q.own).reduce((a, n) => a + n, 0);
  // a booster: the last card is always uncommon or better, and one you already have is drawn once more, so an
  // album keeps growing. The cards go into the album at once; `fresh` says which are new to it
  function openPack(q, set, n = PACK_N, r = Math.random) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const odds = i === n - 1 ? ODDS.good : ODDS.any;
      let k = draw(r, odds, set);
      if (q.own[k] || out.some(o => o.k === k)) k = draw(r, odds, set);
      out.push({ k, fresh: !q.own[k] && !out.some(o => o.k === k) });
    }
    out.forEach(o => add(q, o.k));
    return out;
  }
  // what somebody has to swap: their own card, if there is one, and a few from round about
  const spell = day => Math.floor(day / HAND_DAYS);
  function hand(q, role, set, day) {
    const w = spell(day),
      r = rng(hash(role + ':' + q.salt + ':' + w)),
      out = BY[role] ? [role] : [];
    for (let i = 0; out.length < HAND_N && i < 60; i++) {
      const k = draw(r, ODDS.any, set);
      if (!out.includes(k)) out.push(k);
    }
    const d = q.npc[role];
    if (d && d.w === w) {
      d.out.forEach(k => out.includes(k) && out.splice(out.indexOf(k), 1));
      out.push(...d.in);
    }
    return out;
  }
  const mood = (get, give) => (give.length ? give.reduce((a, k) => a + worth(k), 0) / worth(get) : 0);
  function swap(q, role, set, day, get, give) {
    const w = spell(day);
    if (!hand(q, role, set, day).includes(get) || mood(get, give) < FAIR) return false;
    const need = {};
    give.forEach(k => (need[k] = (need[k] || 0) + 1));
    if (Object.keys(need).some(k => (q.own[k] || 0) < need[k])) return false;
    for (const id in q.npc) if (q.npc[id].w !== w) delete q.npc[id]; // everyone's cards have changed since
    const d = q.npc[role] || (q.npc[role] = { w, out: [], in: [] });
    if (d.in.includes(get)) d.in.splice(d.in.indexOf(get), 1);
    else d.out.push(get);
    give.forEach(k => {
      add(q, k, -1);
      d.in.push(k);
    });
    add(q, get);
    return true;
  }
  // Card Clash: they lay a card, you answer it; more stars takes the pair, and the opposite element adds BEATS
  const power = (k, against) =>
    cardOf(k).stars + (against && cardOf(k).elem === opposite(cardOf(against).elem) ? BEATS : 0);
  const clash = (mine, theirs) => Math.sign(power(mine, theirs) - power(theirs, mine));
  function deal(from, r = Math.random) {
    const pool = from.slice(),
      out = [];
    while (out.length < CLASH_N && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }
  const mine = q => Object.keys(q.own).flatMap(k => Array(Math.min(2, q.own[k])).fill(k));
  function foeDeck(role, set, r = Math.random) {
    const out = BY[role] ? [role] : [];
    while (out.length < CLASH_N) {
      const k = draw(r, ODDS.any, set);
      if (!out.includes(k)) out.push(k);
    }
    return out.sort(() => r() - 0.5);
  }

  const RULES = {
    PACK_N,
    STARTER,
    CLASH_N,
    setData,
    ready,
    openPack,
    hand,
    mood,
    FAIR,
    swap,
    clash,
    power,
    deal,
    mine,
    foeDeck,
    kinds,
    count,
    worth,
    cardOf,
    opposite,
    get list() {
      return LIST;
    }
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = RULES;
    return;
  }

  // ── the screens ──
  const dlg = Dialogue.book('little-explorer');
  let loading = null,
    box = null,
    api = null,
    Q = null,
    done = null,
    timers = [];
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const later = (fn, ms) => timers.push(setTimeout(() => box && fn(), ms));
  function load() {
    if (!loading)
      loading = fetch('cards.json', { cache: 'no-cache' })
        .then(r => r.json())
        .then(d => {
          setData(d);
          ['figures_0', 'figures_1', 'figures_2', 'backs'].forEach(n => {
            new Image().src = 'sprites/cards/' + n + '.webp';
          });
        })
        .catch(e => {
          loading = null;
          throw e;
        });
    return loading;
  }
  // a little sound: notes in Hz, one after another
  let ac = null;
  function chime(notes, gap = 0.09, vol = 0.09) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      notes.forEach((f, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          t = ac.currentTime + i * gap;
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 0.35);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + 0.4);
      });
    } catch (e) {} // no sound here: never mind
  }
  const SND = {
    flip: () => chime([520]),
    fresh: () => chime([660, 880]),
    rare: () => chime([523, 659, 784, 1047], 0.08),
    good: () => chime([587, 784]),
    bad: () => chime([330, 262], 0.12),
    win: () => chime([523, 659, 784, 1047, 1319], 0.11)
  };

  const pc = (i, n) => (n > 1 ? (i / (n - 1)) * 100 : 0) + '%';
  const backs = () => Math.ceil(D.bgs.length / D.bgCols);
  // a card, drawn from the sheets; o: {n: how many, cls, data, plus: stars added, tag}
  function card(k, o = {}) {
    const c = cardOf(k),
      sh = isShiny(k);
    return (
      `<button type="button" class="cd ${c.rarity}${sh ? ' shiny' : ''}${o.cls ? ' ' + o.cls : ''}" ${o.data || ''} aria-label="${esc(c.name)}, ${c.stars} stars">` +
      `<span class="cd-win">${art(c.id, sh ? c.shinyBg : c.bg)}${sh ? '<i class="cd-foil"></i>' : ''}</span>` +
      `<span class="cd-star">★${c.stars}${o.plus ? `<b>+${o.plus}</b>` : ''}</span>` +
      `<span class="cd-el ${c.elem}"><svg viewBox="0 0 24 24"><use href="#wi-${c.elem}"/></svg></span>` +
      `<span class="cd-name">${esc(c.name)}<small>${esc(c.title)}</small></span>` +
      (o.n > 1 ? `<span class="cd-n">×${o.n}</span>` : '') +
      (o.tag ? `<span class="cd-tag">${o.tag}</span>` : '') +
      '</button>'
    );
  }
  // a figure before a painting, for a picture tile (js/explore_kids.js)
  function art(id, bg) {
    const b = D.bgs.indexOf(bg),
      c = BY[id],
      f = c.i % D.per;
    return (
      `<i class="cd-bg" style="background-position:${pc(b % D.bgCols, D.bgCols)} ${pc(Math.floor(b / D.bgCols), backs())}"></i>` +
      `<i class="cd-fig" style="background-image:url(sprites/cards/figures_${Math.floor(c.i / D.per)}.webp);background-position:${pc(f % D.cols, D.cols)} ${pc(Math.floor(f / D.cols), D.per / D.cols)}"></i>`
    );
  }
  const back = (o = {}) =>
    `<button type="button" class="cd cd-back" ${o.data || ''} aria-label="A card, face down"><span>✸</span></button>`;

  function shell(title, body, foot) {
    box.innerHTML =
      `<div class="cd-top"><span class="cd-title">${title}</span><button class="ex-btn cd-x" data-a="close" type="button" aria-label="Close">✕</button></div>` +
      `<div class="cd-body">${body}</div>${foot ? `<div class="cd-foot">${foot}</div>` : ''}`;
  }
  const btn = (a, label, o = {}) =>
    `<button class="ex-btn cd-btn${o.main ? ' main' : ''}" type="button" data-a="${a}"${o.off ? ' disabled' : ''}>${label}</button>`;
  // what a tap does: data-a names an action, data-k a card
  function wire(acts) {
    box.onclick = e => {
      const t = e.target.closest('[data-a],[data-k],[data-i]');
      if (!t || t.disabled) return;
      if (t.dataset.a === 'close') return close();
      if (t.dataset.a) return acts[t.dataset.a] && acts[t.dataset.a](t);
      if (acts.card) acts.card(t.dataset.k, t);
    };
  }
  function close() {
    if (!box) return;
    timers.forEach(clearTimeout);
    timers = [];
    box.remove();
    box = null;
    api.hold(false);
    api.save();
    const f = done;
    done = null;
    if (f) f();
  }
  const save = () => api.save();

  // ── the album ──
  let albumSet = null;
  function album() {
    const sets = [...new Set(LIST.map(c => c.set))];
    if (!sets.includes(albumSet)) albumSet = sets[0];
    const have = c => Q.own[c.id] || Q.own[c.id + '*'];
    const cells = LIST.filter(c => c.set === albumSet)
      .map(c =>
        have(c)
          ? (Q.own[c.id] ? card(c.id, { n: Q.own[c.id], data: `data-k="${c.id}"` }) : '') +
            (Q.own[c.id + '*'] ? card(c.id + '*', { n: Q.own[c.id + '*'], data: `data-k="${c.id}*"` }) : '')
          : card(c.id, { cls: 'cd-lost', data: 'disabled' })
      )
      .join('');
    shell(
      `🃏 My cards <small>${kinds(Q)} of ${LIST.length}</small>`,
      `<div class="cd-sets">${sets
        .map(s => {
          const all = LIST.filter(c => c.set === s),
            n = all.filter(have).length;
          return `<button type="button" class="ex-btn cd-set${s === albumSet ? ' on' : ''}" data-a="set" data-set="${esc(s)}">${n === all.length ? '🏆 ' : ''}${esc(s)} <small>${n}/${all.length}</small></button>`;
        })
        .join('')}</div><div class="cd-grid">${cells}</div>`,
      Q.packs ? btn('pack', `🎁 Open a pack (${Q.packs})`, { main: 1 }) : ''
    );
    wire({
      set: t => {
        albumSet = t.dataset.set;
        const y = box.querySelector('.cd-sets').scrollLeft;
        album();
        box.querySelector('.cd-sets').scrollLeft = y;
      },
      pack: () => packScreen(album),
      card: k => look(k)
    });
  }
  // one card, big; a tap puts it back
  function look(k) {
    const c = cardOf(k),
      d = document.createElement('div');
    d.className = 'cd-look';
    d.innerHTML =
      card(k) +
      `<div class="cd-about">${isShiny(k) ? '✨ Shiny · ' : ''}${RARITY[c.rarity]} · ${esc(c.set)}</div>`;
    d.onclick = e => {
      e.stopPropagation();
      d.remove();
    };
    box.appendChild(d);
    SND.flip();
  }

  // ── opening a pack ──
  function packScreen(then, opts = {}) {
    if (!opts.starter && !Q.packs) return then();
    let got = null,
      shown = [];
    const again = () => (opts.starter ? then() : Q.packs ? packScreen(then) : then());
    const wrap = () => {
      shell(
        opts.starter ? '🎁 Your first cards!' : '🎁 A new pack!',
        `<button type="button" class="cd-pack" data-a="tear"><span>✸</span><b>${opts.starter ? STARTER : PACK_N} cards</b><small>Tap to open</small></button>`
      );
      wire({ tear });
    };
    const tear = () => {
      if (!opts.starter) Q.packs--;
      got = openPack(Q, opts.set, opts.starter ? STARTER : PACK_N);
      save();
      SND.good();
      face();
    };
    const face = () => {
      const all = shown.length === got.length;
      shell(
        all ? '🎁 All yours!' : '🎁 Tap a card to turn it over',
        `<div class="cd-grid cd-few">${got
          .map((g, i) =>
            shown.includes(i)
              ? card(g.k, {
                  tag: g.fresh ? 'NEW!' : '',
                  data: `data-k="${g.k}"`,
                  cls: shown[shown.length - 1] === i ? 'cd-turn' : ''
                })
              : back({ data: `data-i="${i}"` })
          )
          .join('')}</div>`,
        all
          ? btn('next', !opts.starter && Q.packs ? `🎁 Another! (${Q.packs})` : '👍 Hooray!', { main: 1 })
          : btn('all', '👆 Turn them all over')
      );
      wire({
        next: again,
        all: () => {
          got.forEach((_, i) => shown.includes(i) || shown.push(i));
          SND.rare();
          face();
        },
        card: (k, t) => {
          if (k) return look(k);
          const i = +t.dataset.i,
            g = got[i];
          shown.push(i);
          if ('rl'.includes(cardOf(g.k).rarity) || isShiny(g.k)) SND.rare();
          else if (g.fresh) SND.fresh();
          else SND.flip();
          face();
        }
      });
    };
    wrap();
  }

  // ── the shop: spill in, packs out ──
  function shop(o) {
    const PACK = Money.s(4),
      SPILL = Money.s(4);
    const names = api.spillNames(),
      have = Object.keys(names).filter(e => api.spillOf(e) > 0),
      n = have.reduce((a, e) => a + api.spillOf(e), 0),
      purse = api.purse();
    shell(
      '🎁 ' + esc(o.name),
      `<div class="cd-shop"><p>${esc(o.said || dlg('shop.what-will-it-be'))}</p>` +
        `<div class="cd-spill">${have.map(e => `<span class="cd-el ${e}"><svg viewBox="0 0 24 24"><use href="#wi-${e}"/></svg></span><b>${api.spillOf(e)}</b>`).join('') || `<small>${dlg('shop.no-spill')}</small>`}</div>` +
        `<div class="cd-row">${btn('sell', `💎 Sell my spill<br><small>+${Money.short(n * SPILL)}</small>`, { off: !n })}` +
        `${btn('buy', `🎁 Buy a pack<br><small>${Money.short(PACK)}</small>`, { main: 1, off: purse < PACK })}</div>` +
        `<p class="cd-purse">🪙 ${Money.html(purse)}</p>` +
        (Q.packs
          ? `<div class="cd-row">${btn('open', `🎁 Open a pack (${Q.packs})`, { main: 1 })}</div>`
          : '') +
        '</div>'
    );
    const again = said => shop(Object.assign({}, o, { said }));
    wire({
      sell: () => {
        api.sellSpill(SPILL);
        save();
        SND.good();
        again(dlg('shop.lovely-sparkles'));
      },
      buy: () => {
        api.addMoney(-PACK);
        Q.packs++;
        save();
        SND.good();
        again(dlg('shop.there-you-are'));
      },
      open: () => packScreen(() => shop(o), { set: o.set })
    });
  }

  // ── swapping ──
  function trade(o) {
    let get = null,
      give = [],
      said = pick(dlg.list('trade.hello')),
      last = null;
    const yours = () =>
      Object.keys(Q.own).sort(
        (a, b) => (Q.own[b] > 1) - (Q.own[a] > 1) || worth(a) - worth(b) || cardOf(a).i - cardOf(b).i
      );
    const view = () => {
      const theirs = hand(Q, o.role, o.set, o.day),
        m = get ? mood(get, give) : 0,
        ok = m >= FAIR,
        top = box.querySelector('.cd-yours'),
        at = top ? top.scrollLeft : 0,
        face = !get || !give.length ? '🙂' : ok ? '😀' : m > FAIR / 2 ? '🤔' : '😕';
      shell(
        '🔄 Swap with ' + esc(o.name),
        `<div class="cd-lab">${esc(o.name)}'s cards</div><div class="cd-line">${theirs
          .map(k =>
            card(k, {
              data: `data-a="get" data-c="${k}"`,
              cls: (k === get ? 'cd-on' : '') + (k === last ? ' cd-turn' : ''),
              tag: Q.own[k] ? '' : 'NEW!'
            })
          )
          .join('')}</div>` +
          `<div class="cd-mood"><span>${face}</span><p>${esc(said)}</p>${btn('swap', '🔄 Swap!', { main: 1, off: !ok })}</div>` +
          `<div class="cd-lab">Your cards</div><div class="cd-line cd-yours">${yours()
            .map(k => {
              const g = give.filter(x => x === k).length;
              return card(k, {
                data: `data-a="give" data-c="${k}"`,
                n: Q.own[k],
                cls: g ? 'cd-on' : '',
                tag: g > 1 ? '✓' + g : Q.own[k] === 1 ? 'only one' : ''
              });
            })
            .join('')}</div>`
      );
      box.querySelector('.cd-yours').scrollLeft = at;
      last = null;
      wire({
        get: t => {
          const k = t.dataset.c;
          get = get === k ? null : k;
          say();
        },
        give: t => {
          const k = t.dataset.c,
            n = give.filter(x => x === k).length;
          if (n && (n >= Q.own[k] || give.length >= 3)) give = give.filter(x => x !== k);
          else if (give.length < 3) give.push(k);
          say();
        },
        swap: () => {
          if (!swap(Q, o.role, o.set, o.day, get, give)) return;
          last = give[0];
          said = pick(dlg.list('trade.done'));
          SND.win();
          const won = get;
          get = null;
          give = [];
          save();
          view();
          look(won);
        }
      });
    };
    const say = () => {
      SND.flip();
      const m = get ? mood(get, give) : 0;
      said = !get
        ? dlg('trade.which-one')
        : !give.length
          ? dlg('trade.what-for-it')
          : m >= FAIR
            ? pick(dlg.list('trade.yes'))
            : pick(dlg.list('trade.more'));
      view();
    };
    view();
  }

  // ── Card Clash ──
  function play(o) {
    const S = {
      you: deal(mine(Q)),
      foe: foeDeck(o.role, o.set),
      n: 0,
      score: [0, 0],
      laid: null,
      seen: [],
      said: pick(dlg.list('clash.hello'))
    };
    const top = () =>
      `<div class="cd-score"><b>You</b> ${'★'.repeat(S.score[0]) || '–'} <i></i> <b>${esc(o.name)}</b> ${'★'.repeat(S.score[1]) || '–'}</div>`;
    const plus = (k, against) => power(k, against) - cardOf(k).stars;
    const view = () => {
      const f = S.foe[S.n],
        r = S.laid && clash(S.laid, f);
      shell(
        '⚔️ Card Clash',
        top() +
          `<div class="cd-table">` +
          (S.laid
            ? card(S.laid, {
                cls: (r > 0 ? 'cd-won' : r < 0 ? 'cd-beat' : '') + ' cd-turn cd-big',
                plus: plus(S.laid, f),
                data: `data-k="${S.laid}"`
              })
            : '<span class="cd cd-big cd-gap">?</span>') +
          `<span class="cd-vs">${S.laid ? (r > 0 ? '😀' : r < 0 ? '😮' : '🤝') : '⚔️'}</span>` +
          card(f, {
            cls: (S.laid ? (r < 0 ? 'cd-won' : r > 0 ? 'cd-beat' : '') : 'cd-turn') + ' cd-big',
            plus: S.laid ? plus(f, S.laid) : 0,
            data: `data-k="${f}"`
          }) +
          `</div><p class="cd-said">${esc(S.said)}</p>` +
          (S.laid
            ? `<div class="cd-row">${btn('next', '▶ Next', { main: 1 })}</div>`
            : `<div class="cd-line cd-hand">${S.you.map((k, i) => card(k, { plus: plus(k, f), data: `data-a="lay" data-n="${i}"` })).join('')}</div>`)
      );
      wire({
        lay: t => {
          S.laid = S.you.splice(+t.dataset.n, 1)[0];
          const w = clash(S.laid, f);
          S.seen.push(f);
          if (w > 0) S.score[0]++;
          else if (w < 0) S.score[1]++;
          S.said = pick(
            w > 0
              ? dlg.list('clash.you-take-it')
              : w < 0
                ? dlg.list('clash.they-take-it')
                : dlg.list('clash.level')
          );
          (w > 0 ? SND.good : w < 0 ? SND.bad : SND.flip)();
          view();
        },
        next: () => {
          S.laid = null;
          S.n++;
          if (S.n >= CLASH_N || !S.you.length) return end();
          S.said = dlg('clash.your-turn');
          view();
        },
        card: k => look(k)
      });
    };
    const end = () => {
      const [a, b] = S.score,
        won = a > b,
        day = new Date().toDateString();
      if (Q.day !== day) {
        Q.day = day;
        Q.won = {};
      }
      const prize = won && !(Q.won || {})[o.role]; // the first win over somebody each day: one of their cards
      if (won) {
        SND.win();
        if (!prize) api.addMoney(3);
      }
      save();
      shell(
        won ? '🏆 You win!' : a === b ? '🤝 A draw!' : '⚔️ Good game!',
        top() +
          `<p class="cd-said">${esc(won ? (prize ? dlg('clash.choose-a-card') : dlg('clash.three-pennies', { coins: Money.say(3) })) : a === b ? dlg('clash.a-draw') : dlg('clash.lost'))}</p>` +
          (prize
            ? `<div class="cd-grid cd-few">${S.seen.map(k => card(k, { data: `data-k="${k}"`, tag: Q.own[k] ? '' : 'NEW!' })).join('')}</div>`
            : ''),
        prize ? '' : btn('again', '⚔️ Play again', { main: 1 }) + btn('close', '👋 Bye!')
      );
      wire({
        again: () => play(o),
        card: k => {
          Q.won[o.role] = 1;
          add(Q, k);
          save();
          SND.rare();
          shell(
            '🏆 It’s yours!',
            `<div class="cd-few cd-grid">${card(k, { cls: 'cd-turn cd-huge' })}</div>`,
            btn('again', '⚔️ Play again', { main: 1 }) + btn('close', '👋 Bye!')
          );
          wire({ again: () => play(o) });
        }
      });
    };
    view();
  }

  // open over the map. view: album | shop | trade | play | pack; o: {role, name, set, said}. Resolves on closing
  async function open(a, view, o = {}) {
    if (box) return;
    api = a;
    api.hold(true);
    try {
      await load();
    } catch (e) {
      api.hold(false);
      api.toast("The cards won't come out of their box. Try again in a moment.");
      return;
    }
    Q = ready(api.quest('cards'));
    o.day = api.elapsed() / 1440;
    box = document.createElement('div');
    box.className = 'cd-screen';
    document.getElementById('explore-screen').appendChild(box);
    const closed = new Promise(res => (done = res));
    const go = () => ({ album, shop, trade, play, pack: () => packScreen(album) })[view](o);
    if (count(Q)) go();
    else packScreen(go, { starter: true, set: 'Wrenford' });
    return closed;
  }
  root.Cards = Object.assign(RULES, {
    load,
    art,
    open,
    close,
    isOpen: () => !!box,
    // a pack won or found: no need for the cards to be open
    give: (a, n = 1) => {
      const q = a.quest('cards');
      if (!q.own) Object.assign(q, { own: {}, packs: 0, npc: {}, salt: Math.floor(Math.random() * 1e9) });
      q.packs = (q.packs || 0) + n;
      a.save();
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
