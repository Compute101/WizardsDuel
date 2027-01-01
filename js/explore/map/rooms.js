// Things to do in a room: chests, hearths, beds, books.
'use strict';

// things in rooms: returns true if it handled the inspect
function roomAct(o) {
  if (!MAP.interior) return false;
  const ev = MAP.ev || {},
    st = roomState(),
    key = wizKeys[wizIdx];
  if (o.lore && o.lore.startsWith('chart:')) {
    openChart(o.lore.slice(6));
    return true;
  }
  if (o.lore && o.lore.startsWith('book:')) {
    const id = o.lore.slice(5),
      L = MAP.lore[o.lore],
      fresh = !booksRead.includes(id);
    if (fresh) booksRead.push(id);
    if (window.ExploreTravellers) ExploreTravellers.readBook(id, folkApi); // the Geography shelf gives a country's people away
    showDialog(
      L[0],
      L[1] +
        (fresh
          ? '\n\n(Lore found: ' + booksRead.length + ' of ' + window.ExploreRooms.BOOKS.length + ')'
          : ''),
      []
    );
    save();
    return true;
  }
  if (o.lore === 'ev' && ev.type === 'treasure') {
    showDialog(MAP.lore.ev[0], MAP.lore.ev[1], [
      {
        label: ev.chest ? 'Open it' : 'Take it',
        fn: () => {
          purse += ev.purse;
          if (ev.potion) addItem('potion');
          st.taken = true;
          removeObj(o);
          toast('+' + Money.say(ev.purse) + (ev.potion ? ' and a potion' : ''));
        }
      }
    ]);
    return true;
  }
  if (o.lore === 'ev' && ev.type === 'spill') {
    showDialog(MAP.lore.ev[0], MAP.lore.ev[1], [
      {
        label: 'Prise it loose',
        fn: () => {
          spill[ev.el] = (spill[ev.el] || 0) + ev.n;
          st.taken = true;
          removeObj(o);
          toast('+' + ev.n + ' ' + SPILL[ev.el][0]);
        }
      }
    ]);
    return true;
  }
  if (o.lore === 'shop' && isKid() && window.Cards) {
    hideSay();
    window.Cards.open(folkApi, 'shop', { name: MAP.lore.shop[0], set: 'Echoes' });
    return true;
  }
  if (o.lore === 'shop') {
    if (inCorvanthe()) {
      // Corvanthe sells no healing: a fled shop's shelf is loot, once
      const st = rooms[MAP.id] || (rooms[MAP.id] = {});
      showDialog(
        MAP.lore.shop[0],
        st.shelf
          ? 'The box still reads "PAY WHAT IS FAIR". The shelf is bare now: you saw to that.'
          : MAP.lore.shop[1],
        st.shelf
          ? []
          : [
              {
                label: 'Take the potion from the shelf',
                fn: () => {
                  st.shelf = true;
                  addItem('potion');
                  renderSpill();
                  save();
                  toast('One potion, the last on the shelf. Nobody here is selling.');
                }
              }
            ]
      );
      return true;
    }
    // outside Corvanthe the one potion left is yours for what's fair, once: an honesty box keeps no stock
    const st = rooms[MAP.id] || (rooms[MAP.id] = {});
    if (st.shelf) {
      showDialog(MAP.lore.shop[0], 'The box still reads "PAY WHAT IS FAIR". The shelf is bare now.', []);
      return true;
    }
    const buy = buyPotion(POTION_PRICE.shop),
      fn = buy.fn;
    buy.fn = () => {
      st.shelf = true;
      fn();
      save();
    };
    showDialog(MAP.lore.shop[0], MAP.lore.shop[1], [buy]);
    return true;
  }
  if (o.lore === 'rest') {
    const L = MAP.lore.rest,
      full = hpOf(key) >= maxHp(key) && allies.every(a => a.hp == null),
      ch = [
        {
          label:
            '🛏 Sleep' +
            (full ? ' (8 hours)' : ' (' + hpOf(key) + ' → ' + sleepTo(key, SLEEP_HEAL.bed) + ' HP)') +
            stableTag(),
          disabled: full && !sleepy(),
          fn: () => {
            const st = stabling(),
              t = sleep(SLEEP_HEAL.bed);
            toast(
              (MAP.type === 'safehouse'
                ? "You sleep by Marda's fire. Nothing comes to the door."
                : 'You sleep in a real bed.') +
                ' You wake at ' +
                t +
                '.' +
                st
            );
          }
        }
      ];
    // the inns sell no potions: only licensed dealers do (docs/potions-design.md, "Buying")
    if (MAP.type === 'safehouse') {
      ch.push(shelfChoice('marda', 'antidote', ANTIDOTE_PRICE.marda)); // no healing, but an antidote
      // Corvanthe sells no healing (the user's rule): Marda keeps hers for the ones they bring in
      rescues.forEach((rs, i) =>
        ch.push({
          label: 'Tell Marda about ' + rs.name,
          fn: () => {
            rescues.splice(i, 1);
            purse += Money.s(15);
            addItem('potion');
            (rooms[rs.room] || (rooms[rs.room] = {})).done = true;
            toast(
              'Marda sends two of hers for ' +
                rs.name +
                '. She presses fifteen shillings and a potion on you.'
            );
          }
        })
      );
    }
    showDialog(L[0], L[1], ch);
    return true;
  }
  return false;
}
