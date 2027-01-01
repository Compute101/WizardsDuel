// The satchel's Techniques page: a fighter's path from Recruit to Champion.
'use strict';

// ── the Techniques tab: each fighter with you, and their path from Recruit to Champion (js/tech_path.js) ──
const fighterAllies = () => (isKid() ? [] : allies.filter(a => !a.wizard));
const pathOf = al => ({
  key: bodyKey(al),
  level: al.level || 0,
  basics: basicsOf(al),
  known: !!COMPANION_BASICS[al.key], // set ones are no surprise
  tech: al.tech || null,
  fixed: !isCompanion(al), // a hired hand never rises
  need: isCompanion(al) ? COMPANION_WINS.map(n => (n ? n + ' fights won' : '')) : []
});
function renderTechs() {
  const list = fighterAllies();
  if (!list.includes(allies[invWho]))
    invWho = allies.indexOf(list.find(a => TechPath.choosing(pathOf(a))) || list[0]);
  const al = allies[invWho],
    o = pathOf(al),
    next = isCompanion(al) && COMPANION_WINS[o.level + 1];
  const faces = list
    .map(
      a =>
        `<button class="iv-p${a === al ? ' on' : ''}" data-who="${allies.indexOf(a)}" type="button"><img src="${esc(allyFace(a))}" alt=""><span>${esc(String(a.name).split(' ')[0])}${TechPath.choosing(pathOf(a)) ? '<em class="tp-due"></em>' : ''}</span></button>`
    )
    .join('');
  return (
    `<div class="iv"><div class="iv-party">${faces}</div><div class="iv-page iv-who">` +
    `<div class="iv-head"><b>${esc(al.name)}</b><span class="iv-title">${levelName(o.level) || 'Recruit'}${next ? ` · ${al.wins || 0} of ${next} fights won` : ''}</span></div>` +
    TechPath.html(o, bagTech) +
    `</div></div>`
  );
}
