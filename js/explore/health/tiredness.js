// Tiredness and sleep.
'use strict';

// ── tiredness: you're awake whenever the clock runs (walking, fighting, travelling). After AWAKE.tired
//    minutes you're too tired to cast (you fight with the Actions alone), after AWAKE.drain (a whole day, so a
//    night's quest doesn't hurt you) you lose
//    drainPerHour of your HP every hour you stay up (never below 1). Sleeping (an inn, a camp, the Healing
//    House) takes AWAKE.sleep minutes, or on till 07:00 if you'd wake before it, and clears it.
const AWAKE = {
  warn: 14 * 60,
  tired: 16 * 60,
  drain: 24 * 60,
  drainPerHour: 0.05,
  sleep: 8 * 60,
  canSleep: 8 * 60
};
let awake = 2 * 60,
  drainAcc = 0;
const tired = () => !isKid() && awake >= AWAKE.tired;
function passAwake(min) {
  mendTick(min);
  elixirTick(min);
  poisonTick(min);
  if (isKid()) {
    awake = 0;
    renderTired();
    return;
  }
  const before = awake;
  awake += min;
  if (before < AWAKE.warn && awake >= AWAKE.warn && awake < AWAKE.tired)
    toast("You're growing weary. Find a bed before long.");
  if (before < AWAKE.tired && awake >= AWAKE.tired)
    toast("You're too tired to cast. Your spells won't come until you've slept: find an inn.");
  if (before < AWAKE.drain && awake >= AWAKE.drain)
    toast('Exhaustion is wearing you down: you lose strength every hour you stay awake.');
  const over = Math.min(min, Math.max(0, awake - AWAKE.drain));
  if (over > 0 && chars) {
    const key = wizKeys[wizIdx];
    drainAcc += (over / 60) * AWAKE.drainPerHour * maxHp(key);
    const n = Math.floor(drainAcc);
    if (n > 0) {
      drainAcc -= n;
      vit[key] = Math.max(1, hpOf(key) - n);
    }
  }
  renderTired();
}
function addTime(min) {
  fwd(min);
  passAwake(min);
  renderClock();
  renderHp();
}
// what a night's sleep would bring you to (gain: a share of max HP, SLEEP_HEAL)
function sleepTo(key, gain) {
  if (key === wizKeys[wizIdx] && isPoisoned()) return hpOf(key); // a poisoned wound won't close
  return Math.min(maxHp(key), hpOf(key) + Math.ceil(maxHp(key) * gain));
}
// sleep: mend gain (a share of max HP; your allies too); returns the time you wake
function sleep(gain) {
  const key = wizKeys[wizIdx];
  if (gain == null) gain = SLEEP_HEAL.bed;
  if (!isPoisoned()) vit[key] = sleepTo(key, gain);
  else toast(dlg('poison.it-wont-close'));
  allies.forEach(a => {
    if (a.hp == null || a.poison) return;
    const mx = allyMax(a);
    a.hp = Math.min(mx, a.hp + Math.ceil(mx * gain));
    if (a.hp >= mx) a.hp = null;
  });
  allies.forEach(a => mendGuards(a, gain));
  clearDressed();
  newDay();
  let mins = AWAKE.sleep;
  const wake = (clock + mins) % 1440;
  if (wake < 7 * 60) mins += 7 * 60 - wake;
  mendTick(mins);
  elixirTick(mins);
  poisonTick(mins);
  fwd(mins);
  checkStudies();
  awake = 0;
  drainAcc = 0;
  renderHp();
  renderClock();
  renderTired();
  return clockLabel();
}
const sleepy = () => awake >= AWAKE.canSleep;
function renderTired() {
  const t = el.tired;
  if (!t) return;
  const h = Math.floor(awake / 60),
    st = awake >= AWAKE.drain ? 'drain' : awake >= AWAKE.tired ? 'tired' : awake >= AWAKE.warn ? 'warn' : '';
  t.hidden = !st;
  t.className = 'ex-tired ' + st;
  t.textContent = st === 'drain' ? 'Exhausted' : st === 'tired' ? 'Too tired to cast' : 'Weary';
  t.title =
    'Awake ' +
    h +
    ' hours. ' +
    (st === 'drain'
      ? 'You lose HP every hour until you sleep.'
      : st === 'tired'
        ? 'No spells until you sleep; past 24 hours you start to lose HP.'
        : "At 16 hours you'll be too tired to cast.") +
    ' Sleep at an inn or a camp.';
}
