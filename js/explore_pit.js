// The Xangar pit in Explore (maps/xangar_pit.json, tools/mapgen/xangar_pit.js): the people who stand about the
// sand. Talking to Tugg'rurr or Yuxx'pukk opens the Pit (js/arena.js) with your own wizard and purse
// (folkApi.arena, openArena in js/explore/world/minigames.js); Mother Lagg'virr mends the whole party for nothing; the Red Tusk
// and the pit-fighters only talk. Hooked into js/explore_folk.js like Gilden's people.
'use strict';
(function () {
  const dlg = Dialogue.book('pit'); // the words: dialogue/pit.md
  const PEOPLE = {
    xg_pitboss: {
      title: "Tugg'rurr the Pit-Mother",
      lines: dlg.list('PEOPLE.xg_pitboss.lines')
    },
    xg_bookie: {
      title: "Yuxx'pukk, the pit's bookmaker",
      lines: dlg.list('PEOPLE.xg_bookie.lines')
    },
    xg_healer: {
      title: "Mother Lagg'virr, the pit's healer",
      lines: dlg.list('PEOPLE.xg_healer.lines')
    },
    xg_smith: {
      title: "Gruxx'tann, the pit-smith",
      lines: dlg.list('PEOPLE.xg_smith.lines'),
      stand: 'xg_gladiator' // until his own art is there (js/placeholders.js)
    },
    xg_champion: {
      title: "Haxx'rikk'xarr, the Red Tusk",
      lines: dlg.list('PEOPLE.xg_champion.lines'),
      friend: dlg('PEOPLE.xg_champion.friend')
    },
    xg_brawler: {
      title: 'A Xangar pit-brawler',
      lines: dlg.list('PEOPLE.xg_brawler.lines')
    },
    xg_gladiator: {
      title: 'A Xangar pit-warrior',
      lines: dlg.list('PEOPLE.xg_gladiator.lines')
    },
    xg_berserker: {
      title: 'A Xangar blood-berserker',
      lines: dlg.list('PEOPLE.xg_berserker.lines')
    },
    xg_bloodcaller: {
      title: 'A Xangar blood-caller',
      lines: dlg.list('PEOPLE.xg_bloodcaller.lines')
    }
  };
  const said = {};
  const knows = r => !!PEOPLE[r];
  const title = n => PEOPLE[n.role].title;
  const real = (n, f) => (window.Placeholders && Placeholders[f](n.role)) || null;
  const sprite = n =>
    PEOPLE[n.role].stand
      ? real(n, 'real') || 'sprites/arena/' + PEOPLE[n.role].stand + '.png'
      : 'sprites/arena/' + n.role + '.png';
  const face = n =>
    (PEOPLE[n.role].stand && real(n, 'realFace')) ||
    'portraits/small/' + (PEOPLE[n.role].stand || n.role) + '.jpg';
  const prep = async (api, id) => {
    if (id === 'xangar_pit' && window.Placeholders) await Placeholders.probe(['xg_smith']);
  };
  // the Red Tusk's own figure steps off the sand once he's yours: in your party, or waiting here as a companion
  const absent = (n, api) => n.role === 'xg_champion' && !!(api.inParty && api.inParty('red_tusk'));
  const placeholder = n => !!PEOPLE[n.role].stand;
  function line(role) {
    const L = PEOPLE[role].lines,
      i = said[role] || 0;
    said[role] = (i + 1) % L.length;
    return L[i];
  }
  // the pit-boat back across the Narrows to Gilden's quay (the way out is Gilden's harbourmaster, js/explore_gilden.js)
  const BOAT_FARE = Money.s(15);
  function boatHome(api) {
    if (api.purse() < BOAT_FARE)
      return api.dialog(PEOPLE.xg_bookie.title, dlg('talk.boat-short', { fare: Money.say(BOAT_FARE) }));
    api.addMoney(-BOAT_FARE);
    api.sleep('camp');
    api.enterMap('gilden', 'quay');
    api.toast(dlg('talk.back-in-gilden'));
  }
  function talk(n, api) {
    const P = PEOPLE[n.role],
      st = api.quest('arena'); // the Pit's own state (js/arena.js), kept in the save
    if (n.role === 'xg_pitboss')
      return api.dialog(P.title, line(n.role), [
        { label: dlg('talk.the-respect-ladder'), fn: () => api.arena('ladder') },
        { label: dlg('talk.later'), fn: () => {} }
      ]);
    if (n.role === 'xg_bookie')
      return api.dialog(P.title, line(n.role), [
        { label: dlg('talk.see-the-card'), fn: () => api.arena('book') },
        { label: dlg('talk.boat-home', { fare: Money.short(BOAT_FARE) }), fn: () => boatHome(api) },
        { label: dlg('talk.later'), fn: () => {} }
      ]);
    if (n.role === 'xg_smith') return api.dialog(P.title, line(n.role), api.mendChoices());
    if (n.role === 'xg_healer') {
      if (api.partyHurt()) {
        api.healFull();
        return api.dialog(P.title, dlg('talk.heals'));
      }
      return api.dialog(P.title, line(n.role));
    }
    if (n.role === 'xg_champion' && st.champ)
      return api.dialog(P.title, P.friend, [
        {
          label: dlg('talk.walk-with-me'),
          fn: () => {
            api.joinCompanion({
              key: 'red_tusk',
              name: 'Red Tusk',
              base: 'xg_champion',
              wizard: false,
              level: 1,
              wins: 3
            });
            if (api.deed) api.deed('red_tusk');
            api.dialog(dlg('talk.he-joins-you'), dlg('talk.joins'));
          }
        },
        { label: dlg('talk.not-yet'), fn: () => {} }
      ]);
    return api.dialog(P.title, line(n.role));
  }
  window.ExplorePit = { knows, title, sprite, face, talk, absent, placeholder, prep, PEOPLE };
})();
