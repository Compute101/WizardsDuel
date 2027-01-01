// The satchel's Backpack page.
'use strict';

// a remedy's buttons on the Backpack tab: you, or any hurt companion, drinks it
function remedyButtons(key) {
  const btn = (w, label, ok, why) =>
    `<button class="ex-btn" data-act="drink" data-w="${w}" type="button"${ok ? '' : ` disabled title="${why}"`}>${label}</button>`;
  const you = hpOf(key) < maxHp(key);
  let h = btn(-1, you ? 'Drink it now' : 'Not hurt', you, '');
  allies.forEach((a, i) => {
    if (a.hp != null && a.hp < allyMax(a))
      h += btn(i, esc(String(a.name).split(' ')[0]) + ' drinks it', true, '');
  });
  return h;
}
// the Backpack tab: the party's one backpack, the picked-up item's card (whose belt it goes on), purse, spill
function renderPack() {
  const id = invSel && invSel.where === 'pack' ? itemAt(invSel) : null;
  if (!id) invGive = false;
  let h = `<div class="iv iv-packtab"><div class="iv-party">${partyFaces(true)}</div>`;
  let card = '';
  if (id) {
    const it = ITEMS[id],
      key = wizKeys[wizIdx],
      room = [belt].concat(allies.map(beltOf)).some(b => b.includes(null));
    card =
      `<div class="iv-card"><b>${esc(it.name)}</b><p>${esc(it.text)}</p><div class="iv-btns">` +
      (it.belt
        ? `<button class="ex-btn${invGive ? ' on' : ''}" data-act="give" type="button"${room ? '' : ' disabled'}>${room ? 'Onto a belt…' : 'Every belt is full'}</button>`
        : '') +
      (isDraught(id)
        ? `<button class="ex-btn" data-act="drink" data-w="-1" type="button"${hpOf(key) < maxHp(key) ? '' : ' disabled'}>${hpOf(key) < maxHp(key) ? 'Drink it now' : 'Not hurt'}</button>`
        : '') +
      (isRemedy(id) ? (invGive ? '' : remedyButtons(key)) : '') +
      (it.cure && !invGive ? cureButtons(null, true) : '') +
      (invGive ? '' : it.coat ? coatButtons(null, true) : elixirBtn(id)) +
      `<button class="ex-btn" data-act="unsel" type="button">Put down</button></div>` +
      `<div class="iv-note">${invGive ? 'Tap a face to put it on their belt.' : 'Or tap another slot to move it there.'}</div></div>`;
  }
  h +=
    `<div class="iv-page iv-pack"><div class="iv-lab"><span>Backpack</span><em>shared by the party</em></div>` +
    `<div class="iv-grid">${pack
      .slice(0, Math.max(PACK_SLOTS, pack.length))
      .map((x, i) => invCell('pack', i, x && x.id, x && x.n))
      .join('')}</div>` +
    card +
    `<div class="iv-money"><span class="iv-purse">${purse ? Money.html(purse) : ''}<small>${purse ? Money.say(purse) : 'Not a penny'}</small></span>` +
    (horse
      ? `<span class="iv-horse" title="${horse.hungry ? 'hungry: no faster than walking until stabled' : 'half the time on the roads; stabling ' + Money.say(STABLE_FEE) + ' a night at inns'}">🐎 ${esc(horse.name)}${horse.hungry ? ' (hungry)' : ''}</span>`
      : '') +
    `</div><div class="iv-spill" title="Spill from broken Echoes: quintessence, the stuff of magic">` +
    RING_ELS.map(e => {
      const n = spill[e] || 0;
      return `<span class="${n ? '' : 'z'}" title="${SPILL[e][0]}: ${n}"><img src="${crystalSrc(e)}" alt="">${n}</span>`;
    }).join('') +
    `</div></div></div>`;
  return h;
}
