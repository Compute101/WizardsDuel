// When the AI plays a signature spell, and the combos it knows.

// Soak minions (Valdris's skeletons): the signature spell that raises them, and how many stand
function guardSpell(who) {
  return sigSpells(who, 'protect').find(
    sp => sp.el.effect && sp.el.effect.type === 'minion' && sp.el.effect.soak
  );
}

function guardCount(st) {
  return effectsOf(st, 'minion').filter(m => m.soak).length;
}

// Screen running thin: at or below half the cap (Valdris: 2 of 5; Daveron's graveguard: 1 of 3)
function guardLow(who) {
  const sp = guardSpell(who);
  return !!sp && guardCount(gs[who]) <= Math.floor(sp.el.effect.max / 2);
}

// A lasting spell the AI couldn't keep up out of its income is a waste of mana (spellUpkeep). A minion
// top-up adds no upkeep (one summoning is one upkeep).
// Is this signature a lasting spell (it costs upkeep while it's in play)?
function keptSpell(sp) {
  const el = sp.el;
  return !!(
    SPELL_UPKEEP &&
    (el.kind === 'buff' || el.kind === 'curse') &&
    el.effect &&
    el.effect.type !== 'gate' &&
    el.effect.type !== 'control'
  );
}

function canKeepUp(who, sp) {
  const el = sp.el;
  if (
    !SPELL_UPKEEP ||
    !(el.kind === 'buff' || el.kind === 'curse') ||
    !el.effect ||
    el.effect.type === 'gate' ||
    el.effect.type === 'control'
  )
    return true;
  if (el.effect.type === 'minion' && effectsOf(gs[who], 'minion').some(e => e.id === sp.id && e.upkeep))
    return true;
  return upkeepLoad(who) + SPELL_UPKEEP <= elemIncome(who) - skinsCastBy(who).length * SKIN_UPKEEP;
}

// Would casting this signature spell do anything useful right now?
function aiSigSensible(who, sp, tgt = weakestFoe(who)) {
  const st = gs[who],
    ts = gs[tgt],
    el = sp.el;
  const active = (s, id) => (s.effects || []).some(e => e.id === id);
  if (!canKeepUp(who, sp)) return false;
  if (el.kind === 'buff' && el.effect.type === 'rootsong') return false; // aiRootsong decides
  if (el.kind === 'buff' && el.effect.type === 'veil')
    return !active(st, sp.id) && alliesOf(who).length > 0 && foesOf(who).length > 0; // nobody else to look at: wasted
  if (el.kind === 'buff') return el.effect.type === 'minion' || !active(st, sp.id);
  if (el.kind === 'curse')
    return (
      !(VANISH_STOPS_CURSES && isVanished(tgt)) &&
      !active(ts, sp.id) &&
      !(el.effect.type === 'lock' && catLocked(tgt, el.effect.cat)) &&
      // Control on a foe it can't hold even from the highest ring she knows is wasted
      !(el.effect.type === 'control' && controlResist(tgt) >= (((seatCfg(who) || {}).known || {}).rings || 3))
    );
  if (el.kind === 'instant') {
    const a = el.action;
    if (a.type === 'heal') return st.hp < st.maxHp * 0.7;
    // Hurt it heals; healthy it empowers the next strike, which is only worth it without a boost already
    if (a.type === 'tonic') return st.hp < st.maxHp * TONIC_HURT || !effectsOf(st, 'empower').length;
    if (a.type === 'bloodpact') return st.mana < 6 && st.hp > st.maxHp * 0.5;
    if (a.type === 'rewind') return (st.lastRoundLoss || 0) >= 10;
    if (a.type === 'cleanse') return cleansableCurses(st).length > 0;
    if (a.type === 'siphon') return ts.mana >= 3 && st.mana <= MAX_MANA - (a.amt || 3); // pointless at the mana cap: the stolen mana would spill
  }
  return true;
}

// Combo lines for a kit built around Vanish (every strike at him misses while it lasts): Ponder's.
// Vanish only stops strikes. Curses still land, ticks still bite and a Dispel strips it, so the AI plays
// it as a window to do the things that would otherwise cost him a free hit:
//  · not Vanished, with a lasting curse on and a foe who can strike: Vanish (middle ring or better, so it
//    lasts into next round), then cleanse under it
//  · Vanished: cleanse lasting curses; raise Blink's ward over the Vanish when a foe could dispel it (the
//    ward takes the dispel); siphon a foe who has saved up; or rest. Never strike (it reveals him).
//  · a foe with a strike boost up (Empower, Infernal Mantle, Frenzy, Weave): Vanish before it lands
// The lines in use (null: every one). Sim, Ponder's whole roster, both seats, 200 games a foe, curse timers on,
// Vanish taking dispels: none 38.3%; vanishBoost + strikeLast 42.7%; + cleanseUnder 42.9% (neutral, kept: it's
// what Vanish is for). Tried and left out: blinkOver −3.6, vanishToCleanse −2.2, siphonUnder −1.5, restUnder −0.6,
// strikeAny (worse than strikeLast), a siphon timed to deny the foe's best spell (−8.5: he does nothing else),
// siphoning only a foe with 6+ mana (−3.6).
let COMBO_LINES = ['cleanseUnder', 'vanishBoost', 'strikeLast'];

function aiComboPick(who, tgt) {
  const on = n => !COMBO_LINES || COMBO_LINES.includes(n);
  const me = gs[who],
    opp = gs[tgt];
  const vanishSp = sigSpells(who, 'protect').find(
    sp => sp.el.effect && sp.el.effect.type === 'absorbNext' && sp.el.effect.keep
  );
  if (!vanishSp) return null;
  const blinkSp = sigSpells(who, 'protect').find(sp => sp.el.effect && sp.el.effect.type === 'dodge');
  const siphonSp = sigSpells(who, 'dispel').find(sp => sp.el.action && sp.el.action.type === 'siphon');
  const ok = _rng() < 0.9;
  const canSig = (sp, tier) => sp && elemCanPick(who, sp.el.cat) && !sigBlocked(who, sp, tier);
  const bestTier = (sp, lo) => [3, 2, 1].find(t => t >= lo && canSig(sp, t));
  const sig = (sp, tier) => ({
    type: 'el',
    cat: sp.el.cat,
    elem: sp.el.elem,
    tier,
    sig: sp.id,
    target: tgt,
    ok
  });
  const foes = foesOf(who);
  const foeCanStrike = foes.some(f => gs[f].mana >= elemCost(f, 'damage', 2));
  const foeCanDispel = foes.some(f => gs[f].mana >= elemCost(f, 'dispel', 1));
  const foeBoost = foes.some(f => gs[f].effects.some(e => ['empower', 'frenzy', 'weave'].includes(e.type)));
  // Curses worth a turn: lasting ones, or with a round or more still to run
  const lasting = cleansableCurses(me).filter(e => e.rounds == null || e.rounds >= 2);
  const harm = lasting.reduce((a, e) => a + (CURSE_HARM[e.type] || 1), 0);
  const cleanse = () => {
    if (!elemCanPick(who, 'dispel')) return null;
    let tier = Math.min(3, lasting.length);
    while (tier > 1 && elemCost(who, 'dispel', tier) > me.mana) tier--;
    return canCleanse(who, tier)
      ? { type: 'el', cat: 'dispel', elem: slotOf(who, 'cleanse'), tier, self: true, target: who, ok }
      : null;
  };
  if (effectsOf(me, 'absorbNext').some(e => e.keep)) {
    const c = harm >= 2 && cleanse();
    if (on('cleanseUnder') && c && _rng() < 0.85) return c;
    const bt = blinkSp && bestTier(blinkSp, 1);
    if (on('blinkOver') && bt && !hasWard(me) && foeCanDispel && _rng() < 0.5) return sig(blinkSp, bt);
    const st = siphonSp && opp.mana >= 3 && bestTier(siphonSp, 1);
    if (on('siphonUnder') && st && _rng() < 0.6) return sig(siphonSp, Math.min(2, st));
    if (
      on('restUnder') &&
      canMeditate(who) &&
      meditateGain(who) > 0 &&
      !effectsOf(me, 'candle').length &&
      me.mana < 8 &&
      _rng() < 0.5
    )
      return { type: 'el', cat: 'meditate', ok: true };
    return null;
  }
  const vt = bestTier(vanishSp, 2);
  if (!vt) return null;
  const vtier = Math.min(2, vt); // the middle ring is enough to cleanse under; keep the rest for the Cleanse
  if (on('vanishToCleanse') && harm >= 2 && foeCanStrike && _rng() < 0.7) return sig(vanishSp, vtier);
  if (on('vanishBoost') && foeBoost && _rng() < 0.6) return sig(vanishSp, vtier);
  return null;
}

// Enthral's call: read the foe's next pick from the same pressures that steer the AI's own picks.
// Easy guesses at random; Normal leans toward the likeliest pick without becoming predictable.
function aiEnthralCall(who, tgt, smart) {
  if (!smart) return ENTHRAL_CALLS[Math.floor(_rng() * ENTHRAL_CALLS.length)];
  const me = gs[who],
    ts = gs[tgt];
  const w = { damage: 1.0, protect: 0.55, dispel: 0.15 };
  if (hasWard(me)) {
    w.dispel += 1.5;
    w.damage = 0.5;
  } else if (buffsOf(me).length) w.dispel += 0.9;
  if (cleansableCurses(ts).length) w.dispel += 0.5;
  if (ts.effects.some(e => e.type === 'empower' || e.type === 'frenzy' || e.type === 'weave'))
    w.damage += 0.9;
  if (hasWard(ts) && ts.shieldHp >= 15) w.protect = 0.2;
  else {
    if (me.mana + elemIncome(who) >= elemCost(who, 'damage', 2)) w.protect += 0.35;
    if (ts.hp < ts.maxHp * 0.35) w.protect += 0.35;
  }
  // Habits: what they've cast most this duel
  const casts = ENTHRAL_CALLS.reduce((a, c) => a + (ts.catCounts[c] || 0), 0);
  if (casts)
    ENTHRAL_CALLS.forEach(c => {
      w[c] *= 0.5 + (1.5 * (ts.catCounts[c] || 0)) / casts;
    });
  ENTHRAL_CALLS.forEach(c => {
    w[c] = catLocked(tgt, c) ? 0 : Math.pow(w[c] / (1 + spellbindExtra(tgt, c) / 4), 2);
  });
  // A companion (Thessaly) reads the foe too: what would it pick in its shoes? (enthralRead)
  const read = seatCfg(who).comp ? enthralRead(tgt) : null;
  if (read) {
    const sum = ENTHRAL_CALLS.reduce((a, c) => a + w[c], 0) || 1;
    ENTHRAL_CALLS.forEach(c => {
      w[c] = catLocked(tgt, c)
        ? 0
        : Math.pow(ENTHRAL_READ.mix * read[c] + (1 - ENTHRAL_READ.mix) * (w[c] / sum), 2);
    });
  }
  let r = _rng() * ENTHRAL_CALLS.reduce((a, c) => a + w[c], 0);
  return ENTHRAL_CALLS.find(c => (r -= w[c]) <= 0) || 'damage';
}

// Enthral's read (companions only, so duel balance is untouched): put herself in the foe's shoes and ask its
// own AI what it would pick, ENTHRAL_READ.samples times (the AI is weighted-random, so the share of each
// category is how obvious it is), then blend that with the pressures above (`mix` of the read). Thessaly's
// toolbox against wizards she can't Control: the user asked for the AI to see the obvious choice and counter it.
// Returns the share of each call, or null when nothing it would pick can be called (meditating, passing).
const ENTHRAL_READ = { samples: 8, mix: 0.6 };
let enthralReading = false;

function enthralRead(tgt) {
  if (enthralReading || !gs[tgt]) return null;
  enthralReading = true;
  const n = { damage: 0, protect: 0, dispel: 0 };
  let seen = 0;
  try {
    for (let i = 0; i < ENTHRAL_READ.samples; i++) {
      const p = isFighter(tgt) ? fighterAIChoose(tgt) : elemAIChooseCore(tgt);
      if (p && n[p.cat] != null) {
        n[p.cat]++;
        seen++;
      }
    }
  } catch (e) {
    seen = 0;
  } finally {
    enthralReading = false;
  }
  if (!seen) return null;
  ENTHRAL_CALLS.forEach(c => (n[c] /= seen));
  return n;
}

// Thessaly's Control (an Explore companion's ability, `compSpells` in characters.json): for the round after it
// lands, the foe's pick is hers. Inner ring (grip 1): it stands idle. Middle: it swings at the weakest of its own
// side. Outer: a wizard turns a Damage spell of its own on them (its mana, its middle ring), if it can, else it
// swings. Alone, with nobody of its own to turn on, it stands idle. Any seat's pick goes through here first.
// Thessaly's tricks are for ordinary people (the user's brief: strong early, tailing off late). A seasoned
// fighter (Elite or Champion) has heard the song before: it takes a ring off its grip (CONTROL_RESIST). Grip 0
// does nothing. Wizards and Echoes aren't resisted by ring any more: like her Veil, mage sight (mageSightOf)
// is rolled when the song lands, and a foe that sees through it shrugs it off whole (executeSignature).
// how much more readily she takes up the Protection wheel for Siren's Veil, per foe that aimed at her last round
const AI_VEIL = { aimed: 0.6 };
const CONTROL_RESIST = { seasoned: 1, wizard: 0, echo: 0 };

function controlResist(who) {
  const cfg = seatCfg(who) || {};
  let r = 0;
  if (!isFighter(who)) r += CONTROL_RESIST.wizard;
  else if ((cfg.level || 0) >= 2) r += CONTROL_RESIST.seasoned;
  if (cfg.trait === 'echo') r += CONTROL_RESIST.echo;
  return r;
}

function controlOf(who) {
  return gs && gs[who] && effectsOf(gs[who], 'control')[0];
}

function controlledPick(who) {
  const c = controlOf(who);
  if (!c) return null;
  const grip = (c.grip || 2) - controlResist(who);
  if (grip < 1) return null; // it shrugs her off
  const idle = { type: 'el', cat: 'pass', ok: true, controlled: true, target: who };
  const mates = alliesOf(who).filter(w => !inGate(w) && !isVanished(w));
  if (grip < 2 || !mates.length) return idle;
  const tgt = mates.reduce((a, b) => (gs[a].hp <= gs[b].hp ? a : b));
  if (grip >= 3 && !isFighter(who)) {
    const elem = ELEMENTS.map(e => e.id).find(
      e => plainOk(who, 'damage', e, 2) && elemCost(who, 'damage', 2, e) <= gs[who].mana
    );
    if (elem) return { type: 'el', cat: 'damage', elem, tier: 2, ok: true, target: tgt, controlled: true };
  }
  return { type: 'el', cat: 'damage', act: 'attack', target: tgt, ok: true, controlled: true };
}

// Rootsong (Sylvara's): sung when it would do her side enough good: the HP it could give back, of what it can
const AI_ROOTSONG = { worth: 0.55, odds: 0.7 };

function aiRootsong(who, pick) {
  const sp = sigSpells(who, 'protect').find(s => s.el.effect && s.el.effect.type === 'rootsong');
  if (!sp || effectsOf(gs[who], 'rootsong').length || !elemCanPick(who, 'protect') || !canKeepUp(who, sp))
    return pick;
  const tier = [2, 3, 1].find(t => !sigBlocked(who, sp, t));
  if (!tier) return pick;
  const e = sigAtTier(sp, tier).effect,
    each = e.perRound * e.rounds;
  const side = [who].concat(alliesOf(who)).filter(w => gs[w] && !gs[w].out);
  const good = side.reduce((a, w) => a + Math.min(each, gs[w].maxHp - gs[w].hp), 0);
  if (side.length < 2 || good < each * Math.max(2, side.length * AI_ROOTSONG.worth)) return pick;
  if (_rng() >= AI_ROOTSONG.odds) return pick;
  return {
    type: 'el',
    cat: 'protect',
    elem: sp.el.elem,
    tier,
    sig: sp.id,
    target: weakestFoe(who) || foesOf(who)[0],
    ok: pick && pick.ok != null && !pick.act ? pick.ok : _rng() < 0.9
  };
}

// Clemency's Tide (Wil / Nell's): a cursed friend (themselves included) gets washed clean and warded,
// most often when the pick was a Cleanse anyway or two curses are on; otherwise it stays a strike
const AI_TIDE = { friend: 0.6, cleanseSwap: 0.9 };

function aiTide(who, pick) {
  const sp = sigSpells(who, 'dispel').find(s => s.el.kind === 'tide');
  if (!sp || !elemCanPick(who, 'dispel')) return pick;
  const tier = [3, 2, 1].find(t => !sigBlocked(who, sp, t));
  if (!tier) return pick;
  const friends = [who].concat(alliesOf(who)).filter(w => gs[w] && !gs[w].out);
  const worst = friends
    .map(w => ({ w, n: cursesOf(gs[w]).length }))
    .filter(f => f.n > 0)
    .sort((a, b) => b.n - a.n)[0];
  if (!worst) return pick;
  const wasCleanse = pick && pick.cat === 'dispel' && pick.self;
  const odds = wasCleanse ? AI_TIDE.cleanseSwap : worst.n >= 2 ? AI_TIDE.friend : AI_TIDE.friend / 3;
  if (_rng() >= odds) return pick;
  const foe = weakestFoe(who) || foesOf(who)[0];
  return {
    type: 'el',
    cat: 'dispel',
    elem: 'water',
    tier,
    sig: sp.id,
    ally: worst.w,
    target: foe,
    ok: pick && pick.ok != null && !pick.act ? pick.ok : _rng() < 0.9
  };
}
