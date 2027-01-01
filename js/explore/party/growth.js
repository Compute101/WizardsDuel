// How companions grow: experience, levels and techniques.
'use strict';

// companions grow by fights won together: wins → level (SURVIVAL_LEVELS: Veteran, Elite, Champion), which
// adds HP as it does a fighter's (exploreWizardCfg's `grow`). Albra's companions (COMP_KITS) grow by lessons
// instead (docs/companion-growth-design.md, step 2): fights, deeds and quests give XP, XP buys lessons, and
// lessons give the level. The Mainland's companions still count wins.
const COMPANION_WINS = [0, 3, 8, 15];
const levelName = lv =>
  typeof SURVIVAL_LEVELS !== 'undefined' && SURVIVAL_LEVELS[lv] ? SURVIVAL_LEVELS[lv].name : '';
// XP (placeholders, to tune once the game's more fleshed out: the user's call): a won fight 10, +5 for each
// level its strongest foe stands above the companion, nothing when every foe is 2+ levels beneath them; a deed
// 50; a quest 40–150 by its size (api.compXp)
const COMP_XP = { fight: 10, perLevel: 5, far: 2, deed: 50 };
// each lesson dearer than the last: 100, 150, 200, …
const lessonCost = n => 100 + 50 * n;
// Veteran after 2 lessons, Elite after 4, Champion after 6 (the end of a companion's path)
const LESSON_LEVELS = [0, 2, 4, 6];
const growsByLessons = al => !!COMP_KITS[al.key];
const lessonsOf = al => (compMagic(al) || {}).lessons || 0;
// Thessaly's Spellbind comes at half the XP once House Vellacourt stands again (js/explore_gilden.js)
const halfLesson = al => {
  if (al.key !== 'thessaly' || !(window.ExploreGilden && ExploreGilden.houseStands)) return false;
  const nx = nextStep(al);
  return !!nx && nx.opts.some(o => o.id === 'spellbind') && ExploreGilden.houseStands(folkApi);
};
const nextLesson = al => Math.round(lessonCost(lessonsOf(al)) * (halfLesson(al) ? 0.5 : 1));
const readyToLearn = al => growsByLessons(al) && (al.xp || 0) >= nextLesson(al);
// a fighter's physical techniques (BASICS in js/duel/fighters/techniques.js): rolled the first time they're asked for, theirs for good
// a named companion's are set, not rolled (the user's rule: GIFTS)
const COMPANION_BASICS = {
  kazt: ['steady', 'riposte'], // nobody shifts him; and he Guards for a living
  ponn: ['bloodup', 'grit'], // she takes your blows, and gets worse to be near the more she takes
  iestyn: ['keen', 'soul'],
  red_tusk: ['first', 'headstrong'],
  fl_warden: ['resolute', 'endurance'],
  fl_corra: ['stomach', 'resolute']
};
const basicsOf = al => {
  if (al.wizard || typeof basicsFor !== 'function') return [];
  if (COMPANION_BASICS[al.key]) return COMPANION_BASICS[al.key];
  return al.basics || (al.basics = basicsFor(bodyKey(al), true));
};
const basicsAtNow = al => (al.wizard ? [] : basicsAt(basicsOf(al), al.level || 0));
function levelUp(al, lv) {
  const was = al.level || 0,
    mxWas = allyMax(al);
  if (lv <= was) return;
  al.level = lv;
  if (al.hp != null) al.hp += allyMax(al) - mxWas;
  toast(`${al.name} is now ${/^[AEIOU]/.test(levelName(lv)) ? 'an' : 'a'} ${levelName(lv)}.`);
  // what a fighter has learnt with it (PERKS and TECHS in js/duel/fighters/techniques.js)
  if (!al.wizard && typeof fighterGrowth === 'function')
    fighterGrowth(bodyKey(al), basicsOf(al), lv, al.tech)
      .filter(([at]) => at > was && at <= lv)
      .forEach(([, name, text]) => toast(`${al.name}, ${name}: ${text}`));
}
// a companion's level from the lessons learnt (step 3 calls it when a lesson ends)
function lessonLevel(al) {
  let lv = 0;
  LESSON_LEVELS.forEach((n, i) => lessonsOf(al) >= n && (lv = i));
  levelUp(al, lv);
}
// XP to one companion; says so, once, when they're ready to learn something new
function giveXp(al, n) {
  if (!growsByLessons(al) || !(n > 0)) return;
  const was = readyToLearn(al);
  al.xp = (al.xp || 0) + Math.round(n);
  if (!was && readyToLearn(al)) {
    // a path with one lesson next names it (Thessaly's is set: Timberhide, then Siren's Song, …)
    const nx = nextStep(al);
    toast(
      `${al.name} is ready to learn ${nx && nx.opts.length === 1 ? lessonName(al, nx.opts[0]) : 'something new'}.`
    );
  }
}
// XP to everyone in your party who can learn (deeds and quests: those who were there)
const partyXp = n => allies.forEach(al => giveXp(al, n));
function growAllies(fought, foeLv, uses) {
  fought.forEach(al => {
    if (!isCompanion(al)) return;
    al.wins = (al.wins || 0) + 1;
    if (growsByLessons(al)) {
      const lv = al.level || 0,
        top = foeLv == null ? lv : foeLv;
      // casts count toward mastery only against foes at their level or above
      if (uses && top >= lv) addUses(al, uses[al.key]);
      if (top > lv - COMP_XP.far) giveXp(al, COMP_XP.fight + COMP_XP.perLevel * Math.max(0, top - lv));
      return;
    }
    let lv = 0;
    COMPANION_WINS.forEach((w, i) => al.wins >= w && (lv = i));
    levelUp(al, lv);
  });
}
