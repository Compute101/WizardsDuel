// ═══════════════════════════════════════════════════════════════════════
// ELFHOME: the Moriquende's town, walked in Explore (maps/elfhome.json, tools/mapgen/elfhome.js), and
// Sylvara's central command for the forest year (js/forest.js). Who's here and what they say:
// Sylvara (the Warden: she meets you and gives you the watch; away tending the trees most of the year),
// one leader for each of the six houses of the old Elfhome project (Elders, Seers, Talons, Healers, Guild,
// Charming), the Watch Table (opens the year) and the Healing House (heals you and shortens wounds).
// Hooked into js/explore_folk.js like the University Year: knows, title, sprite, face, talk, inspect,
// absent. The leaders are painted from the elf hero figures when you first enter (prep).
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('elfhome'); // the words: dialogue/elfhome.md

  // names from the old project's lists (Elders and Healers Welsh, Seers Manx, Talons Breton, Guild Irish);
  // none shares a name or near-spelling with the creator's (js/explore_hero.js NAMES)
  const PEOPLE = {
    warden: { name: 'Sylvara', title: 'Warden of the Moriquende', roster: 'sylvara' },
    elf_elder: {
      name: 'Olwen Derwen',
      title: 'Eldest of the Elders',
      house: 'Elders',
      look: {
        name: 'Olwen',
        sex: 'f',
        age: 'old',
        race: 'elf',
        fig: 'elf_woman_3',
        robe: 'Ash',
        trim: 'Gold',
        hair: 'White',
        skin: 'Fair',
        eyes: 'Grey',
        elem: 'arcane',
        staff: 'Silverwood',
        topper: 'crescent'
      }
    },
    elf_seer: {
      name: 'Calybride Seren',
      title: 'Seer-Captain',
      house: 'Seers',
      look: {
        name: 'Calybride',
        sex: 'f',
        age: 'young',
        race: 'elf',
        fig: 'elf_woman_5',
        robe: 'Midnight',
        trim: 'Silver',
        hair: 'Blonde',
        skin: 'Pale',
        eyes: 'Blue',
        elem: 'air',
        staff: 'Ash',
        topper: 'crystal'
      }
    },
    elf_talon: {
      name: 'Gwilherm Hebog',
      title: 'Talon-Captain',
      house: 'Talons',
      look: {
        name: 'Gwilherm',
        sex: 'm',
        age: 'young',
        race: 'elf',
        fig: 'elf_man_4',
        robe: 'Forest',
        trim: 'Copper',
        hair: 'Brown',
        skin: 'Tan',
        eyes: 'Green',
        elem: 'earth',
        staff: 'Blackthorn',
        topper: ''
      }
    },
    elf_healer: {
      name: 'Essyllt Celyn',
      title: 'Mistress of the Healing House',
      house: 'Healers',
      look: {
        name: 'Essyllt',
        sex: 'f',
        age: 'middle',
        race: 'elf',
        fig: 'elf_woman_2',
        robe: 'Teal',
        trim: 'Bone',
        hair: 'Auburn',
        skin: 'Olive',
        eyes: 'Hazel',
        elem: 'water',
        staff: 'Driftwood',
        topper: 'hoop'
      }
    },
    elf_guild: {
      name: 'Kennan Saer',
      title: 'Guildmaster',
      house: 'Guild',
      look: {
        name: 'Kennan',
        sex: 'm',
        age: 'middle',
        race: 'elf',
        fig: 'elf_man_6',
        robe: 'Russet',
        trim: 'Copper',
        hair: 'Black',
        skin: 'Natural',
        eyes: 'Brown',
        elem: 'earth',
        staff: 'Oak',
        topper: ''
      }
    },
    elf_charm: {
      name: 'Ifan Bedw',
      title: 'Beast-speaker',
      house: 'Charming',
      look: {
        name: 'Ifan',
        sex: 'm',
        age: 'young',
        race: 'elf',
        fig: 'elf_man_2',
        robe: 'Ochre',
        trim: 'Jade',
        hair: 'Copper',
        skin: 'Fair',
        eyes: 'Amber',
        elem: 'air',
        staff: 'Driftwood',
        topper: 'crook'
      }
    }
  };
  const HEAL_WEEKS = 2; // the Healing House takes this many weeks off a wound (once a week)
  const up = s => s.charAt(0).toUpperCase() + s.slice(1);

  const yearOf = api => {
    const q = api.quest('forest');
    return q.S || null;
  };
  const running = api => {
    const S = yearOf(api);
    return !!(S && !S.over);
  };
  const FE = () => window.ForestEngine || null;
  const sylOf = S => S && S.elves.find(e => e.role === 'sylvara');

  function knows(role) {
    return !!PEOPLE[role];
  }
  function title(n) {
    const P = PEOPLE[n.role];
    return P ? P.title + ' (' + P.name + ')' : null;
  }
  function sprite(n, api) {
    const P = PEOPLE[n.role];
    if (!P) return null;
    if (P.roster) {
      const c = api.chars[P.roster];
      return (c && c.sprite) || null;
    }
    return P._sprite || null;
  }
  function face(n) {
    const P = PEOPLE[n.role];
    if (!P) return null;
    return P.roster ? 'portraits/small/' + P.roster + '.jpg' : P._face || null;
  }
  // Sylvara is out tending the trees most of the year: she's in Elfhome before it, after it, and in weeks
  // she's home (wounded, or between trees)
  function absent(n, api) {
    if (n.role !== 'warden') return false;
    if (api.inParty && api.inParty('sylvara')) return true; // she's with you, or waiting here as a companion
    const S = yearOf(api);
    if (!S || S.over) return false;
    const s = sylOf(S);
    return !(s && (s.pos === FE().HOME || s.wounded));
  }
  // paint the elves before Elfhome's first draw
  async function prep(api) {
    const jobs = Object.values(PEOPLE)
      .filter(P => P.look && !P._sprite)
      .map(async P => {
        try {
          const d = await api.heroDef(P.look);
          if (d) {
            P._sprite = d.sprite;
            P._face = d.face;
          }
        } catch (e) {}
      });
    await Promise.all(jobs);
  }

  // ── the year, as Elfhome sees it ──
  function weekLine(S) {
    const F = FE();
    return dlg('weekLine.week-of-the-year-of', {
      seasons: F.SEASONS[F.seasonOf(S.turn)],
      weekOf: F.weekOf(S.turn),
      turn: S.turn,
      year: F.YEAR
    });
  }
  function treesLine(S) {
    const done = S.trees.filter(t => t.done && !t.dead).length,
      dead = S.trees.filter(t => t.dead).length;
    return dlg('treesLine.of-ancient-trees-tended', {
      done,
      trees_length: S.trees.length,
      either: dead ? ', ' + dead + ' lost' : ''
    });
  }

  function talk(n, api) {
    // Sylvara's quest (js/explore_sylvara.js) gets the first word
    if (window.SylvaraQuest && SylvaraQuest.elfhome(n, api, () => baseTalk(n, api))) return;
    baseTalk(n, api);
  }
  function baseTalk(n, api) {
    const P = PEOPLE[n.role],
      S = yearOf(api),
      F = FE(),
      me = api.wizName();
    const say = (x, ch) => api.dialog(title(n), x, ch || []);
    const watch = { label: dlg('talk.to-the-watch-table'), fn: () => api.openForest() };
    switch (n.role) {
      case 'warden': {
        if (!S) {
          say(dlg('talk.warden.a-tall-woman-in-bark'), [
            { label: dlg('talk.warden.ill-keep-the-watch'), fn: () => api.openForest() },
            { label: dlg('talk.warden.not-yet') }
          ]);
          return;
        }
        if (S.over) {
          const E = F.ENDINGS[F.score(S).ending];
          say(
            E.text + (S.over === 'fallen' ? ' ' + dlg('talk.warden.come-back-in-the-spring') : ''),
            S.over !== 'fallen' && F.score(S).ending === 'song'
              ? []
              : [
                  { label: dlg('talk.warden.try-another-year'), fn: () => api.openForest({ fresh: true }) },
                  { label: dlg('talk.warden.not-now') }
                ]
          );
          return;
        }
        const s = sylOf(S);
        if (s.wounded)
          say(
            dlg('talk.warden.sylvara-is-lying-on-a', {
              either:
                s.wounded > 1
                  ? dlg('talk.warden.more-weeks-essyllt-says', { wounded: s.wounded })
                  : dlg('talk.warden.next-week-essyllt-says'),
              treesLine: treesLine(S)
            }),
            [watch]
          );
        else
          say(
            dlg('talk.warden.sylvara-is-back-between-trees', {
              treesLine: treesLine(S),
              either: S.trees.every(t => t.done || t.dead)
                ? dlg('talk.warden.thats-all-of-them-now')
                : dlg('talk.warden.i-go-out-again-as'),
              me
            }),
            [watch]
          );
        return;
      }
      case 'elf_elder': {
        const intro = dlg('talk.elf_elder.an-old-elf-with-a');
        if (!S || S.over) {
          say(dlg('talk.elf_elder.the-goblins-breed-the-varg', { intro }));
          return;
        }
        const mood = F.mood(S);
        const state = dlg('talk.elf_elder.the-wood-is-food-in', {
          weekLine: weekLine(S),
          either:
            mood === 'content'
              ? dlg('talk.elf_elder.content-the-old-trees-will')
              : mood === 'uneasy'
                ? dlg('talk.elf_elder.uneasy-paths-shift-and-mist')
                : dlg('talk.elf_elder.angry-our-hunters-come-home'),
          food: Math.floor(S.food)
        });
        say(intro + ' "' + state + '"', [
          { label: dlg('talk.elf_elder.ask-for-counsel'), fn: () => counsel(n, api, 0) },
          watch
        ]);
        return;
      }
      case 'elf_seer': {
        const intro = dlg('talk.elf_seer.a-young-elf-with-frost');
        if (!S || S.over) {
          say(dlg('talk.elf_seer.and-listen-smoke-drums-howling', { intro }));
          return;
        }
        const seers = S.elves.filter(e => e.role === 'seer' && !e.wounded).length;
        say(
          dlg('talk.elf_seer.of-us-on-watch-this', {
            intro,
            seers,
            coverage: Math.round(F.coverage(S) * 100),
            coverage2: Math.round(F.coverage(S, true) * 100)
          }),
          [watch]
        );
        return;
      }
      case 'elf_talon': {
        const intro = dlg('talk.elf_talon.a-lean-elf-restringing-a');
        if (!S || S.over) {
          say(dlg('talk.elf_talon.watch-for-the-drums-ten', { intro }));
          return;
        }
        const orcs = S.bands.filter(b => b.fac === 'orc' && b.n > 0),
          seen = orcs.filter(b => S.vis[b.k] === 'clear'),
          drums = orcs.some(b => b.drums > 0),
          march = orcs.some(b => b.state === 'march');
        say(
          intro +
            ' "' +
            (march
              ? dlg('talk.elf_talon.theyre-marching-on-us-every')
              : drums
                ? dlg('talk.elf_talon.war-drums-somewhere-a-warhost')
                : orcs.length
                  ? seen.length
                    ? dlg('talk.elf_talon.orc-band-in-sight', {
                        seen_length: seen.length,
                        s: seen.length > 1 ? dlg('talk.elf_talon.s') : ''
                      })
                    : dlg('talk.elf_talon.there-are-orcs-in-the')
                  : F.seasonOf(S.turn) === 0
                    ? dlg('talk.elf_talon.no-orcs-yet-theyll-come')
                    : dlg('talk.elf_talon.no-orcs-in-the-wood')) +
            '"',
          [watch]
        );
        return;
      }
      case 'elf_healer': {
        const intro = dlg('talk.elf_healer.a-calm-elf-with-stained');
        const ch = [
          {
            label: dlg('talk.elf_healer.sleep-in-the-healing-house', { hp: api.hp(), maxHp: api.maxHp() }),
            disabled:
              api.hp() >= api.maxHp() &&
              !woundsToMend(S) &&
              !(api.sleepy && api.sleepy()) &&
              !(api.partyHurt && api.partyHurt()),
            fn: () => rest(n, api)
          }
        ];
        if (S && !S.over) ch.push(watch);
        // she teaches companions too (docs/companion-growth-design.md): Cleanse and Water, the healers' waters,
        // studied here at Elfhome for a week and a real day
        if (api.teachChoices)
          ch.push(
            ...api.teachChoices({
              who: 'Essyllt',
              at: 'elfhome',
              teaches: [{ kind: 'cleanse' }, { kind: 'elem', id: 'water' }]
            })
          );
        const hurt = S && !S.over ? S.elves.filter(e => e.wounded).length : 0;
        say(intro + (hurt ? ' ' + dlg('talk.elf_healer.in-my-beds-this-week', { hurt }) : ''), ch);
        return;
      }
      case 'elf_guild': {
        const intro = dlg('talk.elf_guild.a-broad-elf-in-a');
        if (!S || S.over) {
          say(dlg('talk.elf_guild.hills-for-the-posts-if', { intro }), api.mendChoices());
          return;
        }
        const posts = Object.values(S.hexes).filter(h => h.talan && !h.build).length - 1,
          building = Object.values(S.hexes).filter(h => h.build > 0).length;
        say(
          dlg('talk.elf_guild.sentry-post-up-in-the', {
            intro,
            posts,
            s: posts === 1 ? '' : dlg('talk.elf_guild.s'),
            either: building ? dlg('talk.elf_guild.and-going-up', { building }) : ''
          }),
          [watch, ...api.mendChoices()]
        );
        return;
      }
      case 'elf_charm': {
        const intro = dlg('talk.elf_charm.a-young-elf-with-antlers');
        if (!S || S.over) {
          say(dlg('talk.elf_charm.feed-the-varg-and-they', { intro }));
          return;
        }
        const game = F.gameTotal(S),
          packs = S.bands.filter(b => b.fac === 'varg' && b.n > 0),
          hungry = packs.filter(b => b.hunger >= 3 && !b.calm).length;
        say(
          dlg('talk.elf_charm.deer-in-the-wood-varg', {
            intro,
            game,
            either:
              game < F.BANDS.game[0]
                ? dlg('talk.elf_charm.too-few-the-varg-will')
                : game > F.BANDS.game[1]
                  ? dlg('talk.elf_charm.too-many-theyre-stripping-the')
                  : dlg('talk.elf_charm.about-right'),
            packs_length: packs.length,
            s: packs.length === 1 ? '' : dlg('talk.elf_charm.s'),
            either2: hungry ? dlg('talk.elf_charm.of-them-hungry', { hungry }) : ''
          }),
          [watch]
        );
        return;
      }
    }
  }
  // Olwen's counsel: ForestEngine.counsel reads the board as your watchers see it and ranks what to do;
  // she gives it COUNSEL_PAGE at a time, most urgent first
  const COUNSEL_PAGE = 3;
  const HOUSE_TAG = {
    Talons: '🏹',
    Seers: '👁',
    Guild: '🔨',
    Charming: '🦌',
    Healers: '🌿',
    Elders: '📜',
    Sylvara: '🌳',
    Spell: '✨'
  };
  function counsel(n, api, from) {
    const S = yearOf(api),
      F = FE();
    if (!S || S.over) return;
    const all = F.counsel(S),
      page = all.slice(from, from + COUNSEL_PAGE);
    const open =
      from === 0 ? dlg('counsel.olwen-spreads-her-thin-hands') : dlg('counsel.theres-more-if-youve-the');
    const body = page.map(a => (HOUSE_TAG[a.house] || '•') + ' ' + a.text).join('\n\n');
    const more = from + COUNSEL_PAGE < all.length;
    const close = more ? '' : ' ' + dlg('counsel.thats-all-i-have-the');
    api.dialog(title(n), open + '\n\n' + body + (close ? '\n\n' + close.trim() : ''), [
      ...(more ? [{ label: dlg('counsel.what-else'), fn: () => counsel(n, api, from + COUNSEL_PAGE) }] : []),
      { label: dlg('counsel.to-the-watch-table'), fn: () => api.openForest() },
      { label: dlg('counsel.thank-you') }
    ]);
  }

  // the Healing House: rest to full, and once a week the healers take weeks off the wounded's mending
  function woundsToMend(S) {
    return !!(S && !S.over && S.healedWeek !== S.turn && S.elves.some(e => e.wounded > 1));
  }
  function rest(n, api) {
    const S = yearOf(api);
    const out = [];
    if (api.feedHorse) api.feedHorse();
    const t = api.sleep ? api.sleep('bed') : null;
    api.healFull(); // the healers make you whole, as Canon Marrow does: a plain night's sleep mends only a little
    out.push(dlg('rest.you-sleep-among-the-herbs', { either: t ? ' at ' + t : '' }));
    if (woundsToMend(S)) {
      S.healedWeek = S.turn;
      let k = 0;
      for (const e of S.elves)
        if (e.wounded > 1) {
          e.wounded = Math.max(1, e.wounded - HEAL_WEEKS);
          k++;
        }
      out.push(dlg('rest.essyllt-and-her-healers-work', { k }));
    }
    const me = S && S.elves.find(e => e.role === 'wizard');
    if (me && !me.wounded) {
      me.hp = FE().ROLES.wizard.hp;
      S.wizHpSync = me.hp;
    }
    api.save();
    api.toast(out.join(' '));
  }
  // the Watch Table opens the year (only once Sylvara has given you the watch)
  function inspect(o, api) {
    if (o.lore !== 'watchtable') return false;
    if (window.ExploreWood && ExploreWood.glass(o, api)) return true; // the year is kept: Olwen's Glass
    const L = api.lore(o.lore),
      S = yearOf(api);
    if (!S) api.dialog(L[0], dlg('inspect.sylvara-will-want-to-give', { l: L[1] }), []);
    else
      api.dialog(
        L[0],
        L[1] +
          (S.over ? ' ' + dlg('inspect.the-year-is-done') : ' ' + weekLine(S) + '; ' + treesLine(S) + '.'),
        [
          { label: dlg('inspect.take-the-watch'), fn: () => api.openForest() },
          { label: dlg('inspect.not-now') }
        ]
      );
    return true;
  }
  // arriving: Sylvara is waiting
  function onMap(api) {
    if (api.mapId() === 'elfhome' && !yearOf(api)) api.toast(dlg('onMap.sylvara-is-waiting-for-you'));
  }

  window.ExploreElfhome = { knows, title, sprite, face, talk, inspect, absent, prep, onMap, PEOPLE };
})();
