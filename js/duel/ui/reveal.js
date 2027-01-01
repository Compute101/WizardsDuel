// The reveal of both picks, in words.

function describeAction(who, action) {
  return describeElemAction(action, who);
}

// The reveal card's banner: what kind of pick it is, in its own colour, so a ward and a strike of the
// same element (same element icon) can't be mistaken at a glance
function rvCatBanner(act) {
  if (!act) return '';
  const k = act.act
    ? 'action'
    : act.skin
      ? 'protect'
      : isSeal(act)
        ? 'protect'
        : act.self && act.cat === 'dispel'
          ? 'dispel'
          : act.cat;
  const label = {
    damage: 'Damage',
    protect: 'Protection',
    dispel: 'Dispel',
    action: 'Action',
    meditate: 'Meditate'
  }[k];
  return label ? `<span class="rv-cat rv-cat-${k}">${label}</span>` : '';
}

const REVEAL_TO_FIGHT_MS = 1200; // pause on the battlefield between the reveal closing and the first action

// Card-game style reveal: every seat's pick flips face-up at once, then the round plays out.
// Pass-the-phone waits for a tap so the device can be put where everyone can see it.
function showReveal() {
  const overlay = document.getElementById('reveal-overlay');
  const cards = document.getElementById('rv-cards');
  const btn = document.getElementById('rv-btn');
  cards.innerHTML = activeSeats()
    .map(who => {
      const cfg = seatCfg(who),
        act = gs.pending[who],
        d = describeAction(who, act);
      const taunt = rivalTaunt(who, act);
      const label = !passPhone() ? cfg.name : isHumanSeat(who) ? playerLabel(who) : cfg.name + ' (AI)';
      // With more than one foe, say who each spell is aimed at
      const aim =
        foesOf(who).length > 1 && needsTarget(who, act)
          ? `<span class="rv-aim">→ ${hitsAllFoes(who, act) ? 'All foes' : seatCfg(act.target).name}</span>`
          : act.ally && act.ally !== who
            ? `<span class="rv-aim">→ ${seatCfg(act.ally).name}</span>`
            : '';
      return (
        `<div class="rv-card" style="--rv-col:${cfg.col}"><div class="rv-inner">` +
        `<div class="rv-face rv-back"><img class="rv-portrait" src="${seatFace(who)}" alt=""><span class="rv-q">?</span><span class="rv-name">${label}</span></div>` +
        `<div class="rv-face rv-front">${rvCatBanner(act)}<span class="rv-ico">${d.icon}</span><span class="rv-spell">${d.name}</span>${aim}${taunt ? `<span class="rv-taunt">⚔ “${taunt}”</span>` : ''}<span class="rv-name">${label}</span></div>` +
        `</div></div>`
      );
    })
    .join('');
  overlay.classList.toggle('rv-quick', !passPhone());
  overlay.classList.add('active');

  let fightTid = null,
    started = false;
  const fight = () => {
    if (started) return;
    started = true;
    clearTimeout(fightTid);
    overlay.classList.remove('active');
    // Let everyone take in the battlefield before the first spell flies
    addFloat(bW * 0.5, bH * 0.3, '⚔ Round ' + gs.round, '#f0cc6a', 20);
    setTimeout(() => {
      if (battleRunning && !gameEnded) resolveSimRound();
    }, REVEAL_TO_FIGHT_MS);
  };
  const flip = () => {
    cards
      .querySelectorAll('.rv-card')
      .forEach((c, i) => setTimeout(() => c.classList.add('flipped'), i * 180));
    document.getElementById('rv-sub').textContent = 'Tap to begin';
    btn.textContent = '⚔ Fight!';
    btn.onclick = fight;
    overlay.onclick = fight;
    fightTid = setTimeout(fight, passPhone() ? 3500 : 1800);
  };
  overlay.onclick = null;
  if (passPhone()) {
    document.getElementById('rv-title').textContent = 'All Spells Chosen';
    document.getElementById('rv-sub').textContent = 'Place the phone where every wizard can see';
    btn.textContent = '✨ Reveal!';
    btn.onclick = e => {
      e.stopPropagation();
      flip();
    };
  } else {
    document.getElementById('rv-title').textContent = 'Spells Revealed';
    btn.textContent = '⚔ Fight!';
    btn.onclick = fight;
    setTimeout(flip, 300);
  }
}

function describeElemAction(action, who) {
  if (action.cat === 'pass') return { icon: '…', name: 'Waits' };
  if (action.cat === 'meditate') return { icon: '🧘', name: 'Meditate' };
  if (action.cat === 'phase') return { icon: '🌀', name: 'Phase Shift' };
  if (action.act) {
    const a = action.line
      ? PERKS.line
      : action.over
        ? PERKS.overwatch
        : action.burrow
          ? { icon: '🦡', name: 'Burrow' }
          : action.taunt
            ? TECHS.taunt
            : action.cover
              ? TECHS.protect
              : TECHS[action.tech] || ACTIONS[action.cat];
    return { icon: a.icon, name: a.name };
  }
  if (action.gift) return { icon: GIFT_PICKS[action.gift].icon, name: GIFT_PICKS[action.gift].name };
  if (action.skin) {
    const sk = skinOf(who);
    return { icon: sk.icon, name: sk.name };
  }
  const cat = ELEM_CATS[action.cat];
  if (action.sig) {
    const sp = sigById(who, action.sig);
    return {
      icon: cat.icon + (sp ? sigIcon(sp) : '★'),
      name: ELEM_TIER_NAMES[(action.tier || 2) - 1] + (sp ? sigName(sp) : action.sig)
    };
  }
  if (action.self)
    return isSeal(action)
      ? { icon: '🔒', name: 'Seal Ward' }
      : { icon: '✨', name: CLEANSE_NAMES[(action.tier || 1) - 1] };
  const el = elemById(action.elem);
  return { icon: cat.icon + el.icon, name: ELEM_TIER_NAMES[action.tier - 1] + el.name + ' ' + cat.verb };
}
