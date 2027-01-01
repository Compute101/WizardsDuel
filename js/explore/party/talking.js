// Talking to a companion, with you or waiting at home.
'use strict';

// talking to a companion who's waiting for you: bring them along, swap them for someone, or leave them be
function talkWaiting(n) {
  const al = waitingOf(n);
  if (!al) return;
  if (al.sulk && Talk) {
    if (regardOf(al.key) < Talk.BACK_AT) {
      showDialog(
        al.name + ' · ' + regardWord(al.key),
        fillTalk(Talk.pick(Talk.SULK[al.key] || Talk.SULK.any), al.name),
        giftChoices(al).concat([{ label: dlg('talkWaiting.leave-them-be') }])
      );
      return;
    }
    delete al.sulk;
    showDialog(al.name, fillTalk(Talk.BACK[al.key] || Talk.BACK.any, al.name), [
      { label: dlg('talkWaiting.go-on'), fn: () => talkWaiting(n) }
    ]);
    return;
  }
  // recovering: still hurt, they stay in bed; mended, they're ready to come along
  if (al.study && al.study.heal) {
    if (!studyDone(al)) {
      const said = Party ? Party.talk(al, { map: MAP, name: yourName(), deeds, isCompanion: true }) : '';
      const ch = [{ label: dlg('talkWaiting.let-them-rest') }];
      if (potionsFor(al).length)
        ch.unshift({
          label: dlg('talkWaiting.give-them-something'),
          fn: () => treat(al, dlg('treat.at-their-bedside', { companion: al.name }), () => talkWaiting(n))
        });
      showDialog(al.name, dlg('talkWaiting.still-recovering', { said, studyNote: studyNote(al) }), ch);
      return;
    }
    finishStudy(al);
  }
  // studying: not done yet, they stay at it; done, they've learnt it and can come along
  if (al.study) {
    if (!studyDone(al)) {
      showDialog(
        al.name,
        dlg('talkWaiting.looks-up-from-the-work', {
          companion: al.name,
          yourName: yourName(),
          studyNote: studyNote(al)
        }),
        [{ label: dlg('talkWaiting.leave-them-to-it') }]
      );
      return;
    }
    const what = studyWhat(al),
      taught = !!al.study.teach,
      drill = al.study.drill;
    finishStudy(al);
    showDialog(
      al.name,
      drill
        ? dlg('talkWaiting.has-drilled-now', {
            companion: al.name,
            what,
            mastery: MASTERY[masteryLv(al, drill)]
          })
        : al.name +
            (taught
              ? ' ' + dlg('talkWaiting.has-finished-teaching') + ' '
              : ' ' + dlg('talkWaiting.has-learnt') + ' ') +
            what +
            '.',
      [{ label: dlg('talkWaiting.go-on'), fn: () => talkWaiting(n) }]
    );
    return;
  }
  const line = Party
    ? Party.talk(al, { map: MAP, name: yourName(), deeds, isCompanion: true, waiting: true })
    : '';
  const ch = [];
  if (allies.length < MAX_ALLIES)
    ch.push({
      label: dlg('talkWaiting.come-with-me'),
      fn: () => {
        bringAlong(al);
        renderSpill();
        save();
      }
    });
  allies.filter(isCompanion).forEach(b =>
    ch.push({
      label: dlg('talkWaiting.swap-for', { companion: al.name, b: b.name }),
      fn: () => {
        sendHome(b, true);
        bringAlong(al);
        toast(
          homesHere().includes(b.at)
            ? dlg('talkWaiting.stays-here-to-wait-for', { b: b.name })
            : dlg('talkWaiting.heads-off-to-wait-for', { b: b.name, homes: HOMES[b.at].name })
        );
        renderSpill();
        save();
      }
    })
  );
  if (allies.length >= MAX_ALLIES && !allies.some(isCompanion))
    ch.push({ label: dlg('talkWaiting.your-party-is-full-let'), disabled: true });
  if (homesOf(al).includes(waitAt(al))) drillChoices(al, waitAt(al)).forEach(c => ch.push(c)); // drill at home
  ch.push({ label: dlg('talkWaiting.wait-here-for-now') });
  showDialog(al.name, line, ch);
}
const yourName = () => {
  const n = (hero && hero.name) || (chars[wizKeys[wizIdx]] || {}).name || 'wizard';
  return n === n.toUpperCase() ? n.charAt(0) + n.slice(1).toLowerCase() : n;
};
function talkAlly(al) {
  if (al && al.escort) {
    if (al.talk) al.talk();
    return;
  }
  if (!Party) return;
  if (al.guard) {
    // a bodyguard: a grumble about the lady (ExploreParty.GUARD_LINES)
    sayFace = al.face;
    const p = party.find(x => x.al === al);
    talkFocus = p && partyShown() ? { x: p.x, y: p.y, who: p } : null;
    target = null;
    showDialog(
      al.name + ", Thessaly's bodyguard",
      Party.guardTalk(al.key, { name: yourName(), wages: guardWages() }),
      [{ label: dlg('talkAlly.walk-on') }]
    );
    return;
  }
  const p = party.find(x => x.al === al);
  if (al.hire && Hire) {
    Hire.allyTalk(al, hireApi);
    return;
  }
  let text = Party.talk(al, { map: MAP, name: yourName(), deeds, isCompanion: isCompanion(al) });
  // ready for a lesson: they say so first, and can go off to learn (lessonChoices)
  if (readyToLearn(al) && !al.wounded && Party.ready)
    text = Party.ready(al, { name: yourName() }) + '\n\n' + text;
  sayFace = allyFace(al);
  talkFocus = p && partyShown() ? { x: p.x, y: p.y, who: p } : null;
  if (p && Math.abs(p.x - wiz.x) > 4) {
    wiz.face = p.x > wiz.x ? 1 : -1;
    p.face = -wiz.face;
  }
  target = null;
  const comp = isCompanion(al);
  const ch = comp ? giftChoices(al) : [];
  // a companion's own quest (Thessaly's, js/explore_gilden.js)
  if (comp && window.ExploreGilden && ExploreGilden.allyChoices)
    ch.unshift(...ExploreGilden.allyChoices(al, folkApi));
  if (comp && Fighters) {
    ch.unshift(...Fighters.allyChoices(al, folkApi)); // Ponn's missed wage
    text = Fighters.line(al) || text;
  }
  if (comp && Year && !isKid()) ch.push(...Year.allyChoices(al, folkApi)); // Wil / Nell's spars
  if (comp && window.ClemencyQuest && !isKid()) ch.unshift(...ClemencyQuest.allyChoices(al, folkApi));
  if (comp && window.SylvaraQuest && !isKid()) ch.unshift(...SylvaraQuest.allyChoices(al, folkApi));
  if (comp && window.DurinQuest && !isKid()) ch.unshift(...DurinQuest.allyChoices(al, folkApi));
  showDialog(
    al.name + (comp && Talk ? ' · ' + regardWord(al.key) : '') + (al.wounded ? ', wounded' : ''),
    text,
    ch.concat(comp ? lessonChoices(al).concat(learnFromChoices(al), drillChoices(al, homesOf(al)[0])) : [], [
      { label: dlg('talkAlly.walk-on') }
    ])
  );
}
