// The clock: a day passes in 16 minutes of play, and it gets dark.
'use strict';

// ── the clock: a day passes in DAY_MS of play (paused during battles). lightMode: 'auto' follows it,
//    'day' / 'night' hold it (the ☀ button cycles them).
const DAY_MS = 16 * 60 * 1000;
let clock = 9 * 60,
  lightMode = 'auto'; // minutes since midnight
let days = 0; // whole game days gone by (saved): a companion's lesson counts a week of them
const gameMin = () => days * 1440 + clock;
function darkness() {
  if (kidCity()) return 0;
  if (lightMode === 'day') return 0;
  if (lightMode === 'night') return 1;
  const h = clock / 60;
  if (h >= 7 && h < 18) return 0; // day
  if (h >= 18 && h < 20.5) return (h - 18) / 2.5; // dusk
  if (h >= 5 && h < 7) return 1 - (h - 5) / 2; // dawn
  return 1; // night
}
const roomDim = () => (isKid() ? 0.25 : MAP && MAP.homely ? 0.34 : 0.55); // how dark a room is (a little explorer's are cosier)
function clockLabel() {
  const h = Math.floor(clock / 60),
    m = Math.floor(clock % 60);
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
}
// a night's sleep, a new day: a gift will be welcome again
function newDay() {
  gifted = {};
}
