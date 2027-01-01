// The title screen: New Game, Load Game and the Test menu.
'use strict';

// ── title screen: New Game, Load Game (a list of this profile's wizards), the rest behind Test ──
// the 🧪 Test menu is only for the developer's own profile (the user's rule)
const TEST_PROFILE = 'kevvers';
function refreshTitle() {
  const tb = document.getElementById('btn-test'),
    tp = document.getElementById('title-test');
  if (tb) {
    const dev =
      String(profileNow().name || '')
        .trim()
        .toLowerCase() === TEST_PROFILE;
    tb.hidden = !dev;
    if (!dev && tp) {
      tp.hidden = true;
      tb.setAttribute('aria-expanded', 'false');
    }
  }
  const load = document.getElementById('btn-load-game'),
    note = document.getElementById('title-load-note');
  if (!load) return;
  const n = slotsOf(profileNow().id).length;
  load.disabled = !n;
  if (note) note.textContent = n ? n + ' saved wizard' + (n > 1 ? 's' : '') : 'No saved game yet';
}
let loadEl = null,
  loadConfirm = null;
function openLoad() {
  if (!loadEl) {
    loadEl = document.createElement('div');
    loadEl.id = 'load-overlay';
    loadEl.innerHTML =
      '<div class="pf-box ld-box"><div class="ld-head">Load Game</div><div class="ld-sub"></div><div class="ld-list"></div><button class="btn wd-back-btn ld-back" type="button">← Back</button></div>';
    document.body.appendChild(loadEl);
    loadEl.addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.classList.contains('ld-back')) {
        closeLoad();
        return;
      }
      const key = t.dataset.key;
      if (!key) return;
      if (t.classList.contains('ld-del')) {
        if (loadConfirm !== key) {
          loadConfirm = key;
          renderLoad();
          return;
        }
        try {
          localStorage.removeItem(key);
        } catch (e) {}
        if (key === saveKey) {
          saveKey = null;
          MAP = null;
        }
        loadConfirm = null;
        renderLoad();
        refreshTitle();
        if (!slotsOf(profileNow().id).length) closeLoad();
        return;
      }
      closeLoad();
      openExplore({ slot: key });
    });
  }
  loadConfirm = null;
  renderLoad();
  loadEl.classList.add('show');
}
function closeLoad() {
  if (loadEl) loadEl.classList.remove('show');
  loadConfirm = null;
  refreshTitle();
}
function renderLoad() {
  const who = profileNow(),
    list = slotsOf(who.id),
    H = window.ExploreHero;
  loadEl.querySelector('.ld-sub').textContent = who.name + '’s wizards';
  const ago = t =>
    t
      ? new Date(t).toLocaleString(undefined, {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        })
      : '';
  loadEl.querySelector('.ld-list').innerHTML = list.length
    ? list
        .map(({ key, s }) => {
          const h = s.hero,
            el = H && h ? H.ELEMS.find(e => e.id === h.elem) || {} : {};
          const title = h
            ? ({ young: 'Novice', middle: 'Journeyman', old: 'Hedge-Mage' }[h.age] || 'Wizard') +
              ' of ' +
              (el.name || '?')
            : 'Not made yet';
          const where = [s.place, ago(s.t)].filter(Boolean).join(' · ');
          const conf = loadConfirm === key;
          return (
            `<div class="ld-slot"><button type="button" class="pf-row ld-row" data-key="${key}">` +
            `<span class="ld-face" style="--ec:${el.col || '#c9a84c'}"><img alt="" data-face="${key}"></span>` +
            `<span class="pf-row-txt"><b>${escHtml((h && h.name) || 'Unnamed wizard')}</b><small>${escHtml(title)}</small><small>${escHtml(where)}</small></span>` +
            `<span class="ld-gold">${Money.short(savedPurse(s))}</span></button>` +
            `<button type="button" class="ld-del${conf ? ' on' : ''}" data-key="${key}" title="Delete this save">${conf ? 'Delete?' : '🗑'}</button></div>`
          );
        })
        .join('')
    : '<div class="pf-empty">No saved wizards yet. Start a New Game.</div>';
  // faces are painted from each hero's look (as in the game), after the list is up
  if (H)
    list.forEach(({ key, s }) => {
      if (!s.hero) return;
      H.def(s.hero)
        .then(d => {
          const img = loadEl.querySelector(`img[data-face="${key}"]`);
          if (img) img.src = d.face;
        })
        .catch(() => {});
    });
}
// the page may be ready before this script is: it waits for the dialogue files (js/dialogue.js)
const wireTitle = () => {
  const b = document.getElementById('btn-explore');
  if (b) b.addEventListener('click', () => openExplore());
  const fbb = document.getElementById('btn-field-battle');
  if (fbb) fbb.addEventListener('click', () => openExplore({ field: true }));
  const flb = document.getElementById('btn-front-lines');
  if (flb) flb.addEventListener('click', () => openExplore({ front: true }));
  const pitb = document.getElementById('btn-walk-pit');
  if (pitb) pitb.addEventListener('click', () => openExplore({ pit: true }));
  const brb = document.getElementById('btn-briar');
  if (brb) brb.addEventListener('click', () => openExplore({ briar: true }));
  const ldb = document.getElementById('btn-ledger');
  if (ldb) ldb.addEventListener('click', () => openExplore({ ledger: true }));
  const cs = document.getElementById('btn-cutscenes');
  if (cs) cs.addEventListener('click', () => openExplore({ cutscenes: true }));
  const rg = document.getElementById('btn-random-grad');
  if (rg) rg.addEventListener('click', () => openExplore({ random: true }));
  const nb = document.getElementById('btn-new-game'),
    lb = document.getElementById('btn-load-game');
  const tb = document.getElementById('btn-test'),
    tp = document.getElementById('title-test');
  if (nb)
    nb.addEventListener('click', () => {
      playTheme();
      openExplore({ fresh: true });
    });
  if (lb)
    lb.addEventListener('click', () => {
      if (!lb.disabled) openLoad();
    });
  if (tb && tp)
    tb.addEventListener('click', () => {
      tp.hidden = !tp.hidden;
      tb.setAttribute('aria-expanded', String(!tp.hidden));
    });
  refreshTitle();
  document.addEventListener('wd-profile-changed', refreshTitle);
  // the main theme follows the title screen as other screens come and go
  const ts = document.getElementById('title-screen');
  if (ts) new MutationObserver(titleMusic).observe(ts, { attributes: true, attributeFilter: ['class'] });
  // the splash's Play tap leads to the title: start the theme inside that tap, so phones allow it
  const sp = document.getElementById('btn-splash-play');
  if (sp) sp.addEventListener('click', playTheme);
  titleMusic();
};
