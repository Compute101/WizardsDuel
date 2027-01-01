// How sure a companion is of each spell, and drilling to get surer.
'use strict';

// ── Reliability (step 5, docs/companion-growth-design.md): how sure a companion's cast is. Their level,
// their preferred elements (+8% in them, −5% in any other element) and their mastery of that spell (Fresh
// −10%, Practised 0, Drilled +5%, Mastered +10%) add to the ring's odds (LEAD in js/field_battle.js), led or
// trusted alike. A spell is an element's magic, a signature, the hide or Cleanse. The kit's spells start
// Practised, a new lesson Fresh; casts in won fights against foes at their level or above move a spell on to
// Drilled (MASTERY_USES), and only drilling at home reaches Mastered.
const COMP_PREFER = { sylvara: ['earth', 'air'], durin: ['earth'], thessaly: ['arcane', 'water'] };
const preferOf = al => COMP_PREFER[al.key] || ((compMagic(al) || {}).elems || []).slice(0, 1); // Wil / Nell: their own
const MASTERY = ['Fresh', 'Practised', 'Drilled', 'Mastered'];
const MASTERY_USES = [4, 8]; // casts that count, to go Fresh → Practised and Practised → Drilled
const PREFER_DAYS = 5; // a lesson in a preferred element takes five days, not seven
const DRILL = { days: 3, realMs: 6 * 60 * 60 * 1000 }; // drilling one spell at home: no XP, a step of mastery
function knownSpells(al) {
  const m = compMagic(al);
  if (!m) return [];
  return m.elems
    .map(e => 'elem:' + e)
    .concat(
      m.sigs.map(id => 'sig:' + id),
      m.skin ? ['skin'] : [],
      m.cleanse ? ['cleanse'] : []
    );
}
// each known spell's mastery, {lv, n}: made the first time it's asked for, everything known so far Practised
function masteryOf(al) {
  const m = compMagic(al);
  if (!m) return {};
  if (!m.mastery) {
    m.mastery = {};
    // a kit's own preferred elements start Practised, everything else Fresh: room to grow
    const pref = preferOf(al);
    knownSpells(al).forEach(
      k => (m.mastery[k] = { lv: pref.includes(k.slice(5)) && k.startsWith('elem:') ? 1 : 0, n: 0 })
    );
  }
  return m.mastery;
}
const masteryLv = (al, k) => (masteryOf(al)[k] || { lv: 1 }).lv;
function spellName(al, k) {
  if (k.startsWith('elem:')) return upFirst(k.slice(5)) + ' magic';
  if (k.startsWith('sig:')) return lessonName(al, { kind: 'sig', id: k.slice(4) });
  return lessonName(al, { kind: k });
}
// what the battlescape needs to roll a companion's casts: their preferred elements and each spell's mastery
function reliability(al) {
  if (!growsByLessons(al) || !compMagic(al)) return null;
  const lv = {};
  knownSpells(al).forEach(k => (lv[k] = masteryLv(al, k)));
  return { ck: al.key, prefer: preferOf(al), mastery: lv };
}
// casts that counted in a won fight (FieldBattle's res.uses): a step of mastery when there are enough
function addUses(al, uses) {
  if (!uses) return;
  const M = masteryOf(al);
  for (const k in uses) {
    const e = M[k];
    if (!e || e.lv >= 2) continue;
    e.n += uses[k];
    while (e.lv < 2 && e.n >= MASTERY_USES[e.lv]) {
      e.n -= MASTERY_USES[e.lv];
      e.lv++;
      toast(`${al.name}'s ${spellName(al, k)} is ${MASTERY[e.lv]} now.`);
    }
  }
}
function startDrill(al, k, at) {
  al.study = { drill: k, from: gameMin(), real: Date.now(), days: DRILL.days, realMs: DRILL.realMs };
  if (allies.includes(al)) leaveToStudy(al, at);
  toast(al.name + ' drills ' + spellName(al, k) + ' at ' + HOMES[at].name + '. Back in three days.');
  placeWaiting();
  renderSpill();
  save();
}
// drilling at home: any spell not Mastered yet; `at` is the home (they go there first if they're with you)
function drillChoices(al, at) {
  if (al.wounded || al.study || !growsByLessons(al)) return [];
  const ks = knownSpells(al).filter(k => masteryLv(al, k) < 3);
  if (!ks.length) return [];
  const go = k => ({
    label: spellName(al, k) + ' (' + MASTERY[masteryLv(al, k)] + ')',
    fn: () =>
      showDialog(
        al.name,
        dlg('drillChoices.would-drill-at-three-days', {
          companion: al.name,
          spellName: spellName(al, k),
          homes: HOMES[at].name
        }),
        [
          { label: dlg('drillChoices.go-and-drill-it'), fn: () => startDrill(al, k, at) },
          { label: dlg('drillChoices.not-now') }
        ]
      )
  });
  return [
    {
      label: allies.includes(al)
        ? dlg('drillChoices.go-home-and-drill-a')
        : dlg('drillChoices.drill-a-spell'),
      fn: () =>
        showDialog(
          al.name,
          dlg('drillChoices.what-should-drill-drilled-spells', { companion: al.name }),
          ks.map(go).concat([{ label: dlg('drillChoices.not-now') }])
        )
    }
  ];
}
