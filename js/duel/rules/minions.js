// Minions as bodies: their stances, standing guard, and striking one.

// ── MINIONS AS BODIES (Phase 3) ──
// A body is a summoned creature that stands on the field: a minion with soak HP (skeletons, graveguard,
// Fathom, the Bone Totem). Weizan's blades and Mirel's simulacra are spectral: they always strike and never
// guard, and nobody can aim at them. Each wizard sets a free stance for their bodies (st.minionStance,
// MINION_STANCE_DEFAULT): {mode:'attack'} — they strike at round end and shield no one; {mode:'guard', ward}
// — they stand in front of `ward` (their master, or an ally in team games), intercepting every hit on them
// (magic and physical) before any ward, and don't strike. Strikes, Attacks and Grapples can be aimed at one
// body (action.minion = its uid): the hit lands on it alone, with no ward and no riders.
const MINION_NAMES = {
  skeleton: 'Skeleton',
  totem: 'Bone Totem',
  shark: 'Fathom',
  guard: 'Bodyguard',
  thornling: 'Thornling'
};

const MINION_STANCE_DEFAULT = 'guard';
let MINION_BRACE = 0.5; // a guarding body loses this share of each hit it intercepts (they brace behind their shields)
let minionUid = 0;

function isBody(m) {
  return !!m.soak;
}

function bodiesOf(st) {
  return effectsOf(st, 'minion').filter(isBody);
}

function minionName(m) {
  return m.look === 2 ? 'Graveguard' : MINION_NAMES[m.minion] || m.name || 'Minion';
}

function stanceOf(w) {
  const s = gs[w].minionStance;
  return s && s.mode ? s : { mode: MINION_STANCE_DEFAULT, ward: w };
}

// The seats whose bodies are guarding tgt this moment (their own or an ally's)
function guardingFor(tgt) {
  return activeSeats().filter(o => {
    const s = stanceOf(o);
    return s.mode === 'guard' && (s.ward || o) === tgt && bodiesOf(gs[o]).length;
  });
}

// Where a wizard's bodies stand: in front of them, toward the foes (for effects aimed at a minion)
function minionPos(owner) {
  const dir = seatFacesRight(owner) ? 1 : -1;
  return { x: seatX(owner) + dir * wizSize(owner) * 0.55, y: wizFeetY() - wizSize(owner) * 0.3 };
}

// Bodies that fall: off the field; Soul Tithe charges whoever killed them (dmgSource)
function minionsFall(owner, dead) {
  const os = gs[owner];
  os.effects = os.effects.filter(e => !dead.includes(e));
  syncMinionVisuals(os);
  VFX.minionFall(seatX(owner), dead.length);
  const killer = dmgSource;
  if (killer && killer !== owner && gs[killer]) {
    const n =
      effectsOf(gs[killer], 'tithe')
        .filter(e => e.from === owner)
        .reduce((a, e) => a + e.n, 0) * dead.length;
    const lost = Math.min(gs[killer].mana, n);
    if (lost > 0) {
      gs[killer].mana -= lost;
      addFloat(seatX(killer), bH * 0.42, '🪙 Tithe −' + lost + ' Mana', '#aa88ff', 12);
    }
  }
}

// Bodies a wizard brings to the duel (`bodyguards` in characters.json: Thessaly's two hired guards).
// Plain soak minions, the same as a summoned body: they guard or attack by the owner's stance, can be
// targeted, dispels can't touch them, and once they fall they're gone for the rest of the duel.
function addStartingMinions(who) {
  const st = gs[who],
    bg = st.cfg && st.cfg.bodyguards;
  if (!bg) return;
  // Explore: a companion's guards keep their wounds between fights (cfg.guardHp, by guard; null is unhurt,
  // and one at 0 is down till a night's sleep or a healer, so stays out of the fight)
  const was = st.cfg.guardHp;
  for (let i = 0; i < (bg.count || 1); i++) {
    const hp = was && was[i] != null ? Math.min(bg.soak, was[i]) : bg.soak;
    if (hp <= 0) continue;
    st.effects.push({
      id: 'bodyguard',
      type: 'minion',
      kind: 'minion',
      minion: 'guard',
      name: bg.name || 'Bodyguard',
      icon: bg.icon || '💂',
      soak: bg.soak,
      hp,
      gi: i,
      dmg: bg.dmg || 0,
      max: bg.count || 1,
      rounds: null,
      from: who,
      uid: ++minionUid
    });
  }
  syncMinionVisuals(st);
}

// What's left of a seat's guards at the end of a fight, by guard (0 for one who fell); null with no guards
function guardsLeft(who) {
  const st = gs[who],
    bg = st && st.cfg && st.cfg.bodyguards;
  if (!bg) return null;
  return [...Array(bg.count || 1)].map((_, i) => {
    const m = (st.effects || []).find(e => e.minion === 'guard' && e.gi === i);
    return m ? Math.max(0, Math.round(m.hp)) : 0;
  });
}

// Can this pick be aimed at a single body? Attacks, Grapples and damage spells that hit for a number
function canTargetMinion(who, action) {
  if (action.vial) return false;
  if (action.act) return action.act === 'attack' || action.act === 'grapple';
  if (action.cat !== 'damage' || action.self) return false;
  if (action.sig) {
    const sp = sigById(who, action.sig);
    return !!(sp && sp.el.kind === 'strike' && sp.el.power);
  }
  return true;
}

function minionStrikePower(who, action, sp) {
  const ph = physOf(who);
  if (action.act === 'attack') return { elem: 'earth', dmg: ph.atk };
  if (action.act === 'grapple')
    return { elem: 'earth', dmg: Math.max(1, Math.round(ph.atk * ACT_RULES.grappleOther)) };
  if (sp) {
    const el = sigAtTier(sp, action.tier);
    return { elem: el.elem || 'arcane', dmg: previewStrikeDmg(who, el.elem, el.power || 0) };
  }
  return {
    elem: action.elem,
    dmg: previewStrikeDmg(who, action.elem, ELEM_CATS.damage.power[action.tier - 1])
  };
}

function hitMinion(who, owner, m, dmg, el, kind) {
  const pos = minionPos(owner);
  dmgSource = who;
  if (kind === 'physical') dmg = barkTakes(owner, m, dmg); // Timberhide takes a blow aimed at one of her guards
  const d = Math.min(dmg, m.hp);
  m.hp -= d;
  addFloat(pos.x, bH * 0.3, el.icon + ' −' + d + ' ' + minionName(m), el.col, 13);
  spawnParts(pos.x, pos.y, el.col, 12);
  if (m.hp <= 0) minionsFall(owner, [m]);
}

function executeAtMinion(who, action, m, sp, cb) {
  const owner = action.target,
    p = minionStrikePower(who, action, sp),
    pos = minionPos(owner),
    el = elemById(p.elem);
  if (!action.act) gs[who].lastElem = p.elem;
  anim(who, 'cast', 600);
  const land = () => {
    if (action.act === 'attack' && swingsWide(who)) {
      addFloat(pos.x, bH * 0.3, '💨 Swings wide!', '#c8c0b0', 14);
      combatTimeout(cb, 600);
      return;
    }
    hitMinion(
      who,
      owner,
      m,
      p.dmg,
      el,
      action.act || (sp && strikeKind(sp.el) === 'physical') ? 'physical' : 'magic'
    );
    combatTimeout(cb, 600);
  };
  if (action.act) lunge(who, 0.22, land);
  else
    spawnProj(
      ...castFrom(who, seatX(who), wizMidY(who)),
      pos.x,
      pos.y,
      (sp && SPELL_VFX[sp.id] && SPELL_VFX[sp.id].delivery && SPELL_VFX[sp.id].delivery.proj) ||
        ELEM_PROJ[p.elem] ||
        'arcane',
      el.col,
      land
    );
}

// Minion stance, as the stance chip shows it
function stanceLabel(w) {
  const s = stanceOf(w);
  if (s.mode === 'attack') return '⚔️ Minions attack';
  return '🛡 Minions guard ' + ((s.ward || w) === w ? 'me' : seatCfg(s.ward).name);
}

// The next stance in the chip's cycle: attack → guard me → guard each ally → attack
function nextStance(w) {
  const s = stanceOf(w),
    opts = [{ mode: 'attack' }, { mode: 'guard', ward: w }].concat(
      alliesOf(w).map(a => ({ mode: 'guard', ward: a }))
    );
  const i = opts.findIndex(o => o.mode === s.mode && (o.ward || w) === (s.ward || w));
  return opts[(i + 1) % opts.length];
}
