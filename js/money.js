// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
// MONEY: Albra's three coins (the user's request: gold is precious, so trivial things shouldn't cost it).
// Like the old English (and the Empire's) money: 12 pennies to the shilling, 20 shillings to the crown.
// Everyday things cost copper pennies, a potion or a toll silver shillings, a horse or a big reward a gold
// crown or two. Every amount in the game is kept in pennies; Money.say / Money.html show it in coins.
// Rename a coin here and it changes everywhere. Runs in Node too.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
const Money = (() => {
  const S = 12, // pennies to the shilling
    C = 240; // pennies to the crown (20 shillings)
  const COINS = [
    { id: 'crown', one: 'crown', many: 'crowns', abbr: 'c', worth: C, metal: 'gold' },
    { id: 'shilling', one: 'shilling', many: 'shillings', abbr: 's', worth: S, metal: 'silver' },
    { id: 'penny', one: 'penny', many: 'pennies', abbr: 'd', worth: 1, metal: 'copper' }
  ];
  // how many of each coin make up an amount: [crowns, shillings, pennies]
  function parts(p) {
    p = Math.max(0, Math.round(p || 0));
    return [Math.floor(p / C), Math.floor((p % C) / S), p % S];
  }
  // "1 crown, 4 shillings and 6 pennies"; "8 shillings"; "nothing"
  function say(p) {
    const bits = parts(p)
      .map((n, i) => (n ? n + ' ' + (n === 1 ? COINS[i].one : COINS[i].many) : ''))
      .filter(Boolean);
    if (!bits.length) return 'nothing';
    return bits.length === 1 ? bits[0] : bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1];
  }
  // "1c 4s 6d", for tight spaces
  function short(p) {
    const bits = parts(p)
      .map((n, i) => (n ? n + COINS[i].abbr : ''))
      .filter(Boolean);
    return bits.length ? bits.join(' ') : '0d';
  }
  // coins drawn as little discs with their counts (styled by .mny in css/style.css)
  function html(p) {
    const ps = parts(p);
    const out = ps
      .map((n, i) =>
        n || (i === 2 && !ps[0] && !ps[1])
          ? `<span class="mny mny-${COINS[i].metal}" title="${COINS[i].many}"><i></i>${n}</span>`
          : ''
      )
      .join('');
    return `<span class="mny-row">${out}</span>`;
  }
  return {
    S,
    C,
    COINS,
    parts,
    say,
    short,
    html,
    s: n => n * S, // shillings → pennies
    c: n => n * C, // crowns → pennies
    // saves from before the coins counted in "gold": one of those is a shilling now
    fromOldGold: g => Math.round((g || 0) * S)
  };
})();
if (typeof module !== 'undefined') module.exports = Money;
