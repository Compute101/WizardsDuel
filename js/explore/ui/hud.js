// The chips in the top bar: the time, what you carry, how you are.
'use strict';

function renderClock() {
  if (!el.night) return;
  const d = darkness();
  const SUN = '\u2600\uFE0E',
    MOON = '\u263E\uFE0E'; // text forms, never emoji
  el.night.textContent =
    lightMode === 'day'
      ? SUN + ' Day'
      : lightMode === 'night'
        ? MOON + ' Night'
        : (d > 0.5 ? MOON : d > 0 ? '\u25D0' : SUN) + ' ' + clockLabel();
}
function renderSpill() {
  // The top bar's carry chip is gone (the user's call): coins, spill and potions are in the satchel only.
  if (el.spill) el.spill.hidden = true;
}
