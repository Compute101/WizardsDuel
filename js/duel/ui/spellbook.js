// The spell book: where each ability sits on its wheels, outside battle.

// ── THE SPELL BOOK: where each ability sits on its wheel (outside battle) ──
// One wheel per category, a sector per element. Tap an ability (on the wheel or in the list), then a
// sector of the same wheel to move it there; one already there swaps into its old place. Banned
// sectors take nothing. Saved per profile and wizard (spellbookSet); the AI keeps the default.
// Explore opens it for your own wizard with `own` = {cfg, lo, owner, onSave(lo|null)}: that one wizard
// only, kept in the Explore save instead of the profile.
const sb = { key: null, lo: null, sel: null, own: null };
const SB_CATS = ['damage', 'protect', 'dispel'];

function sbOwner() {
  return spellbookOwner(hasProfiles() && Profiles.active() ? Profiles.active().id : null);
}

function sbItems(cfg) {
  return loadoutItems(cfg).map(it => {
    if (it.sp) return Object.assign(it, { name: sigName(it.sp), icon: sigIcon(it.sp), elem: it.sp.el.elem });
    if (it.id === 'skin') {
      const sk = Object.assign({}, SKIN_DEFAULT, cfg.skin || {});
      return Object.assign(it, { name: sk.name, icon: sk.icon, col: sk.col, skin: sk });
    }
    return Object.assign(it, { name: 'Cleanse Self', icon: '✨', col: '#e8d8a0' });
  });
}

function openSpellbook(key, own) {
  const keys = Object.keys(CHAR_DEFS);
  sb.own = own || null;
  sb.key = own ? key : keys.includes(key) ? key : keys[0];
  sb.sel = null;
  sbLoad();
  const ov = document.getElementById('spellbook-overlay');
  ov.classList.toggle('own', !!own);
  ov.classList.add('show');
  renderSpellbook();
}

function sbCfg() {
  return sb.own ? sb.own.cfg : CHAR_DEFS[sb.key];
}

function sbLoad() {
  sb.lo = resolveLoadout(sbCfg(), sb.own ? sb.own.lo : spellbookGet(sbOwner(), sb.key));
}

function sbSave() {
  const def = resolveLoadout(sbCfg(), null);
  const same = Object.keys(def).every(k => def[k] === sb.lo[k]),
    lo = same ? null : Object.assign({}, sb.lo);
  if (sb.own) {
    sb.own.lo = lo;
    sb.own.onSave(lo);
  } else spellbookSet(sbOwner(), sb.key, lo);
}

function sbStep(d) {
  const keys = Object.keys(CHAR_DEFS);
  sb.key = keys[(keys.indexOf(sb.key) + d + keys.length) % keys.length];
  sb.sel = null;
  sbLoad();
  renderSpellbook();
}

function sbItemAt(items, cat, elem) {
  return items.find(it => it.cat === cat && sb.lo[it.id] === elem) || null;
}

function sbTap(cat, elem) {
  const cfg = sbCfg(),
    items = sbItems(cfg),
    here = sbItemAt(items, cat, elem),
    sel = sb.sel && items.find(it => it.id === sb.sel);
  if ((cfg.forbidden || []).includes(elem)) return;
  if (sel && sel.cat === cat && (!here || here.id !== sel.id)) {
    const from = sb.lo[sel.id];
    sb.lo[sel.id] = elem;
    if (here) sb.lo[here.id] = from; // swap places
    sb.sel = null;
    sbSave();
  } else sb.sel = here && (!sel || here.id !== sel.id) ? here.id : null;
  renderSpellbook();
}

function sbWheelSvg(cfg, cat, items) {
  const R0 = 26,
    R1 = 92,
    step = (Math.PI * 2) / ELEMENTS.length,
    pt = (r, a) => (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1),
    sel = sb.sel && items.find(it => it.id === sb.sel),
    aiming = sel && sel.cat === cat,
    ART = { skin: 'hide', cleanse: 'cleanse' };
  let html = WheelArt.back(R1),
    marks = '';
  ELEMENTS.forEach((el, i) => {
    const a0 = -Math.PI / 2 - step / 2 + i * step,
      a1 = a0 + step,
      am = (a0 + a1) / 2,
      banned = (cfg.forbidden || []).includes(el.id),
      it = banned ? null : sbItemAt(items, cat, el.id),
      unl = !banned && !it && !!cfg.known && !(cfg.known.elems || []).includes(el.id),
      col = it ? it.col || elemById(it.elem).col : el.col,
      cls =
        'sb-seg' +
        (banned ? ' off' : '') +
        (it ? ' item' : '') +
        (it && it.id === sb.sel ? ' sel' : '') +
        (aiming && !banned && !(it && it.id === sb.sel) ? ' target' : '');
    const d = `M${pt(R0, a0)} L${pt(R1, a0)} A${R1} ${R1} 0 0 1 ${pt(R1, a1)} L${pt(R0, a1)} A${R0} ${R0} 0 0 0 ${pt(R0, a0)} Z`;
    const tip = banned
      ? el.name + ': banned'
      : it
        ? it.name + ' (in the ' + el.name + ' slot)'
        : 'Plain ' + el.name + ' ' + ELEM_CATS[cat].verb + (unl ? ' (not learnt yet)' : '');
    html +=
      `<path class="${cls}" d="${d}" data-cat="${cat}" data-elem="${el.id}" ` +
      `style="fill:${banned ? '#1c1a26' : WheelArt.grad(col, R1)};fill-opacity:${banned ? 0.75 : it ? 0.95 : unl ? 0.2 : 0.42}"><title>${tip}</title></path>`;
    const ix = 70 * Math.cos(am),
      iy = 70 * Math.sin(am),
      nx = (45 * Math.cos(am)).toFixed(1),
      ny = (45 * Math.sin(am)).toFixed(1);
    marks += WheelArt.icon(
      banned ? 'banned' : it ? ART[it.id] || it.elem : unl ? 'unlearnt' : el.id,
      ix,
      iy,
      17,
      {
        col: banned ? '#ff6677' : unl ? '#9a94a8' : '#fff4d6',
        img: it && it.sp && WheelArt.abilityImg(it.id),
        star: !!(it && it.sp),
        dim: banned
      }
    );
    const nm = it ? it.name.split(' ')[0] : el.name; // an ability shows its own name; hover says whose slot it took
    marks += `<text class="sb-elname${it ? ' item' : ''}" style="font-size:${nm.length > 7 ? 5.5 : 7}px" x="${nx}" y="${ny}">${nm}</text>`;
  });
  html +=
    WheelArt.lines([[R0, R1]], ELEMENTS.length) +
    marks +
    WheelArt.rim(R1, ELEMENTS.length, { band: 10 }) +
    WheelArt.hub(R0 - 3) +
    WheelArt.icon(cat, 0, 0, 22, { col: '#f0cc6a' });
  return `<svg class="sb-wheel" viewBox="-106 -106 212 212">${html}</svg>`;
}

// a WheelArt icon inline in HTML (chips, headings), with the signature star if asked
function sbIco(id, star, img) {
  WheelArt.install();
  if (img) return `<img class="sb-inline sb-inline-img" src="${img}" alt="">`;
  return (
    `<svg class="sb-inline" viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-${id}"/></svg>` +
    (star
      ? `<svg class="sb-inline sb-inline-star" viewBox="0 0 24 24" aria-hidden="true"><use href="#wi-star"/></svg>`
      : '')
  );
}

function renderSpellbook() {
  const cfg = sbCfg(),
    items = sbItems(cfg),
    sel = sb.sel && items.find(it => it.id === sb.sel),
    prof = hasProfiles() && Profiles.active();
  document.getElementById('sb-face').src =
    sb.own && cfg.face ? cfg.face : 'portraits/small/' + sb.key + '.jpg';
  const nm = document.getElementById('sb-name');
  nm.textContent = cfg.name;
  nm.style.color = cfg.col || '#f0cc6a';
  document.getElementById('sb-owner').textContent = sb.own
    ? sb.own.owner
    : prof
      ? prof.name + "'s spell book"
      : 'Guest spell book (make a profile to keep your own)';
  document.getElementById('sb-wheels').innerHTML = SB_CATS.map(cat => {
    const list = items.filter(it => it.cat === cat);
    return (
      `<div class="sb-cat"><div class="sb-cat-title">${sbIco(cat)} ${ELEM_CATS[cat].name}</div>` +
      sbWheelSvg(cfg, cat, items) +
      `<div class="sb-chips">` +
      (list.length
        ? list
            .map(
              it =>
                `<button class="sb-chip${it.id === sb.sel ? ' sel' : ''}" data-id="${it.id}" type="button">` +
                `${sbIco(it.id === 'skin' ? 'hide' : it.id === 'cleanse' ? 'cleanse' : it.elem, !!it.sp, it.sp && WheelArt.abilityImg(it.id))} ${it.name}<small>${elemById(sb.lo[it.id]) ? 'in ' + elemById(sb.lo[it.id]).name : 'no slot'}${sbUnlearnt(cfg, it) ? ' · not learnt yet' : ''}</small></button>`
            )
            .join('')
        : '<span class="sb-none">No abilities on this wheel</span>') +
      `</div></div>`
    );
  }).join('');
  const lostName = it => {
    const e = elemById(sb.lo[it.id]);
    return e ? e.name : '?';
  };
  document.getElementById('sb-help').innerHTML = sel
    ? `<b>${sbIco(sel.id === 'skin' ? 'hide' : sel.id === 'cleanse' ? 'cleanse' : sel.elem)} ${sel.name}</b>` +
      (sel.elem ? ` is a ${elemById(sel.elem).name} spell wherever it sits.` : '.') +
      ` It's in the ${lostName(sel)} slot, so you can't cast a plain ${lostName(sel)} ${ELEM_CATS[sel.cat].verb.toLowerCase()}.` +
      ` <b>Tap another sector of the ${ELEM_CATS[sel.cat].name} wheel</b> to move it there (an ability there swaps places).`
    : "Every ability takes a sector of its wheel, and that element's plain spell gives way to it. <b>Tap an ability</b>, then a sector of the same wheel to move it. Banned sectors (⛔) take nothing. Seal Ward has no sector: while your ward is unsealed, its own element's sector seals it.";
}

// a made wizard's hide or Cleanse it hasn't learnt yet (it still takes its sector, ready for when it does)
function sbUnlearnt(cfg, it) {
  const k = cfg.known;
  if (!k) return false;
  if (it.id === 'skin') return !k.skin;
  if (it.id === 'cleanse') return !(k.cats || []).includes('dispel') || !knowsGlyphs(k, GLYPH_SETS.dispel);
  return false;
}

function closeSpellbook() {
  document.getElementById('spellbook-overlay').classList.remove('show');
}

function sbReset() {
  if (sb.own) {
    sb.own.lo = null;
    sb.own.onSave(null);
  } else spellbookSet(sbOwner(), sb.key, null);
  sb.sel = null;
  sbLoad();
  renderSpellbook();
}

function wireSpellbook() {
  const ov = document.getElementById('spellbook-overlay');
  ov.addEventListener('click', e => {
    const seg = e.target.closest('.sb-seg');
    if (seg) return sbTap(seg.dataset.cat, seg.dataset.elem);
    const chip = e.target.closest('.sb-chip');
    if (chip) {
      sb.sel = sb.sel === chip.dataset.id ? null : chip.dataset.id;
      return renderSpellbook();
    }
  });
  document.getElementById('sb-prev').addEventListener('click', () => sbStep(-1));
  document.getElementById('sb-next').addEventListener('click', () => sbStep(1));
  document.getElementById('sb-reset').addEventListener('click', sbReset);
  document.getElementById('sb-done').addEventListener('click', closeSpellbook);
}
