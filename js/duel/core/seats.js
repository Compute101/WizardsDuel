// Seats: who sits where, whose side they're on, and whether a person plays them.

// A seat carries its own character once the duel starts; before that, fall back to the picks
function seatCfg(who) {
  return (gs && gs[who] && gs[who].cfg) || (who === 'p1' ? p1Cfg : p2Cfg);
}

function seatKey(who) {
  return (gs && gs[who] && gs[who].key) || (who === 'p1' ? p1Key : p2Key);
}

// Teams and targets. A seat knocked out of a 3–4 seat duel is `out` and takes no further part.
function seatTeam(who) {
  return (gs[who] && gs[who].team) || who;
}

function activeSeats() {
  return PLAYERS.filter(w => gs[w] && !gs[w].out);
}

function foesOf(who) {
  return activeSeats().filter(w => seatTeam(w) !== seatTeam(who));
}

function alliesOf(who) {
  return activeSeats().filter(w => w !== who && seatTeam(w) === seatTeam(who));
}

function isHumanSeat(who) {
  if (seatSetup && multiMode) return !!seatSetup.find(st => st.who === who).human;
  return twoPlayerMode || who === 'p1';
}
