// Your own wizard: making one, how they look, their staff toppers and spell book.
'use strict';

// a random wizard who has sat Finals, as the Senior Tutor records it: three electives (never the barred
// one) and Matriculation's tasks done; Agathe's errand already taken (for testing the forest)
async function randomGraduate() {
  stopTheme();
  hero = await window.ExploreHero.randomHero();
  await useHero();
  const ban = oppOf(hero.elem),
    pool = ELEM_IDS.filter(e => e !== hero.elem && e !== ban);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  graduate(pool.slice(0, 3));
  Object.assign(quests.wren || (quests.wren = {}), {
    stage: 2,
    // a college of its own (js/explore_colleges.js), as if chosen at matriculation
    college: ['founders', 'orrin', 'lantern'][Math.floor(Math.random() * 3)],
    finals: true,
    library: true,
    lab: true,
    schools: true,
    spar1: true
  });
  // Agathe's letter already taken and the Moriquende found, so the forest is a world-map trip away;
  // you start in Wrenford, so Corvanthe (east) is as near as Elfhome (west)
  Object.assign(quests.forest || (quests.forest = {}), { asked: true });
  found.add('moriquende');
  save();
  if (MAP && MAP.id === 'wrenford') findDoors(); // your rooms and the lecturers' (js/explore_colleges.js)
  toast(
    hero.name +
      ', a graduate of ' +
      [hero.elem].concat(pool.slice(0, 3)).map(cap).join(', ') +
      '. Barred: ' +
      cap(ban) +
      '.'
  );
}

// a small face: the portrait thumbnail, or a made wizard's own
function exploreFaceSrc(key) {
  const c = chars && chars[key];
  return (c && c.face) || 'portraits/small/' + key + '.jpg';
}
// ── your own wizard (js/explore_hero.js) ──
// hero (saved) is the record from the creator; its character entry goes in as 'hero' here and in the
// duel engine's CHAR_DEFS, first in wizKeys. While you have one, the roster switcher is hidden.
// the duel's spell book (js/duel/ui/spellbook.js), for your own wizard only, kept in this save
function openBook() {
  if (!hero || !chars.hero || typeof openSpellbook !== 'function') return;
  openSpellbook('hero', {
    cfg: chars.hero,
    lo: book,
    owner: hero.name + "'s spell book (kept with this game)",
    onSave: lo => {
      book = lo;
      chars.hero.book = lo;
      save();
    }
  });
}
async function useHero() {
  if (!hero || !window.ExploreHero) return;
  const d = await window.ExploreHero.def(hero);
  chars.hero = d;
  if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = d;
  applyMagic();
  if (wizKeys[0] !== 'hero') wizKeys.unshift('hero');
  el.root.querySelectorAll('#ex-prev,#ex-next').forEach(b => (b.hidden = true));
  setWizard(0);
  if (npcLookFor !== lookKey()) {
    await prepNpcs();
    if (MAP && !MAP.interior) spawnBands();
  }
}
// ── people painted from the hero figures (js/explore_hero.js), always nudged off your own look ──
// The hostile crews' bandit mages ('bandit_<id>', ExploreBands BANDS' `bandit`), the lone bandit mages who
// lead crews in rooms ('rogue_<n>', ROGUES) and Wrenford's townsfolk with a `look` (ExploreFolk FOLK).
// Each becomes a character entry in chars and the duel engine's CHAR_DEFS; folk keep their sprite and face.
let toppers = []; // the staff toppers this wizard has earned (saved); the starters are always there
// a topper won (from a bandit mage, a quest, a shop): it's yours to fit now, or later with Change look
function earnTopper(id, how) {
  const H = window.ExploreHero,
    t = H && H.TOPPERS.find(q => q.id === id);
  if (!t) return false;
  if (toppers.includes(id) || H.STARTER_TOPPERS.includes(id)) return false;
  toppers.push(id);
  save();
  if (!hero) {
    toast('A staff topper: ' + t.name + '.');
    return true;
  }
  showDialog(
    'A Staff Topper: ' + t.name,
    (how ? how + '. ' : '') +
      'It would fit your staff. (You can change it any time with Change look, in the satchel.)',
    [
      {
        label: 'Fit it now',
        fn: async () => {
          hero.topper = id;
          await useHero();
          save();
          toast('Your staff wears the ' + t.name + ' now.');
        }
      },
      { label: 'Keep it for later', fn: () => toast('The ' + t.name + ' goes in your satchel.') }
    ]
  );
  return true;
}
async function createHero(edit) {
  creating = true;
  keys.clear();
  target = null;
  hideSay();
  syncMusic();
  playTheme();
  let h;
  try {
    h = await window.ExploreHero.open(el.root, {
      hero: edit ? hero : null,
      edit: !!edit,
      toppers: edit ? toppers : []
    });
    if (h) {
      if (!edit) book = null; // a new wizard starts with the default layout
      hero = h;
      await useHero();
      save();
    } // saved before the intro, so closing during it loses nothing
    // a new wizard gets the introduction scroll, with the theme playing on under it
    if (h && !edit && window.ExploreIntro && !isKid()) await window.ExploreIntro.play(el.root, h);
  } finally {
    stopTheme();
    creating = false;
    syncMusic();
  }
  return h;
}
function setWizard(i) {
  wizIdx = (i + wizKeys.length) % wizKeys.length;
  const key = wizKeys[wizIdx],
    c = chars[key];
  el.name.textContent = c.name;
  el.face.src = exploreFaceSrc(key);
  renderHp();
  try {
    localStorage.setItem('wd-explore-wiz', key);
  } catch (e) {}
  const img = new Image();
  img.src = c.sprite;
  img.onload = () => {
    if (wizKeys[wizIdx] === key) wizImg = img;
  };
}
