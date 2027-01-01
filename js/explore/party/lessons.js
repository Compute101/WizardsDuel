// Lessons: what a companion can learn next, from whom, and the week it takes.
'use strict';

// ── Lessons (docs/companion-growth-design.md, step 3): a companion who's ready leaves to learn, a week of game
// time *and* a day of real time (the user's: both, so seven nights' sleep in a row can't skip it), and waits
// where they studied till you come for them; no calling them back early. Self-taught: free, at their own home,
// only the next lesson on their path. From a teacher (the lecturers in their college rooms for elements, the
// Master of the Schools for the outer rings, Fizzwick for Cleanse, at Wrenford; Essyllt at Elfhome for Cleanse
// and Water; Anvilmoot's runesmith for the hide and Earth): any lesson they're allowed, paid for, taken there. Every lesson costs its XP and counts toward their level.
const STUDY_DAYS = 7;
const STUDY_REAL_MS = 24 * 60 * 60 * 1000;
// what a teacher charges (placeholders): a lesson on their path, and one off it (the high price)
const TEACH_FEE = { path: () => Money.s(15), off: () => Money.c(1) };
const ELEMS8 = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'];
// each companion's path of six lessons, in order; a step that lists more than one is the player's choice
// ('elem:*' any element they may learn). Wil / Nell's Stand By Me and Clemency's Tide aren't built yet, so
// they're passed over until they are (a step whose spells don't exist is skipped).
const PATHS = {
  sylvara: [['entangle'], ['skin'], ['vinewhip'], ['rings'], ['elem:water'], ['elem:*', 'cleanse']],
  durin: [
    ['skin'],
    ['rockfall'],
    ['stonesoul'],
    ['rings'],
    ['elem:water', 'elem:ice'],
    ['cleanse', 'elem:arcane']
  ],
  // Thessaly's: her hide first (Timberhide, to shield her guards), then Siren's Song, Enthral, Cleanse, Dark,
  // Spellbind; never the outer rings (COMP_KITS.thessaly.maxRings). Her quest waits on the Song and Enthral
  thessaly: [['skin'], ['control'], ['enthral'], ['cleanse'], ['elem:dark'], ['spellbind']],
  partner: [['standbyme'], ['skin'], ['rings'], ['elem:*'], ['cleanse'], ['clemency']]
};
const sigDefs = al => {
  const c = chars[al.key] || {};
  return (c.spells || []).concat(c.compSpells || []);
};
const bannedFor = al => (chars[al.key] || {}).forbidden || [];
// one lesson as {kind, id}: a signature, the hide, Cleanse, the outer rings or an element
function lessonOpt(s) {
  if (s === 'skin' || s === 'cleanse' || s === 'rings') return { kind: s };
  if (s.startsWith('elem:')) return { kind: 'elem', id: s.slice(5) };
  return { kind: 'sig', id: s };
}
function lessonKnown(al, o) {
  const m = compMagic(al);
  if (o.kind === 'sig') return m.sigs.includes(o.id);
  if (o.kind === 'skin') return !!m.skin;
  if (o.kind === 'cleanse') return !!m.cleanse;
  if (o.kind === 'rings') return m.rings >= 3;
  return m.elems.includes(o.id);
}
// can it be learnt now: built, not barred, not known already
// abilities only a quest teaches, never a lesson: Wil / Nell's Clemency's Tide (The Slow Way)
const QUEST_SIGS = ['clemency', 'rootsong']; // Sylvara's Rootsong: Galewood and Briar (js/explore_sylvara.js)
function lessonOk(al, o) {
  if (o.kind === 'sig' && QUEST_SIGS.includes(o.id)) return false;
  if (o.kind === 'sig' && !sigDefs(al).some(x => x.id === o.id)) return false;
  if (o.kind === 'elem' && bannedFor(al).includes(o.id)) return false;
  if (o.kind === 'rings' && ((COMP_KITS[al.key] || {}).maxRings || 3) < 3) return false;
  return !lessonKnown(al, o);
}
// a path step's lessons, 'elem:*' spread out into every element they could learn
function stepOpts(al, step) {
  const out = [];
  step.forEach(s =>
    s === 'elem:*' ? ELEMS8.forEach(e => out.push({ kind: 'elem', id: e })) : out.push(lessonOpt(s))
  );
  return out;
}
const sameLesson = (a, b) => a.kind === b.kind && (a.id || '') === (b.id || '');
// the next step on their path with something to learn (null at the end of it), and what's on offer there
function nextStep(al) {
  const P = PATHS[al.key] || [],
    done = compMagic(al).path || [];
  for (let i = 0; i < P.length; i++) {
    if (done.includes(i)) continue;
    const all = stepOpts(al, P[i]);
    // learnt already (from a teacher, out of order): that step's done
    if (P[i].some(x => x !== 'elem:*' && lessonKnown(al, lessonOpt(x)))) continue;
    const opts = all.filter(o => lessonOk(al, o));
    if (opts.length) return { i, opts };
  }
  return null;
}
const onPath = (al, o) => (PATHS[al.key] || []).some(st => stepOpts(al, st).some(x => sameLesson(x, o)));
const upFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
function lessonName(al, o) {
  if (o.kind === 'sig') return (sigDefs(al).find(x => x.id === o.id) || {}).name || o.id;
  if (o.kind === 'skin') {
    const c = chars[al.key] || {};
    return (c.compSkin || c.skin || {}).name || 'Steelhide';
  }
  if (o.kind === 'cleanse') return 'Cleanse';
  if (o.kind === 'rings') return 'the outer rings';
  return upFirst(o.id) + ' magic';
}
// leave the party for a while (a lesson, a teacher's week, drilling): wait at `at` till it's done
function leaveToStudy(al, at) {
  allies = allies.filter(x => x !== al);
  unbelt(al);
  al.at = at;
  waiting = waiting.filter(x => x.key !== al.key);
  waiting.push(al);
}
// set off to study: the XP is spent now, the lesson's learnt when they're done
function startStudy(al, o, at, by, fee) {
  if (fee) purse -= fee;
  al.xp = (al.xp || 0) - nextLesson(al);
  al.study = { o, from: gameMin(), real: Date.now(), by: by || null };
  if (o.kind === 'elem' && preferOf(al).includes(o.id)) al.study.days = PREFER_DAYS;
  leaveToStudy(al, at);
  toast(
    al.name +
      ' goes to study ' +
      lessonName(al, o) +
      (by ? ' with ' + by : '') +
      ' at ' +
      HOMES[at].name +
      (al.study.days ? '. Back in five days.' : '. Back in a week.')
  );
  placeWaiting();
  renderSpill();
  save();
}
// how long till they're done: game days and real hours still to go (0 when that part's done)
function studyLeft(al) {
  const S = al.study;
  if (!S) return null;
  return {
    days: Math.max(0, Math.ceil((S.from + (S.days || STUDY_DAYS) * 1440 - gameMin()) / 1440)),
    hours: Math.max(
      0,
      Math.ceil((S.real + (S.realMs == null ? STUDY_REAL_MS : S.realMs) - Date.now()) / 3600000)
    )
  };
}
const studyDone = al => {
  const L = studyLeft(al);
  return !!L && !L.days && !L.hours;
};
// what they're at: a lesson's name, or "teaching Sylvara Fire magic" for a teacher
function studyWhat(al) {
  const S = al.study;
  if (S.drill) return spellName(al, S.drill);
  if (!S.teach) return lessonName(al, S.o);
  const p = allies.concat(waiting).find(x => x.key === S.teach) || { key: S.teach };
  return (p.name || S.teach) + ' ' + lessonName(p, S.o);
}
const inDays = n => n + (n === 1 ? ' day' : ' days');
function studyNote(al) {
  const L = studyLeft(al);
  if (!L) return '';
  if (al.study.heal)
    return L.days
      ? upFirst(INJURIES[al.study.hurt || 'light'].name) + ', back on their feet in ' + inDays(L.days)
      : 'Back on their feet';
  const verb = al.study.drill ? 'drilling ' : al.study.teach ? 'teaching ' : 'studying ';
  if (!L.days && !L.hours) return 'Done ' + verb + studyWhat(al);
  return (
    upFirst(verb) +
    studyWhat(al) +
    ', back in ' +
    (L.days ? L.days + (L.days === 1 ? ' day' : ' days') : '') +
    (L.days && L.hours ? ' and ' : '') +
    (L.hours ? L.hours + (L.hours === 1 ? ' hour' : ' hours') + ' of real time' : '')
  );
}
// a lesson finished: they know it now, and it counts toward their level
function finishStudy(al) {
  if (al.study.heal) {
    // mended, and nothing learnt: whole again, their guards too
    delete al.study;
    delete al.wounded;
    delete al.mend;
    delete al.poison;
    al.hp = null;
    if (al.guards) al.guards = null;
    save();
    return;
  }
  if (al.study.drill) {
    const e = masteryOf(al)[al.study.drill];
    if (e && e.lv < 3) {
      e.lv++;
      e.n = 0;
    }
    delete al.study;
    save();
    return;
  }
  if (al.study.teach) {
    // the teacher: nothing to learn, they're free to come along again
    delete al.study;
    save();
    return;
  }
  const o = al.study.o,
    m = compMagic(al),
    M = masteryOf(al); // made before the new spell is added, so it starts Fresh
  const fresh = o.kind === 'elem' ? 'elem:' + o.id : o.kind === 'sig' ? 'sig:' + o.id : o.kind;
  if (o.kind !== 'rings') M[fresh] = { lv: 0, n: 0 };
  if (o.kind === 'sig') m.sigs.push(o.id);
  else if (o.kind === 'skin') m.skin = true;
  else if (o.kind === 'cleanse') m.cleanse = true;
  else if (o.kind === 'rings') m.rings = 3;
  else if (!m.elems.includes(o.id)) m.elems.push(o.id);
  m.lessons = (m.lessons || 0) + 1;
  // the path step it belongs to is done (the first one not done that offers it)
  const P = PATHS[al.key] || [];
  m.path = m.path || [];
  const i = P.findIndex((st, j) => !m.path.includes(j) && stepOpts(al, st).some(x => sameLesson(x, o)));
  if (i >= 0) m.path.push(i);
  delete al.study;
  lessonLevel(al);
  save();
}
// a toast, once, when someone's lesson is done (after a sleep, on entering a map)
function checkStudies() {
  waiting.forEach(al => {
    if (al.study && !al.study.told && studyDone(al)) {
      al.study.told = true;
      toast(
        dlg('checkStudies.go-and-fetch-them', {
          companion: al.name,
          either: al.study.heal
            ? dlg('checkStudies.has-recovered-at')
            : al.study.teach
              ? dlg('checkStudies.has-finished-teaching-at')
              : dlg('checkStudies.has-finished-studying-at'),
          homes: HOMES[al.at].name
        })
      );
    }
  });
}
// the choices for sending a ready companion off: self-taught at home, the next lesson on their path
function lessonChoices(al) {
  if (!readyToLearn(al) || al.wounded) return [];
  const nx = nextStep(al);
  if (!nx) return [];
  const home = homesOf(al)[0],
    go = o => ({
      label: dlg('lessonChoices.study-at', { lessonName: lessonName(al, o), homes: HOMES[home].name }),
      fn: () =>
        showDialog(
          al.name,
          dlg('lessonChoices.would-go-to-to-learn', {
            companion: al.name,
            homes: HOMES[home].name,
            lessonName: lessonName(al, o)
          }),
          [
            { label: dlg('lessonChoices.go-and-learn-it'), fn: () => startStudy(al, o, home) },
            { label: dlg('lessonChoices.not-now') }
          ]
        )
    });
  if (nx.opts.length === 1) return [go(nx.opts[0])];
  return [
    {
      label: dlg('lessonChoices.go-and-learn-something-new'),
      fn: () =>
        showDialog(
          al.name,
          dlg('lessonChoices.what-should-learn', { companion: al.name }),
          nx.opts.map(go).concat([{ label: dlg('lessonChoices.not-now') }])
        )
    }
  ];
}
// ── Teaching each other (step 4): a companion with you who knows an element, the outer rings, the hide or
// Cleanse can teach it to another who's ready to learn; signatures are never taught, so each stays
// themselves. Free, any lesson the pupil's allowed (on their path or not), and it counts toward the pupil's
// level like any lesson. Both leave for it: they go to the pupil's home for the week (and the real day), and
// the teacher can't be brought along till it's done. The teacher's belt goes to the backpack too.
function canTeach(t) {
  if (!isCompanion(t) || t.wounded || t.study) return [];
  const m = compMagic(t);
  if (!m) return [];
  const out = m.elems.map(e => ({ kind: 'elem', id: e }));
  if (m.rings >= 3) out.push({ kind: 'rings' });
  if (m.skin) out.push({ kind: 'skin' });
  if (m.cleanse) out.push({ kind: 'cleanse' });
  return out;
}
// what each companion with you could teach this pupil: [{t, o}]
function teachersFor(al) {
  if (!readyToLearn(al) || al.wounded || !compMagic(al)) return [];
  const out = [];
  allies.filter(t => t !== al).forEach(t => canTeach(t).forEach(o => lessonOk(al, o) && out.push({ t, o })));
  return out;
}
function teachEachOther(al, t, o) {
  const home = homesOf(al)[0];
  startStudy(al, o, home, t.name);
  t.study = { teach: al.key, o, from: al.study.from, real: al.study.real, days: al.study.days };
  allies = allies.filter(x => x !== t);
  unbelt(t);
  t.at = home;
  waiting = waiting.filter(x => x.key !== t.key);
  waiting.push(t);
  placeWaiting();
  renderSpill();
  save();
}
function learnFromChoices(al) {
  const opts = teachersFor(al);
  if (!opts.length) return [];
  const home = homesOf(al)[0],
    go = ({ t, o }) => ({
      label: dlg('learnFromChoices.teaches', {
        t: t.name,
        lessonName: lessonName(al, o),
        either: onPath(al, o) ? ' ★' : ''
      }),
      fn: () =>
        showDialog(
          al.name,
          dlg('learnFromChoices.would-go-with-to-and', {
            t: t.name,
            companion: al.name,
            homes: HOMES[home].name,
            lessonName: lessonName(al, o)
          }),
          [
            { label: dlg('learnFromChoices.go-and-learn-it'), fn: () => teachEachOther(al, t, o) },
            { label: dlg('learnFromChoices.not-now') }
          ]
        )
    });
  return [
    {
      label: dlg('learnFromChoices.learn-from-a-friend'),
      fn: () =>
        showDialog(
          al.name,
          dlg('learnFromChoices.who-should-teach-and-what', { companion: al.name }),
          opts.map(go).concat([{ label: dlg('learnFromChoices.not-now') }])
        )
    }
  ];
}
// a teacher's offer (api.teachChoices): what they teach to each companion with you who's ready, allowed and
// doesn't know it. `t`: {who, elem | rings | cleanse | skin, or teaches: [{kind, id}…], at: a HOMES key where
// the lesson's taken, default Wrenford}. Essyllt teaches at Elfhome, Anvilmoot's runesmith at Anvilmoot.
function teachChoices(t) {
  const list = t.teaches
    ? t.teaches
    : [
        t.elem
          ? { kind: 'elem', id: t.elem }
          : t.rings
            ? { kind: 'rings' }
            : t.skin
              ? { kind: 'skin' }
              : { kind: 'cleanse' }
      ];
  const at = HOMES[t.at] ? t.at : 'wrenford',
    out = [];
  list.forEach(o =>
    allies
      .filter(al => readyToLearn(al) && !al.wounded && lessonOk(al, o))
      .forEach(al => {
        const fee = onPath(al, o) ? TEACH_FEE.path() : TEACH_FEE.off();
        out.push({
          label:
            'Teach ' +
            al.name +
            ' ' +
            lessonName(al, o) +
            (onPath(al, o) ? ' ★' : '') +
            ' (' +
            Money.short(fee) +
            ')',
          disabled: purse < fee,
          fn: () => startStudy(al, o, at, t.who, fee)
        });
      })
  );
  return out;
}
