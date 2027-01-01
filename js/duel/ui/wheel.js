// The spell wheel.

// Three category buttons → strength wheel (+ signature spells) → minigame
let wheelCat = null;

function openElemWheel(cat) {
  if (!gs.myTurn || gs.busy) return;
  const who = gs.turnPlayer;
  if (!elemCanPick(who, cat)) return;
  wheelCat = cat;
  const c = ELEM_CATS[cat],
    st = gs[who];
  document.getElementById('wheel-title').textContent = c.icon + ' ' + c.name;
  document.getElementById('wheel-mana').textContent = 'Mana: ' + st.mana;
  // Seal Ward, the hide and Cleanse Self sit on the wheel now (their sectors: slotAt); the old buttons stay hidden
  ['wheel-self', 'wheel-skin', 'wheel-cleanse'].forEach(
    id => (document.getElementById(id).style.display = 'none')
  );
  const ruleText = {
    damage:
      "Every spell is magic, Earth included: a ward stops it · ⚔️ Attack (the centre) is a free blow: wards don't stop it, Steelhide soaks it, and a foe who Guards that round blocks it and counters · it hits harder into a Grapple · some signature strikes are physical too (charges, blades, claws, vines, bombs) · a ward's opposite element (across the wheel) unravels it · Lightning burns mana · Air gusts over minions · Water drenches (next Lightning harder, next Fire doused) · strong hits that land: Ice frostbites, Dark dreads, Fire scorches, Arcane unweaves buffs",
    protect:
      "Wards stop magic, never blows · each ability takes a sector in place of that element's plain spell: a wizard's own, and common ones everyone has, like Steelhide and Cleanse (choose where in the 📖 spell book, outside a duel) · Steelhide (one strength, whichever ring) soaks blows until it's used up or dispelled, for " +
      SKIN_UPKEEP +
      " mana upkeep each round end (no mana and it fades: against a wizard who casts, it's rarely worth it) · in team games Steelhide can go on an ally (one at a time: casting it again moves it), Oakhide on you and any allies (one each, upkeep for each), Stonehide only on yourself · 🛡 Guard (the centre, free) lasts this round only: it blocks blows aimed at you and counters an Attack, but a Grapple gets through · summoned minions guard you (braced: they lose half of each hit) or attack — set it free with the chip under the buttons · wards lose " +
      ELEM_WARD_WEAR +
      ' HP a round and last until worn out · wards resist every element but their opposite, which unravels them · an Air ward may deflect a spell; a Water ward ebbs and flows (regains ' +
      ELEM_WARD_TRAITS.tide +
      ' a round instead of wearing)' +
      (WARD_RULES.boost
        ? " · recast your ward's element to top it up (to " +
          WARD_RULES.boostCap +
          '× that cast)' +
          (WARD_RULES.seals ? ', once it is sealed' : '')
        : '') +
      (WARD_RULES.layers > 1
        ? ' · a new element goes on over it, up to ' +
          WARD_RULES.layers +
          ' layers' +
          (WARD_RULES.stackTake < 1
            ? ' · 🏰 Bulwark: a ward with another beneath it loses only ' +
              Math.round(WARD_RULES.stackTake * 100) +
              '% from each strike' +
              (WARD_RULES.stackDispel ? ' and dispel' : ' (dispels still cut it as usual)')
            : '')
        : '') +
      (WARD_RULES.seals
        ? " · 🔒 while your outer ward is unsealed, its element's sector seals it instead (Seal Ward): a sealed ward doesn't wear, and a dispel only breaks the seal" +
          (WARD_RULES.sealBlocks
            ? ', even a Greater one — it takes a second dispel for the ward'
            : WARD_RULES.sealSoak
              ? ' (it soaks ' +
                WARD_RULES.sealSoak +
                ' power: weaker dispels bounce off, a Greater one goes on with the rest)'
              : ' (a Greater one goes on through)')
        : ''),
    dispel:
      'Breaks wards (double from the opposite element, across the wheel) · with no ward up, strips an enchantment · curses also weaken wards · 🤼 Grapple (the centre, free) is a blow that gets through a Guard; against anything else it does half an Attack, and an Attack aimed at you catches it'
  }[cat];
  // Lasting spells (buffs, curses, summonings) cost upkeep: say so under every wheel that has them
  const kept = sigSpells(who, cat).filter(keptSpell);
  const upkeepRule = kept.length
    ? ' · ✦ upkeep: a lasting spell (' +
      kept.map(sigName).join(', ') +
      ') stays in play only while its caster pays ' +
      SPELL_UPKEEP +
      ' mana a round for it, at each round end after income (wherever it is: on you, an ally or a foe; a band of minions from one spell is one upkeep). Short of mana, it fades; so does everything a fallen wizard kept up'
    : '';
  // The rules, ring costs and signature spell text live behind the ⓘ button (wheel-help), keeping the wheel uncluttered
  document.getElementById('wheel-help-title').textContent = c.icon + ' ' + c.name;
  document.getElementById('wheel-rule').innerHTML =
    '<ul>' +
    (ruleText + upkeepRule)
      .split(' · ')
      .map(r => '<li>' + r[0].toUpperCase() + r.slice(1) + '</li>')
      .join('') +
    '</ul>';
  document.getElementById('wheel-legend').innerHTML = [0, 1, 2]
    .map(t => {
      const cost = elemCost(who, cat, t + 1),
        off = cost > st.mana;
      return `<div class="wl-row${off ? ' off' : ''}"><span>${['Inner', 'Middle', 'Outer'][t]}</span><span>${cost} Mana</span><span>${c.power[t]} ${c.unit}</span></div>`;
    })
    .join('');
  // Signature spells replace their element's sector; list what each one does
  const sigs = sigSpells(who, cat);
  document.getElementById('wheel-sig').innerHTML = sigs.length
    ? `<div class="wsig-label">★ ${seatCfg(who).name}'s spells on this wheel</div>` +
      sigs
        .map(sp => {
          const e = elemById(sp.el.elem),
            at = slotOf(who, sp.id),
            why = sigBlocked(who, sp, 1);
          const costs = [1, 2, 3].map(t => sigCost(who, sp, t)).join(' / ');
          return (
            `<div class="wsig-row${why ? ' off' : ''}"><span class="wsig-ico">${sigIcon(sp)}</span>` +
            `<span class="wsig-name">${sigName(sp)} <small>${e.icon} ${e.name}${at && at !== sp.el.elem ? ', in the ' + elemById(at).name + ' slot' : ''}</small></span>` +
            `<span class="wsig-cost">${costs} Mana${keptSpell(sp) ? ' + ' + SPELL_UPKEEP + ' a round' : ''}</span>` +
            `<span class="wsig-desc">${why && why !== 'Not enough mana' ? why : sp.el.desc || ''} <small>(middle ring)</small></span></div>`
          );
        })
        .join('')
    : '';
  buildWheelSvg(who, cat);
  document.getElementById('wheel-overlay').classList.add('active');
}

function openWheelHelp() {
  document.getElementById('wheel-help').classList.add('active');
}

function closeWheelHelp() {
  document.getElementById('wheel-help').classList.remove('active');
}

function closeElemWheel() {
  closeWheelHelp();
  document.getElementById('wheel-overlay').classList.remove('active');
  wheelCat = null;
}

// How a sector draws: its colour, icon, label, whether every ring is the same (the hide and Seal have
// one strength), and each ring's tooltip
function slotLook(who, slot, el, cat) {
  const kind = slot && slot.kind;
  if (kind === 'sig') {
    const sp = slot.sp;
    return {
      col: elemById(sp.el.elem).col,
      icon: sigIcon(sp),
      art: sp.el.elem,
      img: WheelArt.abilityImg(sp.id), // its own icon once it's painted, else its element's with a star
      star: true,
      label: sigName(sp).split(' ')[0],
      tip: t => ELEM_TIER_NAMES[t - 1] + sigName(sp) + ' · ' + sigCost(who, sp, t) + ' Mana'
    };
  }
  if (kind === 'skin') {
    const sk = skinOf(who);
    return {
      col: sk.col,
      icon: sk.icon,
      art: 'hide',
      label: sk.name,
      flat: true,
      tip: () =>
        sk.name + ' · ' + sk.cost + ' Mana, ' + SKIN_UPKEEP + ' a round · soaks ' + sk.soak + ' from blows'
    };
  }
  if (kind === 'cleanse')
    return {
      col: '#e8d8a0',
      icon: '✨',
      art: 'cleanse',
      label: 'Cleanse',
      tip: t =>
        CLEANSE_NAMES[t - 1] +
        ' · ' +
        ['1 curse', '2 curses', 'every curse'][t - 1] +
        ' · ' +
        elemCost(who, 'dispel', t) +
        ' Mana'
    };
  if (kind === 'seal')
    return {
      col: '#f0cc6a',
      icon: '🔒',
      art: 'seal',
      label: 'Seal',
      flat: true,
      tip: () =>
        'Seal Ward · ' +
        sealCost(who) +
        ' Mana · your ' +
        elemById(gs[who].shieldType).name +
        ' ward stops wearing, and a dispel only breaks the seal'
    };
  return {
    col: el.col,
    icon: el.icon,
    art: el.id,
    label: el.name,
    tip: t => ELEM_TIER_NAMES[t - 1] + el.name + ' · ' + elemCost(who, cat, t) + ' Mana'
  };
}

const WHEEL_RINGS = [
  [38, 82],
  [82, 124],
  [124, 166]
];

// The wheel is drawn as art (js/wheel_art.js): a stone disc, sectors shaded from the hub out in what fills
// them, gold lines, a gold rim with the Arcana glyphs engraved round it, and line-art icons (no emoji)
const WHEEL_ART_R = 166;

function buildWheelSvg(who, cat) {
  const svg = document.getElementById('wheel-svg');
  const pt = (r, a) => (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1);
  const step = (Math.PI * 2) / ELEMENTS.length;
  let html = WheelArt.back(WHEEL_ART_R),
    marks = '';
  ELEMENTS.forEach((el, i) => {
    const a0 = -Math.PI / 2 - step / 2 + i * step,
      a1 = a0 + step,
      am = (a0 + a1) / 2;
    const slot = slotAt(who, cat, el.id),
      banned = (seatCfg(who).forbidden || []).includes(el.id),
      unlearnt = !banned && !slot && elemUnlearnt(who, el.id, cat),
      why = unlearnt ? unlearntWhy(who, cat, el.id) : '';
    // what fills the sector, drawn in its own colour (a Fire spell in the Dark slot is still fire)
    const look = slotLook(who, slot, el, cat),
      fill = WheelArt.grad(look.col, WHEEL_ART_R);
    WHEEL_RINGS.forEach(([r0, r1], t) => {
      const off = !sectorOk(who, cat, el.id, t + 1);
      const d = `M${pt(r0, a0)} L${pt(r1, a0)} A${r1} ${r1} 0 0 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0} ${r0} 0 0 0 ${pt(r0, a0)} Z`;
      const tip = look.tip(t + 1) + (slot ? ' (in the ' + el.name + ' slot)' : '');
      html +=
        `<path class="wseg${off ? ' off' : ''}${slot ? ' sig' : ''}" d="${d}" data-elem="${el.id}" data-tier="${t + 1}" ` +
        `style="fill:${banned ? '#1c1a26' : fill};fill-opacity:${banned ? 0.75 : off ? 0.16 : look.flat ? 0.7 : [0.45, 0.68, 0.92][t]}">` +
        `<title>${why || (!look.flat && ringUnlearnt(who, t + 1) ? 'Ring not learnt yet' : tip)}</title></path>`;
    });
    const label = look.label;
    const ix = 145 * Math.cos(am),
      iy = 145 * Math.sin(am);
    marks += WheelArt.icon(banned ? 'banned' : unlearnt ? 'unlearnt' : look.art, ix, iy, 26, {
      col: banned ? '#ff6677' : unlearnt ? '#9a94a8' : '#fff4d6',
      img: !banned && !unlearnt && look.img,
      star: !banned && !unlearnt && look.star,
      dim: banned
    });
    const fs = label.length > 9 ? 7 : label.length > 7 ? 8 : 9; // eight sectors are narrow: long names shrink to stay off the icons
    marks += `<text class="wname${banned ? ' wname-banned' : unlearnt ? ' wname-unlearnt' : slot ? ' wname-sig' : ''}" style="font-size:${fs}px" x="${(103 * Math.cos(am)).toFixed(1)}" y="${(103 * Math.sin(am)).toFixed(1)}">${label}</text>`;
  });
  html += WheelArt.lines(WHEEL_RINGS, ELEMENTS.length) + marks + WheelArt.rim(WHEEL_ART_R, ELEMENTS.length);
  // The centre is the category's free Action (Attack / Guard / Grapple)
  const act = ACTIONS[cat],
    ph = physOf(who),
    stat =
      cat === 'damage'
        ? ph.atk + ' dmg; a Guard blocks and counters it'
        : cat === 'protect'
          ? 'this round: block blows, counter an Attack'
          : 'beats a Guard; ' + Math.max(1, Math.round(ph.atk * ACT_RULES.grappleOther)) + ' dmg otherwise';
  html +=
    `<g class="whub"><title>${act.name} · free · ${stat}</title>` +
    WheelArt.hub(34) +
    WheelArt.icon(act.id, 0, -7, 24, { col: '#f0cc6a' }) +
    `<text class="whub-name" y="15">${act.name}</text></g>`;
  svg.innerHTML = html;
}

function onWheelTap(e) {
  if (e.target.closest('.whub') && wheelCat) {
    const cat = wheelCat;
    closeElemWheel();
    castAction(cat);
    return;
  }
  const seg = e.target.closest('.wseg');
  if (!seg || seg.classList.contains('off') || !wheelCat) return;
  const cat = wheelCat;
  closeElemWheel();
  castElemental(cat, seg.dataset.elem, +seg.dataset.tier, false);
}

// The wheel, its help and the buttons under it
function wireWheel() {
  document.getElementById('wheel-svg').addEventListener('click', onWheelTap);
  document.getElementById('wheel-cancel').addEventListener('click', closeElemWheel);
  document.getElementById('wheel-info').addEventListener('click', openWheelHelp);
  document.getElementById('wheel-help-close').addEventListener('click', closeWheelHelp);
  document.getElementById('wheel-help').addEventListener('click', e => {
    if (e.target.id === 'wheel-help') closeWheelHelp();
  });
  document.getElementById('wheel-self').addEventListener('click', e => {
    if (e.currentTarget.disabled) return;
    const cat = wheelCat;
    closeElemWheel();
    if (cat === 'protect') castElemental('protect', gs[gs.turnPlayer].shieldType, 1, true); // Seal Ward
  });
  document.getElementById('wheel-skin').addEventListener('click', e => {
    if (e.currentTarget.disabled) return;
    closeElemWheel();
    castSkin();
  });
  document.getElementById('wheel-cleanse').addEventListener('click', e => {
    const b = e.target.closest('.wheel-cleanse-btn');
    if (!b || b.disabled) return;
    closeElemWheel();
    castElemental('dispel', 'arcane', +b.dataset.tier, true); // Cleanse Self at that ring
  });
}
