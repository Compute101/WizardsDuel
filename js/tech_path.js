// A fighter's path from Recruit to Champion, as a tree of icons: the satchel's Techniques tab (js/explore.js) and the
// Front Lines' camp (js/front_lines.js) both draw it. What's learnt when comes from js/duel/fighters/techniques.js (TECHS, BASICS, PERKS,
// techsFrom, techChoice); the icons are WheelArt's (`tech_<id>` in js/wheel_art.js). Tap an icon to read it; the
// weapon technique is chosen here. The caller keeps `sel` (the icon picked) and handles data-tp (an icon) and
// data-tplearn (the choice).
const TechPath = (() => {
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const RANKS = ['Recruit', 'Veteran', 'Elite', 'Champion'];
  const ico = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-${id}"/></svg>`;
  // o = {key, level, basics, known (a named companion's: no surprise), tech (the weapon technique chosen first), fixed (a hired hand: never rises)}
  // → [{at, id, icon, name, kind, text, state: 'have' | 'choose' | 'later'}], in the order they're learnt
  function nodes(o) {
    const d = FIGHTER_DEFS[o.key] || {},
      lv = o.level || 0,
      pair = d.techs || [],
      from = d.techFrom || 2,
      out = [];
    const add = (at, id, icon, name, kind, text, state) =>
      out.push({ at, id, icon, name, kind, text, state: state || (lv >= at ? 'have' : 'later') });
    const P = PERKS[d.perk];
    if (!P)
      add(
        0,
        'acts',
        'attack',
        'Fight',
        'Every fighter',
        'Attack, Guard and Grapple: all a recruit knows. A Guard stops an Attack, a Grapple gets past a Guard, and an Attack beats a Grapple.'
      );
    else
      P.grows.forEach((t, at) => {
        if (t) add(at, 'perk' + at, 'perk_' + d.perk, P.name, at ? 'Their own, better' : 'Their own', t);
      });
    // the weapon's two: one first, which you choose, and the other at Champion
    const own = t =>
      t !== 'taunt'
        ? ''
        : d.tauntBlow
          ? ' Theirs comes with an Attack.'
          : d.tauntReach
            ? ` Theirs carries ${d.tauntReach} tiles.`
            : '';
    const T = (at, t, state) =>
      add(at, t, 'tech_' + t, TECHS[t].name, 'Weapon technique', cap(TECHS[t].text) + '.' + own(t), state);
    const open = pair.length > 1 && !o.tech && lv < TECH_SECOND;
    if (open) {
      const now = !!techChoice(o.key, lv, o.tech);
      pair.forEach(t => T(from, t, now ? 'choose' : 'later'));
      add(
        TECH_SECOND,
        'other',
        'tech_other',
        'The other one',
        'Weapon technique',
        `Whichever of ${pair.map(t => TECHS[t].name).join(' and ')} they didn’t learn first.`
      );
    } else {
      const at = techsFrom(o.key, o.tech || null);
      pair.forEach(t => T(at[t], t));
    }
    (o.basics || []).forEach((id, i) => {
      const at = BASIC_LEVELS[i],
        b = basicInfo(id);
      if (lv >= at || o.known) add(at, id, 'tech_' + id, b.name, 'Physical technique', cap(b.text) + '.');
      else
        add(
          at,
          'gift' + i,
          'tech_gift',
          'A gift',
          'Physical technique',
          'Whatever they turn out to have a gift for. You’ll see when they get there.'
        );
    });
    return out.filter(n => !o.fixed || n.at <= lv).sort((a, b) => a.at - b.at);
  }
  const choosing = o => nodes(o).some(n => n.state === 'choose');
  // the tree, and what the picked icon does. o.need: [words under each rank]
  function html(o, sel) {
    const all = nodes(o),
      lv = o.level || 0,
      pick =
        all.find(n => n.id === sel) ||
        all.find(n => n.state === 'choose') ||
        all.filter(n => n.state === 'have').pop() ||
        all[0];
    let h = `<div class="tp" style="--tp-done:${lv / 3}">`;
    RANKS.forEach((r, i) => {
      const here = all.filter(n => n.at === i),
        choose = here.filter(n => n.state === 'choose' || (n.kind === 'Weapon technique' && here.length > 1));
      const fork =
        !o.tech && choose.filter(n => n.kind === 'Weapon technique' && n.id !== 'other').length > 1;
      const btn = n =>
        `<button type="button" class="tp-n tp-${n.state}${n === pick ? ' on' : ''}" data-tp="${n.id}" aria-label="${esc(n.name)}">${ico(n.icon)}<span>${esc(n.name)}</span></button>`;
      const forked = fork ? here.filter(n => n.kind === 'Weapon technique') : [];
      h +=
        `<div class="tp-col${i <= lv ? ' done' : ''}${i === lv ? ' now' : ''}"><div class="tp-rank"><b>${r}</b><small>${esc((o.need && o.need[i]) || '')}</small><i></i></div>` +
        (forked.length ? `<div class="tp-fork">${forked.map(btn).join('<em>or</em>')}</div>` : '') +
        here
          .filter(n => !forked.includes(n))
          .map(btn)
          .join('') +
        `</div>`;
    });
    h += `</div>`;
    if (pick)
      h +=
        `<div class="tp-card tp-${pick.state}">${ico(pick.icon)}<div><b>${esc(pick.name)}</b><small>${pick.kind} · ${pick.state === 'have' ? 'learnt' : pick.state === 'choose' ? 'choose one; the other comes at Champion' : 'at ' + RANKS[pick.at]}</small><p>${esc(pick.text)}</p>` +
        (pick.state === 'choose'
          ? `<button type="button" class="ex-btn tp-learn" data-tplearn="${pick.id}">Learn ${esc(pick.name)}</button>`
          : '') +
        `</div></div>`;
    return h;
  }
  // a row of small icons: what they know
  const row = o =>
    `<span class="tp-row">${nodes(o)
      .filter(
        (n, i, l) => n.state === 'have' && n.id !== 'acts' && !l.slice(0, i).some(x => x.icon === n.icon)
      )
      .map(n => `<span title="${esc(n.name + ': ' + n.text)}">${ico(n.icon)}</span>`)
      .join('')}</span>`;
  return { nodes, html, row, choosing, ico };
})();
window.TechPath = TechPath;
