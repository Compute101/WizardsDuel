// Companions talking to each other as you walk.
'use strict';

// ── Banter (step 7): companions talk to each other as you walk, a speech bubble over each in turn. Each pair's
// thread (js/companion_talk.js) runs in order; one exchange every BANTER.every seconds of walking with two
// companions, sooner after something's happened (a fight won, a choice they noticed). What was said is kept
// in the satchel (overheard), in case you missed it.
const BANTER = { first: 40, every: 150, nudge: 6, fresh: 180, gap: 450, line: 2000, perChar: 55 };
let talked = {}, // pair → exchanges done (saved)
  overheard = [], // the last few exchanges, newest first (saved)
  banter = null, // {lines:[[who,text]], i, at}
  banterT = BANTER.first,
  lastEvent = null; // {tag, at}
function banterNudge(tag) {
  lastEvent = { tag, at: performance.now() };
  banterT = Math.min(banterT, BANTER.nudge);
}
const lineMs = l => BANTER.line + l[1].length * BANTER.perChar;
function updateBanter(dt) {
  if (!Talk) return;
  const shown = partyShown() && el.say && el.say.hidden && !worldOpen;
  if (banter) {
    const now = performance.now();
    if (!shown) {
      banter.at = now; // hold the line till they're back in view
      return;
    }
    if (now - banter.at > lineMs(banter.lines[banter.i]) + BANTER.gap) {
      banter.i++;
      banter.at = now;
      if (banter.i >= banter.lines.length) banter = null;
    }
    return;
  }
  const here = allies.filter(isCompanion),
    present = here.map(a => a.key).concat(guardsHere() ? ['brask', 'oddny'] : []);
  if (!shown || present.length < 2) return;
  if ((banterT -= dt) > 0) return;
  banterT = BANTER.every * (0.8 + Math.random() * 0.4);
  const ev = lastEvent && performance.now() - lastEvent.at < BANTER.fresh * 1000 ? lastEvent.tag : null;
  const n = Talk.next(
    {
      present,
      place: Party ? Party.placeKind(MAP) : 'any',
      after: ev,
      night: darkness() > 0.5
    },
    talked
  );
  if (!n) return;
  talked[n.pair] = n.n + 1;
  if (ev && n.entry.when && n.entry.when.after) lastEvent = null; // that event's been spoken of
  const lines = n.entry.lines.map(([who, text]) => [who, fillTalk(text, nameOfKey(who))]);
  banter = { lines, i: 0, at: performance.now() };
  overheard.unshift({ lines });
  if (overheard.length > 8) overheard.pop();
  save();
}
// where a speaker stands: a follower, or you
function speakerAt(who) {
  if (who === 'you') return { x: wiz.x, y: wiz.y, h: WIZ_H * (MAP.people || 1) };
  const p = party.find(q => q.al.key === who);
  if (!p) return null;
  const c = allyDef(p.al) || {};
  return { x: p.x, y: p.y, h: WIZ_H * (c.spriteHeight || 1) * (MAP.people || 1) };
}
// the bubble: wrapped to BUBBLE_W screen px, at the greetings' size, kept on screen
const BUBBLE_W = 230;
function drawBanter(cw) {
  if (!banter || !partyShown()) return;
  const [who, text] = banter.lines[banter.i],
    sp = speakerAt(who);
  if (!sp) return;
  const age = performance.now() - banter.at,
    a = Math.max(0, Math.min(1, age / 200, (lineMs(banter.lines[banter.i]) - age) / 300));
  if (a <= 0) return;
  const k = 1 / zoom,
    fs = GREET_PX * k,
    pad = 7 * k,
    maxW = BUBBLE_W * k;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `${fs.toFixed(2)}px Cinzel, serif`;
  const rows = [];
  let row = '';
  for (const w of text.split(' ')) {
    const t = row ? row + ' ' + w : w;
    if (row && ctx.measureText(t).width > maxW) {
      rows.push(row);
      row = w;
    } else row = t;
  }
  if (row) rows.push(row);
  const lh = fs * 1.25,
    tw = Math.max(...rows.map(r => ctx.measureText(r).width)) + pad * 2,
    bh = rows.length * lh + pad * 1.4;
  const bx = Math.max(cam.x + tw / 2 + 4 * k, Math.min(cam.x + cw - tw / 2 - 4 * k, sp.x)),
    by = Math.max(cam.y + bh + 4 * k, sp.y - sp.h - 8 * k);
  ctx.fillStyle = who === 'you' ? 'rgba(230,240,255,0.95)' : 'rgba(250,240,215,0.95)';
  ctx.strokeStyle = 'rgba(60,40,20,0.85)';
  ctx.lineWidth = 1.5 * k;
  ctx.beginPath();
  ctx.rect(bx - tw / 2, by - bh, tw, bh);
  ctx.fill();
  ctx.stroke();
  const tx = Math.max(bx - tw / 2 + 8 * k, Math.min(bx + tw / 2 - 8 * k, sp.x));
  ctx.beginPath();
  ctx.moveTo(tx - 5 * k, by);
  ctx.lineTo(tx + 5 * k, by);
  ctx.lineTo(tx, by + 7 * k);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2810';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  rows.forEach((r, i) => ctx.fillText(r, bx, by - bh + pad * 0.7 + lh * (i + 0.5)));
  ctx.restore();
}
