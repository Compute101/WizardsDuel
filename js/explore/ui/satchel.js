// The satchel: its tabs, the journal, and what its buttons do.
'use strict';

const crystalCache = {};
// a piece of the loot sheet (a quintessence crystal, a potion), as a small image
function pieceSrc(name) {
  if (crystalCache[name]) return crystalCache[name];
  const q = rects[name];
  if (!q || !atlases[q[4]]) return '';
  const c = document.createElement('canvas');
  c.width = q[2];
  c.height = q[3];
  c.getContext('2d').drawImage(atlases[q[4]], q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
  return (crystalCache[name] = c.toDataURL());
}
const crystalSrc = elm => pieceSrc('q_' + elm);
function openBag(tab) {
  if (FieldB && FieldB.active()) return toast('Not in the middle of a fight!');
  bagOpen = true;
  keys.clear();
  target = null;
  hideSay();
  if (tab) bagTab = tab;
  invSel = null;
  if (invWho >= allies.length) invWho = -1;
  bagRead = null;
  bagConfirm = null;
  renderBag();
  el.bag.hidden = false;
}
function closeBag() {
  bagOpen = false;
  el.bag.hidden = true;
  bagConfirm = null;
}
function bar(hp, mx) {
  const f = Math.max(0, Math.min(1, hp / mx));
  return `<span class="ex-bag-bar"><i style="width:${Math.round(f * 100)}%;background:${f > 0.5 ? '#5cc85c' : f > 0.25 ? '#e0b040' : '#e05050'}"></i></span><small>${Math.round(hp)} / ${mx}</small>`;
}
let bagTech = null; // the icon tapped on the Techniques tab
let bagVisitor = null; // whose face is tapped in the Visitors' Book
function renderBag() {
  const who = profileNow();
  el.bagWho.textContent = who.id === 'guest' ? 'Guest (not saved to a profile)' : who.name + '’s game';
  const tabs = [
    ['party', 'Party'],
    ...(fighterAllies().length ? [['tech', 'Techniques']] : []),
    ['pack', 'Backpack'],
    ['journal', 'Journal']
  ];
  if (!tabs.some(([k]) => k === bagTab)) bagTab = 'party';
  const due = fighterAllies().some(a => TechPath.choosing(pathOf(a)));
  el.bagTabs.innerHTML = tabs
    .map(
      ([k, n]) =>
        `<button class="ex-bag-tab${bagTab === k ? ' on' : ''}" data-tab="${k}" type="button">${n}${k === 'tech' && due ? '<em class="tp-due" title="A technique to choose"></em>' : ''}</button>`
    )
    .join('');
  el.bag
    .querySelector('.ex-bag-box')
    .classList.toggle('ex-inv-wide', bagTab === 'party' || bagTab === 'tech');
  el.bag.querySelector('.ex-bag-box').classList.toggle('ex-inv-pack', bagTab === 'pack');
  let h = '';
  if (bagTab === 'tech') h += renderTechs();
  else if (bagTab === 'party' || bagTab === 'pack') {
    h += bagTab === 'party' ? renderInventory() : renderPack();
  } else {
    const quest = Folk
      ? Folk.journal(folkApi)
          .split('\n')
          .filter(Boolean)
          .map(l => `<div class="ex-bag-task">${esc(l)}</div>`)
          .join('')
      : '';
    h +=
      `<div class="ex-bag-sec">Tasks</div>` +
      quest +
      (rescues.length
        ? rescues
            .map(
              r =>
                `<div class="ex-bag-task">Tell Old Marda at the Gleaners’ Rest, in Cindergate, that <b>${esc(r.name)}</b> is alive${r.where && MAP_NAMES[r.where] ? ' in ' + MAP_NAMES[r.where] : ''}.</div>`
            )
            .join('')
        : quest
          ? ''
          : '<div class="ex-bag-empty">Nothing promised.</div>');
    // the Visitors' Book: people from the Mainland you've run into (js/explore_travellers.js)
    if (window.ExploreTravellers)
      h += ExploreTravellers.book(folkApi, bagVisitor, () => bagOpen && bagTab === 'journal' && renderBag());
    const places = Object.keys(MAP_NAMES);
    h +=
      `<div class="ex-bag-sec">Places · ${places.filter(p => visited.has(p)).length} / ${places.length}</div><div class="ex-bag-places">` +
      places
        .map(
          p =>
            `<span class="${visited.has(p) ? '' : 'none'}">${visited.has(p) ? esc(MAP_NAMES[p].replace(/^the /, 'The ')) : '???'}</span>`
        )
        .join('') +
      `</div>`;
    const met = window.ExploreBands
      ? window.ExploreBands.BANDS.filter(b => bandState[b.id] && bandState[b.id].met)
      : [];
    if (met.length) {
      const now = Date.now(),
        R = window.ExploreBands.BAND_RULES;
      h +=
        `<div class="ex-bag-sec">Warbands</div>` +
        met
          .map(b => {
            const st = bandState[b.id];
            const how =
              st.beaten && now - st.beaten < R.respawnMs
                ? 'broken, for now'
                : st.tollUntil > now
                  ? st.robbed
                    ? 'robbed you blind'
                    : 'paid off, for now'
                  : b.mood === 'hostile'
                    ? 'out for blood'
                    : 'want their toll';
            return `<div class="ex-bag-task"><b style="color:${b.col}">${esc(cap(b.name))}</b> · ${esc(MAP_NAMES[b.map] || b.map)} · ${how}</div>`;
          })
          .join('');
    }
    const B = window.ExploreRooms.BOOKS,
      read = B.filter(b => booksRead.includes(b.id));
    // companions' banter you've overheard on the road (newest first)
    if (overheard.length)
      h +=
        `<div class="ex-bag-sec">Overheard</div>` +
        overheard
          .slice(0, 4)
          .map(
            o =>
              `<div class="ex-bag-task">` +
              o.lines
                .map(([w, t]) => `<b>${esc(w === 'you' ? yourName() : nameOfKey(w))}:</b> ${esc(t)}`)
                .join('<br>') +
              `</div>`
          )
          .join('');
    h += `<div class="ex-bag-sec">Lore · ${read.length} / ${B.length}</div>`;
    if (bagRead) {
      const b = B.find(x => x.id === bagRead);
      h += `<div class="ex-bag-book"><b>${esc(b.title)}</b><p>${esc(b.text)}</p><button class="ex-btn" data-act="unread" type="button">← All lore</button></div>`;
    } else
      h += read.length
        ? `<div class="ex-bag-books">` +
          read
            .map(
              b => `<button class="ex-bag-bk" data-book="${b.id}" type="button">📜 ${esc(b.title)}</button>`
            )
            .join('') +
          `</div>`
        : '<div class="ex-bag-empty">Books, letters and scraps turn up in the houses. The Collegium Library keeps its own.</div>';
    h +=
      `<div class="ex-bag-sec">Game</div><div class="ex-bag-row"><span class="ex-bag-name"><small>Saved automatically${who.id === 'guest' ? ' on this device as Guest' : ' to ' + esc(who.name) + '’s profile'}.</small></span>` +
      `<button class="ex-btn ex-bag-danger" data-act="restart" type="button">${bagConfirm === 'restart' ? 'Lose everything? Tap again' : 'Start over'}</button></div>`;
  }
  el.bagBody.innerHTML = h;
}
function bagClick(e) {
  const t = e.target.closest(
    '[data-tab],[data-act],[data-book],[data-who],[data-slot],[data-visitor],[data-tp],[data-tplearn]'
  );
  if (!t) return;
  if (t.dataset.tp) {
    bagTech = t.dataset.tp;
    return renderBag();
  }
  if (t.dataset.tplearn) {
    const al = allies[invWho],
      pair = al && techChoice(bodyKey(al), al.level || 0, al.tech);
    if (pair && pair.includes(t.dataset.tplearn)) {
      al.tech = t.dataset.tplearn;
      toast(`${al.name} has learnt ${basicInfo(al.tech).name}.`);
      save();
    }
    return renderBag();
  }
  if (t.dataset.who != null) {
    const w = +t.dataset.who;
    bagConfirm = null;
    if (bagTab === 'pack') {
      const id = invSel && itemAt(invSel);
      if (id && ITEMS[id].belt) {
        // the Backpack tab: put the picked-up item on this person's belt
        invWho = w;
        const i = invBelt().indexOf(null);
        if (i < 0) toast((w < 0 ? 'Your' : allies[w].name.split(' ')[0] + '’s') + ' belt is full.');
        else {
          const from = invSel;
          invMove(from, { where: 'belt', i });
          toast('Onto ' + (w < 0 ? 'your' : allies[w].name.split(' ')[0] + '’s') + ' belt.');
          // more left in the stack: keep it in hand, so the next face gets one too
          if (from.where === 'pack' && pack[from.i]) {
            invSel = from;
            return renderBag();
          }
        }
        invGive = false;
        return renderBag();
      }
      bagTab = 'party'; // nothing in hand: show them
    }
    invWho = w;
    invSel = null;
    bagTech = null;
    return renderBag();
  }
  if (t.dataset.slot) {
    invTap(t.dataset.slot, +t.dataset.i);
    return renderBag();
  }
  if (t.dataset.tab) {
    bagTab = t.dataset.tab;
    bagTech = null;
    invSel = null;
    bagRead = null;
    bagConfirm = null;
  } else if (t.dataset.visitor) {
    bagVisitor = bagVisitor === t.dataset.visitor ? null : t.dataset.visitor;
  } else if (t.dataset.book) {
    bagRead = t.dataset.book;
  } else {
    const a = t.dataset.act;
    if (a === 'drink') {
      if (t.dataset.w) invWho = +t.dataset.w;
      invDrink();
      renderHp();
      renderSpill();
      save();
    } else if (a === 'coat') {
      invCoat(+t.dataset.w);
      save();
    } else if (a === 'cure') {
      if (t.dataset.w) invWho = +t.dataset.w;
      invCure();
      renderHp();
      save();
    } else if (a === 'elixir') {
      invElixir();
      renderTired();
      save();
    } else if (a === 'unsel') invSel = null;
    else if (a === 'dress') {
      const al = allies[+t.dataset.w];
      dressPerson(+t.dataset.w, t.dataset.g != null ? +t.dataset.g : null);
      renderHp();
      renderSpill();
      save();
    } else if (a === 'give') invGive = !invGive;
    else if (a === 'tobelt') {
      invWho = +t.dataset.w; // whose belt: -1 yours, else an ally's
      const i = invBelt().indexOf(null);
      if (i >= 0) invMove(invSel, { where: 'belt', i });
      toast('Onto ' + (invWho < 0 ? 'your' : allies[invWho].name.split(' ')[0] + '’s') + ' belt.');
    } else if (a === 'topack') invMove(invSel, { where: 'pack', i: -1 });
    else if (a === 'book') {
      closeBag();
      openBook();
      return;
    } else if (a === 'look') {
      closeBag();
      createHero(true);
      return;
    } else if (a === 'unread') bagRead = null;
    else if (a === 'dismiss') {
      const i = +t.dataset.i;
      if (bagConfirm === 'dismiss' + i) {
        const al = allies[i];
        invWho = -1;
        bagConfirm = null;
        if (isCompanion(al)) sendHome(al);
        else {
          allies.splice(i, 1);
          unbelt(al);
          toast(al.name + (al.hire ? ' goes looking for other work.' : ' heads back to the gate.'));
        }
        renderSpill();
        save();
      } else {
        bagConfirm = 'dismiss' + i;
      }
    } else if (a === 'talkal') {
      const al = allies[+t.dataset.i];
      if (al) {
        closeBag();
        talkAlly(al);
      }
      return;
    } else if (a === 'recall') {
      const al = waiting[+t.dataset.i];
      if (al && atHome(al) && allies.length < MAX_ALLIES && !al.sulk && !(al.study && !studyDone(al))) {
        bringAlong(al);
        renderSpill();
        save();
      }
    } else if (a === 'restart') {
      if (bagConfirm === 'restart') {
        bagConfirm = null;
        startOver();
        return;
      }
      bagConfirm = 'restart';
    }
  }
  renderBag();
}
async function startOver() {
  closeBag();
  try {
    if (saveKey) localStorage.removeItem(saveKey);
  } catch (e) {}
  applySave(null);
  renderSpill();
  renderHp();
  renderClock();
  await createHero(false);
  await enterMap(START.map, START.spawn);
  toast('A fresh start, at the gates of Wrenford.');
}
