// Switching between the page's screens, and passing the device on.

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  const pzExit = document.getElementById('btn-pz-exit');
  if (pzExit) pzExit.style.display = id === 'puzzle-screen' && trainingMode ? '' : 'none';
  syncBattleMusic();
}

// Several people still in the duel share the device: picks are handed over and kept secret.
// A knocked-out player is out — their go is skipped — so this counts only players still standing.
function passPhone() {
  return twoPlayerMode || (multiMode && !!seatSetup && activeSeats().filter(isHumanSeat).length > 1);
}

// ── PROFILE STATS (js/profiles.js) ──
// Who sits in each seat comes from Profiles.seats (set when a mode starts); guests and AI seats aren't recorded.
const hasProfiles = () => typeof Profiles !== 'undefined';

function playerLabel(who) {
  return (hasProfiles() && Profiles.nameOf(who)) || 'Player ' + (PLAYERS.indexOf(who) + 1);
}

// The Duel menu, over the title screen
function showDuelMenu(on) {
  document.getElementById('duel-overlay').style.display = on ? 'flex' : 'none';
}

function activeProfileId() {
  return hasProfiles() && Profiles.active() ? Profiles.active().id : null;
}
