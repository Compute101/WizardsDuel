// Fights that start in Explore, fought on the battle screen: their seats, and wounds that carry.

// ── EXPLORE BATTLES: a fight on the map (js/explore.js) played here, then back to the map ──
// foes: [{key, level}] fighters (Echoes); hp: the wizard's HP coming in (wounds carry between fights);
// onEnd(won, lowestHp) is called when the player leaves the result screen.
let exploreFight = null;

// allies: [{key, level, hp, name}] fighters on your side (rescued gleaners), seated while there's room
// (4 seats in all); a foe with wizard:true is a roster wizard leading a rival party. text: {win, lose}.
// bind (the Stoneheart Delve): {by, runes:{rune, silverrune}, silver:[foe keys needing a silver rune],
// never:[keys he can't bind now], cost:{key: runes}}:
// while the `by` wizard (Durin) stands on your side, an Echo foe worn to half its HP or less is bound
// instead of fought on (one a round, a rune each; exploreBind), and onEnd's info lists `bound`.
// easy:true (a little explorer, a profile under 8): spells cast with a tap (no glyph minigame, kidCast),
// foes at half strength and the easy AI for this fight only.
// calm (Anvilmoot's King Badgers, js/explore_badgers.js): {fav} — the foe is a badger to calm, not fight
// (BADGER_CALM): its HP is its fury, and it's won when that's gone.
function startExploreBattle({
  wizKey,
  foes,
  onEnd,
  hp,
  allies,
  text,
  arena,
  fists,
  easy,
  bind,
  calm,
  spar,
  belt,
  onDrink,
  heals,
  manaDraughts,
  onMana,
  elixirs,
  onElixirs,
  vials,
  onVial,
  onPoison
}) {
  survival = null;
  encounterPending = false;
  if (easy == null) easy = !!(window.Explore && Explore.kid && Explore.kid()); // a little explorer's fight
  if (easy)
    foes = foes.map(f =>
      f.wizard
        ? Object.assign({}, f, { hp: Math.round((f.hp || defOf(f.key).hp) * EASY_FOE_HP) })
        : Object.assign({}, f, { level: 0, hpMul: (f.hpMul || 1) * EASY_FOE_HP, bare: true })
    );
  const seats = exploreSeats({
      wizKey,
      foes,
      hp,
      allies,
      fists,
      carry: !spar && !easy,
      belt,
      onDrink,
      heals,
      manaDraughts,
      onMana,
      elixirs,
      onElixirs,
      vials,
      onVial,
      onPoison
    }),
    allyList = seats.filter(x => x.team === 'A').slice(1);
  exploreFight = {
    onEnd,
    foes,
    easy: !!easy,
    aiWas: aiDifficulty,
    low: Infinity,
    allies: allyList.length,
    text: text || {},
    arena: arena || null,
    bind: bind
      ? Object.assign({}, bind, { runes: Object.assign({}, bind.runes), used: {}, bound: [] })
      : null,
    calm: calm || null
  };
  arenaFor(p2Key); // start loading the backdrop now (Explore preloads it on entering the map)
  multiMode = true;
  trainingMode = false;
  twoPlayerMode = false;
  if (window.Profiles && Profiles.setSeats) Profiles.setSeats({});
  if (easy) aiDifficulty = 'easy';
  startMultiBattle(seats);
}

const EASY_FOE_HP = 0.5;
// a little explorer's cast: no minigame, it always goes off
const kidCast = () => !!(exploreFight && exploreFight.easy);

// A companion you lead in a field battle casts with no minigame: their level and the spell's ring decide
// whether it lands, and how well (fieldHooks.ledCast → {ok, tier}, or null for a caster who weaves it
// themselves). A lower ring than asked is a spell partly woven (mgLanded, read by mgTakeTier); `whole`: a
// spell with no lower ring (a skin) lands whole or not at all.
// `info`: the spell's element and mastery key ({elem, mk}), for a companion's odds (castChance there).
function ledCast(who, tier, commit, whole, info) {
  const r = fieldHooks && fieldHooks.ledCast ? fieldHooks.ledCast(who, tier || 2, info) : null;
  if (!r) return false;
  const ok = !!r.ok && (!whole || r.tier >= (tier || 2));
  mgLanded = ok && !whole && r.tier < tier ? r.tier : null;
  commit(ok);
  return true;
}

// The seats of an Explore fight (also used by the Moriquende's duel sim, tools/forest_duel_sim.js):
// you, then up to three foes, then allies in whatever seats are left. A fighter foe can carry `level`
// (SURVIVAL_LEVELS), `hpMul` (a seat standing for a bigger band) and `hp` (where it starts).
// One seat's character, shared by the battle screen (exploreSeats) and the battlescape (js/field_battle.js,
// FB.start), so a fighter looks and counts the same on both: a fighter's `level`, `name`, `hpMul`,
// `spriteHeight`, `sprite` / `face` (someone else's clothes), the fat Bulldogs; a wizard's `known` and `name`.
function exploreFighterCfg(f) {
  // someone new rolls their techniques now; `basics` / `tech`: someone who has theirs
  const cfg = trainedCfg(f.key, f.level || 0, f.bare ? [] : f.basics || basicsFor(f.key), f.tech);
  if (f.spent) cfg.spent = true; // Endurance or Grit, used since they last rested
  if (f.name) cfg.name = f.name.toUpperCase();
  // `bare`: out of armour and with no weapon worth the name (a brawl with fists, a little explorer's fight)
  if (f.bare) {
    delete cfg.armour;
    delete cfg.techs;
    cfg.phys = { atk: cfg.phys.atk };
  }
  if (f.armourBroken) cfg.armourBroken = true; // it broke in an earlier fight, and no smith has seen it
  if (f.hpMul && f.hpMul !== 1) cfg.hp = Math.round(cfg.hp * f.hpMul);
  if (f.venom) cfg.venom = true; // poisoned blades (a road's goblins, some highwaymen): their blows bleed (POISON)
  if (f.fav) cfg.fav = f.fav; // the Spine King's favourite element (SPINE_KING)
  if (f.spriteHeight) cfg.spriteHeight = f.spriteHeight; // a dwarf warrior stands at a dwarf's height
  if (f.sprite) Object.assign(cfg, { sprite: f.sprite, face: f.face || cfg.face }); // a fighter's numbers in someone else's clothes
  // fat Bulldogs (by request): about half the University's Bulldogs are fat in battle too. A halberdier
  // Bulldog gets the fat halberdier's own sprite and face; any other kind is stretched a little (1.3x at most)
  if (/^bulldog /i.test(f.name || '') && Math.random() < 0.5) {
    if (f.key === 'halberdier')
      Object.assign(cfg, {
        sprite: 'sprites/halberdier_fat.png',
        face: 'portraits/small/halberdier_fat.jpg'
      });
    else cfg.spriteWidth = 1.2 + Math.random() * 0.1;
  }
  return cfg;
}

// a wizard can hold back (a University spar): `known` limits their wheel as it limits the hero's (the
// University Year's partner fights beside you the same way); undefined = the roster wizard as they are
// `grow`: a companion's level (SURVIVAL_LEVELS), which adds to their HP as it does a fighter's
function exploreWizardCfg(f) {
  if (!(f.known || f.name || f.grow)) return undefined;
  const base = defOf(f.key),
    cfg = Object.assign(
      {},
      base,
      f.known ? { known: f.known } : {},
      f.name ? { name: f.name.toUpperCase() } : {}
    );
  // a companion knows only the signatures it has learnt (known.sigs, docs/companion-growth-design.md):
  // the others leave the wheel, so their sectors cast the plain spell
  // `compSpells` (characters.json) are abilities only an Explore companion has, never in a duel: Thessaly's
  // Control. A companion (comp) can know them too.
  // a companion's own hide (`compSkin`: Thessaly's Timberhide), in place of the duel's
  if (f.comp) {
    cfg.comp = true;
    if (base.compSkin) cfg.skin = base.compSkin;
    // her guards as a companion's (`compGuards`): hardier than the duel's, whose wounds carry from fight to fight
    if (base.compGuards && base.bodyguards)
      cfg.bodyguards = Object.assign({}, base.bodyguards, base.compGuards);
  }
  if (f.known && f.known.sigs)
    cfg.spells = (base.spells || [])
      .concat(f.comp ? base.compSpells || [] : [])
      .filter(s => !s.el || f.known.sigs.includes(s.id));
  // Thessaly's bodyguards go everywhere with her, as a companion too: their wounds carry from fight to fight
  // (`guards` on her party entry → cfg.guardHp, addStartingMinions) and they never die, so her HP stays the duel's (scaled for them). `compGrow` (characters.json) scales what
  // a level adds to a companion's HP: Thessaly's 0.5, as her guards never grow (the user: strong early, tailing
  // off late)
  const lv = f.grow && SURVIVAL_LEVELS[Math.min(SURVIVAL_LEVELS.length - 1, f.grow)];
  if (lv && base.hp)
    cfg.hp = Math.round(base.hp * (1 + (lv.hp - 1) * (base.compGrow == null ? 1 : base.compGrow)));
  if (f.guards && base.bodyguards) cfg.guardHp = f.guards.slice(); // their wounds from the last fight
  return cfg;
}

// ── Wizards in the main game (the user's rule): with a party of six, wizards fight beside soldiers, Echoes
// and orcs, so in every Explore fight (and the Arena, the sims built on exploreSeats) a wizard has
// MAIN_WIZ_HP of their duel HP: the hero, wizard companions and wizard foes alike, Explore's own duels too.
// Fighters are untouched, and so is the Duel menu's game outside Explore (Arcade, 2 Player, Survival...),
// which never builds its seats here. Explore's own HP bars read mainWizHp too (maxHp / allyMax).
const MAIN_WIZ_HP = 0.75;
const mainWizHp = hp => Math.max(1, Math.round(hp * MAIN_WIZ_HP));
window.mainWizHp = mainWizHp;

// a seat's character with the main game's wizard HP (a fighter's as it is)
function mainCfg(key, cfg) {
  if (FIGHTER_DEFS[key]) return cfg;
  const c = Object.assign({}, cfg || defOf(key));
  if (c.hp) c.hp = mainWizHp(c.hp);
  return c;
}

// fists:true (the Boxing Club, a Town v Gown brawl): the hero fights with the Actions alone
const FISTS_KNOWN = { glyphs: [], elems: [], cats: [], rings: 1, skin: false };

// what a seat carries besides draughts: mana draughts and the elixirs it drank before the fight
function beltExtras(u) {
  const o = {};
  if (u.manaDraughts) Object.assign(o, { manaDraughts: u.manaDraughts, onMana: u.onMana });
  if (u.elixirs && u.elixirs.length) Object.assign(o, { elixirs: u.elixirs, onElixirs: u.onElixirs });
  if (u.vials && u.vials.length) Object.assign(o, { vials: u.vials, onVial: u.onVial });
  if (u.onPoison) o.onPoison = u.onPoison;
  return o;
}

function fistsCfg(key) {
  return Object.assign({}, defOf(key), { known: FISTS_KNOWN });
}

// The seats of an Explore fight (also used by the Moriquende's duel sim, tools/forest_duel_sim.js):
// you, then up to three foes, then allies in whatever seats are left. A fighter foe can carry `level`
// (SURVIVAL_LEVELS), `hpMul` (a seat standing for a bigger band) and `hp` (where it starts).
// carry: you and your allies keep your wounds after the fight (healing in it is temporary, below); a spar
// (spar:true) and a little explorer's fight (easy) don't.
function exploreSeats({
  wizKey,
  foes,
  hp,
  allies,
  fists,
  human = true,
  carry = true,
  belt,
  onDrink,
  heals,
  manaDraughts,
  onMana,
  elixirs,
  onElixirs,
  vials,
  onVial,
  onPoison
}) {
  const seen = {},
    count = k => foes.filter(f => f.key === k).length;
  const fighterSeat = (f, team) => {
    const cfg = exploreFighterCfg(f);
    seen[f.key] = (seen[f.key] || 0) + 1;
    if (!f.name && count(f.key) > 1) cfg.name += ' ' + ['I', 'II', 'III', 'IV'][seen[f.key] - 1];
    return { key: f.key, cfg, human: false, team, hp: f.hp };
  };
  const wizSeat = (f, team) => ({
    key: f.key,
    human: false,
    team: team || 'B',
    hp: f.hp,
    cfg: mainCfg(f.key, exploreWizardCfg(f))
  });
  const foeSeats = foes.slice(0, 3).map(f => (f.wizard ? wizSeat(f, 'B') : fighterSeat(f, 'B')));
  const room = Math.max(0, 3 - foeSeats.length),
    allyList = (allies || []).slice(0, room);
  const me = { key: wizKey, human, team: 'A', hp, cfg: mainCfg(wizKey, fists ? fistsCfg(wizKey) : null) };
  me.carry = carry;
  // a belt of draughts (Explore's belts, BELT below): only in a fight whose wounds carry
  if (carry && belt) Object.assign(me, { belt, onDrink, heals });
  // and mana draughts and elixirs drunk before the fight: likewise only where it carries (never a spar)
  if (carry)
    Object.assign(me, beltExtras({ manaDraughts, onMana, elixirs, onElixirs, vials, onVial, onPoison }));
  return [me].concat(
    allyList.map(a =>
      Object.assign(
        a.wizard ? wizSeat(a, 'A') : fighterSeat(a, 'A'),
        { carry },
        carry && a.belt ? { belt: a.belt, onDrink: a.onDrink, heals: a.heals } : {},
        carry ? beltExtras(a) : {}
      )
    ),
    foeSeats
  );
}

// ── Temporary healing (the user's rule, every fight whose wounds carry: Explore's, on the battle screen or
// the battlescape). Each carrying seat's lowHp is the lowest it has fallen to this fight; HP above it is
// temporary: drawn in its own shade on the HP bars (tempHp), taken first by any damage (so the low only
// falls once it's gone), and gone when the fight ends (settleLows puts everyone back to their low).
function carriesWounds(w) {
  const st = seatSetup && seatSetup.find(x => x.who === w);
  return !!(exploreFight && st && st.carry);
}

function trackLows() {
  if (!exploreFight || !gs) return;
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (!st || !carriesWounds(w)) return;
    if (st.lowHp == null) st.lowHp = st.hp;
    else if (st.hp < st.lowHp) st.lowHp = Math.max(0, st.hp);
  });
}

function tempHp(w) {
  const st = gs && gs[w];
  return st && st.lowHp != null && carriesWounds(w) && !st.out ? Math.max(0, st.hp - st.lowHp) : 0;
}

// the fight is over: the temporary HP fades (survivors only; the fallen are down anyway)
function settleLows() {
  trackLows();
  PLAYERS.forEach(w => {
    const st = gs[w];
    if (st && st.lowHp != null && carriesWounds(w) && st.hp > 0) st.hp = Math.max(1, st.lowHp);
  });
}

window.startExploreBattle = startExploreBattle;
// Durin's binding in a Delve fight: once a round, an Echo foe at half its HP or less, while he stands
// what he can bind: Echoes and elementals, and anyone the fight names (`also`: Kael Ironvein)
const bindable = (B, w) => seatCfg(w).trait === 'echo' || (B.also || []).includes(seatKey(w));

function exploreBind() {
  const B = exploreFight && exploreFight.bind;
  if (!B || gs.bindRound === gs.round) return;
  const me = seatTeam('p1');
  const by = PLAYERS.find(
    w => gs[w] && !gs[w].out && gs[w].hp > 0 && seatTeam(w) === me && seatKey(w) === B.by
  );
  if (!by) return;
  const foes = PLAYERS.filter(w => gs[w] && seatTeam(w) !== me);
  for (let i = 0; i < foes.length; i++) {
    const w = foes[i],
      st = gs[w];
    if (st.out || st.hp <= 0 || st.hp > st.maxHp / 2 || !bindable(B, w)) continue;
    // `never`: foes he can't bind this time (the Mountain's Heart, until its ring is engraved); `cost`: runes each
    if ((B.never || []).includes(seatKey(w))) continue;
    const rune = (B.silver || []).includes(seatKey(w)) ? 'silverrune' : 'rune',
      cost = (B.cost && B.cost[seatKey(w)]) || 1;
    if (!(B.runes[rune] >= cost)) continue;
    B.runes[rune] -= cost;
    B.used[rune] = (B.used[rune] || 0) + cost;
    B.bound.push(i);
    gs.bindRound = gs.round;
    st.hp = 0;
    st.bound = true;
    addFloat(seatX(w), bH * 0.22, '✨ Bound by ' + seatCfg(by).name + '!', '#ffe28a', 15);
    if (!simMode)
      vfxRing(seatX(w), wizFeetY(), ['#ffe28a', '#fff2b0', '#e2b84c'], 26, {
        r: 0.1,
        ry: 0.03,
        spd: 0.5,
        lift: -0.4,
        out: false,
        noGrav: true,
        dec: 0.012
      });
    return;
  }
}
