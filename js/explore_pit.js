// The Xangar pit in Explore (maps/xangar_pit.json, tools/mapgen/xangar_pit.js): the people who stand about the
// sand. Talking to Tugg'rurr or Yuxx'pukk opens the Pit (js/arena.js) with your own wizard and purse
// (folkApi.arena, openArena in js/explore.js); Mother Lagg'virr mends the whole party for nothing; the Red Tusk
// and the pit-fighters only talk. Hooked into js/explore_folk.js like Gilden's people.
'use strict';
(function () {
  const PEOPLE = {
    xg_pitboss: {
      title: "Tugg'rurr the Pit-Mother",
      lines: [
        'An old orc woman with one milky eye bangs a ram-skulled staff on the boards. "A wizard! On my sand! Good. The sand is hungry and the Xangar are bored."',
        '"Fair fights, to the finish, then a drink with whoever\'s standing. That is the whole law of the Wallow. Lagg\'virr mends the rest."',
        '"Respect is earned one bout at a time. Climb high enough and the Red Tusk will notice you. Most wish he hadn\'t."'
      ]
    },
    xg_bookie: {
      title: "Yuxx'pukk, the pit's bookmaker",
      lines: [
        'A lean orc in a red headscarf taps a slate of chalked wagers. "Odds on everything, friend. Odds on you, too, if you\'d like to know how poor they are."',
        '"The house keeps a little. The house always keeps a little. Otherwise who would buy the chalk?"'
      ]
    },
    xg_healer: {
      title: "Mother Lagg'virr, the pit's healer",
      lines: [
        'A hooded orc woman with herbs at her belt turns a glow of gold over her palm. "Hurt? Sit. Everyone who bleeds on this sand is mended, friend or foe. That is the old way."'
      ]
    },
    xg_champion: {
      title: "Haxx'rikk'xarr, the Red Tusk",
      lines: [
        'The biggest orc you have ever seen rests a notched cleaver-axe on his shoulder and grins round a red-capped tusk. "Not yet, little mage. Climb the ladder first. I only fight the ones worth remembering."',
        '"Every plate on me came off a champion. Dwarf, knight, a troll once. Mind you, the troll\'s still sore about it."'
      ],
      friend:
        'The Red Tusk claps a hand on your shoulder that nearly drives you into the mud. "Tusk-Friend! You beat my warband fair, and that has not happened since my tusks came in. Say the word and I walk with you, and bring my axe."'
    },
    xg_brawler: {
      title: 'A Xangar pit-brawler',
      lines: [
        'He thumps his wrapped fists together. "Fists up, little mage! Or are you here to watch?"',
        '"Lost a tooth last bout. Won, though. Good trade."'
      ]
    },
    xg_gladiator: {
      title: 'A Xangar pit-warrior',
      lines: [
        'A helmed orc swings a weighted net idly. "The net first, then the trident. You\'ll see. Everybody sees, eventually."'
      ]
    },
    xg_berserker: {
      title: 'A Xangar blood-berserker',
      lines: [
        'She roars at nothing in particular, grins, and goes back to sharpening an axe on her bootheel.'
      ]
    },
    xg_bloodcaller: {
      title: 'A Xangar blood-caller',
      lines: [
        'An old shaman in a boar skull beats a slow rhythm on a spiral drum. "The old ways, wizard. Blood remembers what the Urth have forgotten."'
      ]
    }
  };
  const said = {};
  const knows = r => !!PEOPLE[r];
  const title = n => PEOPLE[n.role].title;
  const sprite = n => 'sprites/arena/' + n.role + '.png';
  const face = n => 'portraits/small/' + n.role + '.jpg';
  // the Red Tusk's own figure steps off the sand once he's yours: in your party, or waiting here as a companion
  const absent = (n, api) => n.role === 'xg_champion' && !!(api.inParty && api.inParty('red_tusk'));
  const placeholder = () => false;
  function line(role) {
    const L = PEOPLE[role].lines,
      i = said[role] || 0;
    said[role] = (i + 1) % L.length;
    return L[i];
  }
  function talk(n, api) {
    const P = PEOPLE[n.role],
      st = api.quest('arena'); // the Pit's own state (js/arena.js), kept in the save
    if (n.role === 'xg_pitboss')
      return api.dialog(P.title, line(n.role), [
        { label: '🪓 The respect ladder', fn: () => api.arena('ladder') },
        { label: 'Later', fn: () => {} }
      ]);
    if (n.role === 'xg_bookie')
      return api.dialog(P.title, line(n.role), [
        { label: '🎲 See the card', fn: () => api.arena('book') },
        { label: 'Later', fn: () => {} }
      ]);
    if (n.role === 'xg_healer') {
      if (api.partyHurt()) {
        api.healFull();
        return api.dialog(
          P.title,
          'She presses moss and red ochre to every wound in your party, hums something old, and they close. "Go on. Bleed somewhere new."'
        );
      }
      return api.dialog(P.title, line(n.role));
    }
    if (n.role === 'xg_champion' && st.champ)
      return api.dialog(P.title, P.friend, [
        {
          label: '🪓 Walk with me',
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
            api.dialog(
              'The Red Tusk joins you',
              'He shoulders the great cleaver and bellows something at the stands. Half the Wallow bellows back. "Tugg\'rurr! The little mage is taking me for a walk!" The Pit-Mother bangs her staff once, which may be a blessing.\n\n"Lead, then. When you find me someone worth a plate, point."'
            );
          }
        },
        { label: 'Not yet', fn: () => {} }
      ]);
    return api.dialog(P.title, line(n.role));
  }
  window.ExplorePit = { knows, title, sprite, face, talk, absent, placeholder, PEOPLE };
})();
