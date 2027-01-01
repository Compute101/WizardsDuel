// The box people talk in: choices, long speeches in pages, and looking at things.
'use strict';

// ── dialogs: the inspect box with buttons ──
// sayFace: whose face the box shows (set by inspect() when you talk to someone, null for things)
let sayFace = null;
function setSayFace(src) {
  const f = el.say.querySelector('.ex-say-face');
  if (src) {
    f.onerror = () => {
      f.hidden = true;
      el.say.classList.remove('has-face');
    };
    f.src = src;
    f.hidden = false;
    el.say.classList.add('has-face');
  } else {
    f.hidden = true;
    f.removeAttribute('src');
    el.say.classList.remove('has-face');
  }
}
// what's said, with *a word* leaned on set in italics (dialogue/README.md)
function sayWords(box, text) {
  box.textContent = '';
  String(text)
    .split(/\*([^*\n]+)\*/)
    .forEach((bit, i) => {
      if (!bit) return;
      if (i % 2) {
        const em = document.createElement('em');
        em.textContent = bit;
        box.appendChild(em);
      } else box.appendChild(document.createTextNode(bit));
    });
}
function showDialog(title, text, choices) {
  setSayFace(sayFace);
  el.say.querySelector('.ex-say-name').textContent = title;
  sayWords(el.say.querySelector('.ex-say-text'), text);
  el.say.querySelectorAll('.ex-rest,.ex-choice').forEach(b => b.remove());
  const row = document.createElement('div');
  row.className = 'ex-choice';
  for (const c of choices || []) {
    const b = document.createElement('button');
    b.className = 'ex-btn';
    b.type = 'button';
    const pic = isKid() && /^(\p{Extended_Pictographic}\S*)\s+(.+)$/su.exec(c.label);
    if (pic) {
      // a little explorer may not read yet: a big picture (the choice's own, else its emoji) over the word
      b.classList.add('ex-pic');
      const i = document.createElement('i'),
        w = document.createElement('span');
      if (c.pic) i.innerHTML = c.pic;
      else i.textContent = pic[1];
      w.textContent = pic[2];
      b.append(i, w);
    } else b.textContent = c.label;
    b.disabled = !!c.disabled;
    b.onclick = ev => {
      ev.stopPropagation();
      hideSay();
      c.fn && c.fn();
      renderSpill();
      renderHp();
      save();
    };
    row.appendChild(b);
  }
  if (choices && choices.length) el.say.appendChild(row);
  el.say.hidden = false;
  el.hint.classList.add('fade');
  paginateSay(text);
}
// ── long speeches come a page at a time: the text is cut at paragraphs (sentences when a paragraph
// is too long alone) into pages that fit SAY_MAX_H of the screen; a tap, E or Space reads on, and the
// buttons only show on the last page ──
const SAY_MAX_H = 0.58;
let sayPages = null,
  sayPage = 0;
function sayExtras() {
  return [...el.say.querySelectorAll('.ex-rest,.ex-choice')];
}
function sayMoreEl() {
  let m = el.say.querySelector('.ex-say-more');
  if (!m) {
    m = document.createElement('div');
    m.className = 'ex-say-more';
    el.say.appendChild(m);
  }
  return m;
}
function paginateSay(text) {
  sayPages = null;
  sayPage = 0;
  const old = el.say.querySelector('.ex-say-more');
  if (old) old.remove();
  const box = el.say,
    tx = box.querySelector('.ex-say-text'),
    H = (el.root.clientHeight || innerHeight) * SAY_MAX_H;
  if (!text || box.offsetHeight <= H) return;
  const extras = sayExtras(),
    more = sayMoreEl();
  const fits = (str, last) => {
    sayWords(tx, str.trim());
    extras.forEach(x => (x.hidden = !last));
    more.hidden = last;
    more.textContent = '▸ Tap to read on (9/9)';
    return box.offsetHeight <= H;
  };
  // chunks keep their own trailing break, so joining them gives back the text
  const chunks = [];
  for (const para of text.split(/(?<=\n\s*\n)/)) {
    if (fits(para, false)) {
      chunks.push(para);
      continue;
    }
    chunks.push(...para.split(/(?<=[.!?…]["”'’)]?\s+)/));
  }
  const pages = [];
  let i = 0;
  while (i < chunks.length) {
    if (fits(chunks.slice(i).join(''), true)) {
      pages.push(chunks.slice(i).join(''));
      break;
    }
    let j = i + 1;
    while (j < chunks.length && fits(chunks.slice(i, j + 1).join(''), false)) j++;
    if (j === chunks.length && j - 1 > i) j--; // the rest didn't fit with the buttons: leave some for a last page
    pages.push(chunks.slice(i, j).join(''));
    i = j;
  }
  if (pages.length < 2) {
    sayWords(tx, text);
    extras.forEach(x => (x.hidden = false));
    more.remove();
    return;
  }
  sayPages = pages;
  showSayPage(0);
}
function showSayPage(n) {
  sayPage = n;
  const last = n === sayPages.length - 1,
    more = sayMoreEl();
  sayWords(el.say.querySelector('.ex-say-text'), sayPages[n].trim());
  sayExtras().forEach(x => (x.hidden = !last));
  more.hidden = last;
  more.textContent = '▸ Tap to read on (' + (n + 1) + '/' + sayPages.length + ')';
}
// a tap on the box (or E / Space / Enter): the next page, or close it after the last
function sayNext() {
  if (sayPages && sayPage < sayPages.length - 1) {
    showSayPage(sayPage + 1);
    return;
  }
  // during a scene (a lecture's questions) a question with choices must be answered: closing it
  // would leave the scene waiting for an answer that never comes, and you frozen in your seat
  if (scene && el.say.querySelector('.ex-choice')) return;
  hideSay();
}

function loreOf(o) {
  return o.npc ? ['…', ''] : (MAP.lore || {})[o.lore];
}
function showSay(o) {
  const L = loreOf(o);
  if (!L) return;
  setSayFace(null);
  // a college's lore says so if it's yours (js/explore_colleges.js)
  const L1 = L[1] + (window.ExploreColleges ? ExploreColleges.loreNote(o.lore, folkApi) : '');
  el.say.querySelector('.ex-say-name').textContent = L[0];
  el.say.querySelector('.ex-say-text').textContent = L1;
  const R = (REST[MAP.id] || {})[o.lore],
    key = wizKeys[wizIdx];
  el.say.querySelectorAll('.ex-rest,.ex-choice').forEach(b => b.remove());
  let btn;
  if (R) {
    btn = document.createElement('button');
    btn.className = 'ex-btn ex-rest';
    btn.type = 'button';
    const to = sleepTo(key, R[0]);
    btn.textContent =
      (to > hpOf(key)
        ? '🛏 Sleep (' + hpOf(key) + ' → ' + to + ' HP)'
        : sleepy()
          ? '🛏 Sleep (8 hours)'
          : '🛏 Not tired yet') + (R[0] >= SLEEP_HEAL.bed && (to > hpOf(key) || sleepy()) ? stableTag() : '');
    btn.disabled = to <= hpOf(key) && !sleepy();
    btn.onclick = ev => {
      ev.stopPropagation();
      const st = R[0] >= SLEEP_HEAL.bed ? stabling() : graze(),
        t = sleep(R[0]);
      save();
      hideSay();
      toast(R[1] + ' You wake at ' + t + '.' + st);
    };
    el.say.appendChild(btn);
  }
  el.say.hidden = false;
  el.hint.classList.add('fade');
  paginateSay(L1);
}
// at a door, the building (or the lamp or statue by it) can still be inspected: the second button, or Q
function lookAtDoor() {
  if (!nearLook || busy) return;
  near = nearLook;
  inspect();
}
function hideSay() {
  if (el.say) el.say.hidden = true;
  sayPages = null;
  dropFocus();
}
// a tapped button (✋ Inspect, a dialog choice) keeps focus after it hides, and Chrome then flashes
// a highlight on later taps; hand focus back to the page
function dropFocus() {
  const a = document.activeElement;
  if (a && a !== document.body && el.root && el.root.contains(a) && a.blur) a.blur();
}
function inspect() {
  if (!near) return;
  sayFace = near.npc ? npcFace(near.npc) : null;
  talkFocus = near.npc ? { x: near.npc.x, y: near.npc.y, who: near.npc } : null;
  if (near.npc && Math.abs(near.npc.x - wiz.x) > 4) wiz.face = near.npc.x > wiz.x ? 1 : -1; // turn to them
  if (near.npc) talkTo(near.npc);
  else if (isKid() && window.TownHouses && TownHouses.kidInspect(near, folkApi))
    return; // hide and seek
  else if (Briar_ && !isKid() && Briar_.inspect(near, folkApi))
    return; // thorns
  else if (!(Folk && !isKid() && Folk.inspect(near, folkApi)) && !roomAct(near)) showSay(near);
}
