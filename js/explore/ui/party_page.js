// The satchel's Party page: each person, what they wear and their belt.
'use strict';

// ── the inventory (the satchel's Party tab; docs/potions-design.md, "The inventory screen"): the party
// down one side, the chosen person's figure with their gear and belt, the shared backpack, purse and spill.
// Items move by tap-tap: tap one to pick it up (its card says what it is), then tap where it goes.
const invBelt = () => beltOf(invWho < 0 ? null : allies[invWho]);
const itemAt = sl => (!sl ? null : sl.where === 'belt' ? invBelt()[sl.i] : (pack[sl.i] || {}).id) || null;
function invTap(where, i) {
  const here = { where, i },
    id = itemAt(here);
  if (invSel && invSel.where === where && invSel.i === i)
    invSel = null; // put it down again
  else if (!invSel) {
    // an empty belt slot: fill it from the backpack
    const j = pack.findIndex(x => x && ITEMS[x.id].belt);
    if (where === 'belt' && !id && j >= 0) invMove({ where: 'pack', i: j }, here);
    else invSel = id ? here : null;
  } else if (!invMove(invSel, here)) invSel = id ? here : null;
}
// move what's at `from` to `to` (a belt slot takes one item; the backpack takes the lot); true if it moved
function invMove(from, to) {
  const id = itemAt(from);
  if (!id) return false;
  const b = invBelt();
  if (to.where === 'belt') {
    if (!ITEMS[id].belt) {
      toast("That doesn't go on a belt.");
      return false;
    }
    if (from.where === 'belt') [b[from.i], b[to.i]] = [b[to.i], b[from.i]];
    else {
      if (b[to.i]) {
        if (b[to.i] === id) return false;
        addItem(b[to.i]);
      }
      const x = pack[from.i];
      if (!--x.n) pack[from.i] = null;
      b[to.i] = id;
    }
  } else {
    if (from.where === 'belt') {
      b[from.i] = null;
      const there = to.i >= 0 && pack[to.i];
      if (to.i >= 0 && !there && !pack.some(x => x && x.id === id)) pack[to.i] = { id, n: 1 };
      else addItem(id);
    } else {
      if (to.i < 0 || to.i === from.i) return false;
      [pack[from.i], pack[to.i]] = [pack[to.i], pack[from.i]];
    }
  }
  invSel = null;
  renderSpill();
  save();
  return true;
}
const drawnItems = {};
const itemSrc = id =>
  ITEMS[id].draw
    ? drawnItems[id] || (drawnItems[id] = ITEMS[id].draw())
    : ITEMS[id].icon
      ? ITEMS[id].icon()
      : pieceSrc(ITEMS[id].piece);
function invCell(where, i, id, n) {
  const sel = invSel && invSel.where === where && invSel.i === i;
  return (
    `<button class="iv-c${sel ? ' sel' : ''}" data-slot="${where}" data-i="${i}" type="button"${id ? ` title="${esc(ITEMS[id].name)}"` : ''}>` +
    (id
      ? `<img src="${itemSrc(id)}" alt=""${ITEMS[id].css ? ` style="${ITEMS[id].css}"` : ''}>` +
        (n > 1 ? `<b>${n}</b>` : '')
      : '') +
    `</button>`
  );
}
// a figure for the inventory: a still sprite, or the face for an old spritesheet
function figureOf(key, isFighter) {
  const d = isFighter ? fighters[key] : chars[key];
  const sp = d && d.sprite;
  return sp && !/mage-/.test(sp)
    ? { src: sp, face: false }
    : { src: isFighter ? 'portraits/small/' + key + '.jpg' : exploreFaceSrc(key), face: true };
}
// a fighter's slots on the Party page: [slot, what it is, icon, what it does, broken?]. The names are in
// fighters.json (`weapon` {name, icon}, `shield`); the numbers are the ones they fight with (fighterCfg)
function armsOf(al) {
  if (typeof WheelArt !== 'undefined') WheelArt.install(); // the slots’ icons
  const f = fighters[bodyKey(al)] || {},
    ph =
      typeof trainedCfg === 'function' && f.phys
        ? trainedCfg(bodyKey(al), al.level, basicsOf(al)).phys
        : f.phys || {},
    w = f.weapon || { name: 'Their own', icon: 'sword' },
    suit = suitOf(al);
  const out = [
    [
      'Weapon',
      esc(w.name),
      'wi-' + (w.icon === 'sword' ? 'attack' : w.icon),
      `Attack ${ph.atk}` +
        (ph.pierce ? `, and goes through ${ph.pierce} of armour` : '') +
        (ph.unwieldy ? `. Unwieldy: a ${ph.unwieldy < 0.3 ? 'fifth' : 'third'} of its swings go wide` : '')
    ],
    [
      'Armour',
      suit ? esc((al.armourBroken ? 'Broken ' : '') + suit.name) : 'None',
      suit ? 'wi-suit' : '',
      !suit
        ? ''
        : al.armourBroken
          ? 'Does nothing till a smith mends it'
          : `Takes ${suit.soak} off every blow. Magic and a Grapple ignore it`,
      !!(suit && al.armourBroken)
    ]
  ];
  if (f.shield)
    out.push([
      'Shield',
      esc(f.shield),
      'wi-guard',
      f.trait === 'shieldwall' ? 'Behind it, a Guard halves a spell too' : ''
    ]);
  return out;
}
// the party's faces (you, then companions), an HP bar under each; on the Backpack tab (packTab) each shows
// their belt as four pips, and while you're putting something on a belt (invGive) they glow to be tapped
function partyFaces(packTab) {
  const key = wizKeys[wizIdx];
  const faceOfAlly = a => esc(allyFace(a));
  const hpF = (hp, mx) => Math.max(0, Math.min(1, hp / mx));
  const pips = b => (packTab ? `<u>${b.map(x => `<s class="${x ? 'f' : ''}"></s>`).join('')}</u>` : '');
  const cls = (w, b) =>
    'iv-p' +
    (!packTab && invWho === w ? ' on' : '') +
    (packTab && invGive ? (b.includes(null) ? ' give' : ' full') : '');
  let h =
    `<button class="${cls(-1, belt)}" data-who="-1" type="button"><img src="${exploreFaceSrc(key)}" alt="">` +
    `<i><b style="width:${Math.round(hpF(hpOf(key), maxHp(key)) * 100)}%"></b></i>${pips(belt)}<span>You</span></button>`;
  allies.forEach((a, i) => {
    const mx = allyMax(a),
      b = beltOf(a);
    h +=
      `<button class="${cls(i, b)}" data-who="${i}" type="button"><img src="${faceOfAlly(a)}" alt="">` +
      `<i><b style="width:${Math.round(hpF(a.hp == null ? mx : a.hp, mx) * 100)}%"></b></i>${pips(b)}<span>${esc(String(a.name).split(' ')[0])}</span></button>`;
  });
  for (let i = allies.length; i < MAX_ALLIES; i++)
    h += `<div class="iv-p iv-none"><span>${i ? '' : 'No companions yet'}</span></div>`;
  return h;
}
function renderInventory() {
  const key = wizKeys[wizIdx],
    al = invWho < 0 ? null : allies[invWho];
  const faceOfAlly = a => esc(allyFace(a));
  const hpF = (hp, mx) => Math.max(0, Math.min(1, hp / mx));
  const party = partyFaces(false);
  // who: name, title, HP, how they are
  let name,
    title,
    hp,
    mx,
    fig,
    chips = '',
    gear,
    extra = '';
  if (!al) {
    const c = chars[key];
    name = c.name;
    title = c.title || '';
    hp = hpOf(key);
    mx = maxHp(key);
    fig = figureOf(key, false);
    if (!mendDone(mending[key]))
      chips += `<span class="iv-chip mend" title="A remedy at work">✚ Mending ${mendLeft(mending[key])} HP over about ${mendHours(mending[key])} h</span>`;
    chips += elixirChips();
    if (isPoisoned())
      chips += `<span class="iv-chip poison" title="A venomous blade's wound: it won't close while you sleep, and it drains you hour by hour. An antidote, a Greater Remedy or a healer cures it.">☠ Poisoned</span>`;
    if (awake >= AWAKE.warn)
      chips += `<span class="iv-chip warn">${awake >= AWAKE.drain ? 'Exhausted' : awake >= AWAKE.tired ? 'Too tired to cast' : 'Weary'}</span>`;
    chips += dressBtn(-1, null, '');
    if (hero) {
      const top = hero.topper && (window.ExploreHero.TOPPERS.find(t => t.id === hero.topper) || {}).name;
      gear = [
        [
          'Staff',
          esc(hero.staff || 'Oak') + (top ? ', ' + esc(top) + ' topper' : ''),
          hero.topper ? `sprites/hero/toppers/${hero.topper}.png` : ''
        ],
        ['Robes', esc(hero.robe || 'Violet') + ', ' + esc((hero.trim || 'Gold').toLowerCase()) + ' trim', '']
      ];
      extra =
        `<div class="iv-btns"><button class="ex-btn" data-act="look" type="button">Change look</button>` +
        `<button class="ex-btn" data-act="book" type="button">📖 Spell book</button></div>` +
        `<div class="iv-note">${esc(magicLine())}</div>`;
    } else
      gear = [
        ['Staff', '', ''],
        ['Robes', '', '']
      ];
  } else {
    const f = fighters[bodyKey(al)] || {};
    name = al.name;
    const comp = isCompanion(al);
    title =
      (comp && al.level ? levelName(al.level) + ' · ' : '') +
      (al.wizard ? (chars[al.key] || {}).title || '' : f.title || f.name || '') +
      (comp && Talk ? ' · ' + regardWord(al.key) : '');
    mx = allyMax(al);
    hp = al.hp == null ? mx : al.hp;
    fig = coatOf(al)
      ? { src: coatOf(al).sprite, face: false }
      : figureOf(al.wizard ? al.key : bodyKey(al), !al.wizard);
    if (Fighters && Fighters.unpaid(al))
      chips += `<span class="iv-chip warn">Unpaid: she stands and watches</span>`;
    if (al.hire && Hire)
      chips += `<span class="iv-chip${al.hire.late ? ' warn' : ''}">${esc(Hire.note(al, hireApi))}</span>`;
    if (al.wounded) chips += `<span class="iv-chip warn">Struck down: going home to recover</span>`;
    chips += dressBtn(invWho, null, String(name).split(' ')[0]);
    if (guardMax(al)) {
      const gm = guardMax(al),
        gh = al.guards || [gm, gm],
        names = ['Brask', 'Oddny'];
      gh.forEach((h, i) => {
        chips +=
          h <= 0
            ? `<span class="iv-chip warn">${names[i] || 'Guard'} is down: back after a night’s sleep or a dressing</span>`
            : `<span class="iv-chip${h < gm ? ' warn' : ''}">${names[i] || 'Guard'} ${h} / ${gm} HP</span>`;
        chips += dressBtn(invWho, i, names[i] || 'Guard');
      });
    }
    if (!mendDone(al.mend))
      chips += `<span class="iv-chip mend" title="A remedy at work">✚ Mending ${mendLeft(al.mend)} HP over about ${mendHours(al.mend)} h</span>`;
    if (al.poison)
      chips += `<span class="iv-chip poison" title="A poisoned wound: an antidote cures it">☠ Poisoned</span>`;
    if (al.venom && edgeOfAlly(al))
      chips += `<span class="iv-chip poison" title="On their ${EDGE_WORD[edgeOfAlly(al)]} when the next fight starts">🐍 Venom on their ${EDGE_WORD[edgeOfAlly(al)]}: next fight</span>`;
    // lessons (docs/companion-growth-design.md, step 2): XP toward the next, or ready for it
    if (growsByLessons(al))
      chips += readyToLearn(al)
        ? `<span class="iv-chip">✦ Ready to learn</span>`
        : `<span class="iv-chip">${al.xp || 0} / ${nextLesson(al)} XP</span>`;
    gear = al.wizard
      ? [
          ['Staff', '', ''],
          ['Robes', '', '']
        ]
      : armsOf(al);
    // a companion goes home to wait; a hireling leaves for good
    extra =
      `<div class="iv-btns"><button class="ex-btn" data-act="talkal" data-i="${invWho}" type="button">💬 Talk</button>` +
      `<button class="ex-btn" data-act="dismiss" data-i="${invWho}" type="button" title="${comp ? 'They wait for you at ' + esc(HOMES[homeFor(al)].name) : 'They leave you for good'}">` +
      `${bagConfirm === 'dismiss' + invWho ? 'Sure? Tap again' : comp ? 'Send home' : 'Let go'}</button></div>`;
  }
  const slot = ([n, t, img, , broken]) =>
    `<div class="iv-s${broken ? ' broken' : ''}"${t ? ` title="${t}"` : ''}>${/^wi-/.test(img) ? `<svg class="iv-ico" viewBox="0 0 24 24"><use href="#${img}"/></svg>` : img ? `<img src="${img}" alt="">` : ''}<em>${n}</em>${t ? `<small>${t}</small>` : ''}</div>`;
  const later = n =>
    `<div class="iv-s later" title="Not yet: ${n.toLowerCase()}s come later"><em>${n}</em></div>`;
  const b = invBelt();
  let h = `<div class="iv"><div class="iv-party">${party}</div><div class="iv-page iv-who">`;
  h +=
    `<div class="iv-head"><b>${esc(
      String(name)
        .toLowerCase()
        .replace(/(^|[\s'-])(\p{L})/gu, (m, p, c) => p + c.toUpperCase())
    )}</b><span class="iv-title">${esc(title)}</span></div>` +
    `<div class="iv-hp"><span>HP ${Math.round(hp)} / ${mx}</span><i><u style="width:${Math.round(hpF(hp + mendLeft(al ? al.mend : mending[key]), mx) * 100)}%"></u><b style="width:${Math.round(hpF(hp, mx) * 100)}%"></b></i>${chips}</div>`;
  h +=
    `<div class="iv-doll"><div class="iv-eq">${gear.map(slot).join('')}${gear.length < 3 ? later('Ring') : ''}</div>` +
    `<div class="iv-fig"><img class="${fig.face ? 'face' : ''}" src="${fig.src}" alt=""></div>` +
    `<div class="iv-eq">${gear.length < 3 ? '' : later('Ring')}${later('Amulet')}${later('Charm')}${al && !al.wizard ? '' : later('Familiar')}</div></div>`;
  // a fighter's arms, and what they do for them
  if (al && !al.wizard)
    h += `<div class="iv-arms">${gear
      .map(
        ([n, t, , does, broken]) =>
          `<div${broken ? ' class="broken"' : ''}><b>${n}</b> ${t}${does ? `<small>${does}</small>` : ''}</div>`
      )
      .join('')}</div>`;
  h +=
    `<div class="iv-lab"><span>Belt</span><em>${al ? esc(String(al.name).split(' ')[0]) + ' drinks from it in a fight' : 'drunk in a fight: 🧪 Drink'}</em></div>` +
    `<div class="iv-belt">${b.map((id, i) => invCell('belt', i, id, 1)).join('')}</div>`;
  // a companion's spells and how sure each is (Reliability): pips for mastery, ★ a preferred element
  if (al && growsByLessons(al) && compMagic(al)) {
    const pref = preferOf(al);
    h +=
      `<div class="iv-lab"><span>Spells</span><em>●○○ Practised · ●●○ Drilled · ●●● Mastered · ★ preferred</em></div>` +
      `<div class="iv-spells">${knownSpells(al)
        .map(k => {
          const lv = masteryLv(al, k);
          return `<span title="${MASTERY[lv]}">${esc(spellName(al, k))}${k.startsWith('elem:') && pref.includes(k.slice(5)) ? ' ★' : ''} <i>${lv ? '●'.repeat(lv) + '○'.repeat(3 - lv) : 'fresh'}</i></span>`;
        })
        .join('')}</div>`;
  }
  // a fighter's techniques: what they know, and the way to their path
  if (al && !al.wizard && !isKid()) {
    const o = pathOf(al);
    h +=
      `<div class="iv-lab"><span>Techniques</span></div><div class="iv-techs">${TechPath.row(o)}` +
      `<button class="ex-btn" data-tab="tech" type="button">${TechPath.choosing(o) ? 'Choose a weapon technique' : 'See their path'}</button></div>`;
  }
  // the picked-up item's card
  const id = itemAt(invSel);
  if (id) {
    const it = ITEMS[id],
      hurt = hp < mx;
    h +=
      `<div class="iv-card"><b>${esc(it.name)}</b><p>${esc(it.text)}</p><div class="iv-btns">` +
      (isDraught(id)
        ? `<button class="ex-btn" data-act="drink" type="button"${hurt ? '' : ' disabled'}>${hurt ? (al ? esc(String(al.name).split(' ')[0]) + ' drinks it' : 'Drink it now') : 'Not hurt'}</button>`
        : '') +
      (it.cure ? cureButtons(al, false) : '') +
      (it.coat ? coatButtons(al, false) : al ? '' : elixirBtn(id)) +
      (invSel.where === 'belt'
        ? `<button class="ex-btn" data-act="topack" type="button">Into the backpack</button>`
        : '') +
      `<button class="ex-btn" data-act="unsel" type="button">Put down</button></div>` +
      `<div class="iv-note">Or tap another belt slot to move it there.</div></div>`;
  } else if (b.includes(null) && pack.some(x => x && ITEMS[x.id].belt))
    h += `<div class="iv-note">Tap an empty belt slot to fill it from the backpack.</div>`;
  h += extra;
  // companions waiting at their homes: Bring along where you stand
  if (waiting.length) {
    h += `<div class="iv-lab"><span>Waiting for you</span></div>`;
    h += waiting
      .map((a, i) => {
        const here = atHome(a) && !a.study,
          room = allies.length < MAX_ALLIES;
        return (
          `<div class="iv-wait"><img src="${esc(allyFace(a))}" alt=""><span>${esc(a.name)}<small>At ${esc(homeName(a))}${Talk ? ' · ' + regardWord(a.key) : ''}${a.study ? '<br>' + esc(studyNote(a)) + (studyDone(a) ? ': talk to them there' : '') : ''}</small></span>` +
          `<button class="ex-btn" data-act="recall" data-i="${i}" type="button" ${here && room && !a.sulk ? '' : 'disabled'} title="${a.study ? (a.study.heal ? 'Talk to them there once they’ve recovered' : 'Talk to them where they’re studying') : a.sulk ? 'They won’t come till you’ve made it up to them' : !here ? 'Go there to bring them along' : !room ? 'Your party is full: send someone home first' : ''}">Bring along</button></div>`
        );
      })
      .join('');
  }
  h += `</div>`;
  return h + `</div>`;
}
