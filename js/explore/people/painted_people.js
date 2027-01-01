// People painted from the hero figures, always made to look different from you.
'use strict';

let npcLookFor = null;
const lookKey = () => JSON.stringify(hero ? [hero.fig, hero.robe] : null);
async function prepNpcs() {
  const H = window.ExploreHero;
  if (!H) return;
  npcLookFor = lookKey();
  const reg = async (key, look, o) => {
    const d = await H.def(H.avoidLook(look, hero)),
      el_ = H.ELEMS.find(e => e.id === look.elem) || H.ELEMS[0];
    const c = Object.assign({}, d, {
      name: look.name.toUpperCase(),
      title: o.title || 'Bandit Mage of ' + el_.name,
      hp: o.hp || 48,
      phys: { atk: o.atk || 4 },
      hero: false,
      bandit: true,
      arena: 'ruins'
    });
    chars[key] = c;
    if (typeof CHAR_DEFS !== 'undefined') CHAR_DEFS[key] = c;
    return c;
  };
  // four at a time, so the figures download side by side and the painting (CPU work) is spread
  // among the downloads instead of piling up after them; each one painted moves the loading bar
  const jobs = [],
    counted = fn => jobs.push({ fn, done: LoadBar.step(NPC_PAINT) });
  const B = window.ExploreBands;
  if (B) {
    for (const b of B.BANDS)
      if (b.bandit) {
        b.wizard = 'bandit_' + b.id;
        counted(() => reg('bandit_' + b.id, b.bandit, { hp: b.level >= 3 ? 60 : 54 }));
      }
    (B.ROGUES || []).forEach((r, i) =>
      counted(() => reg('rogue_' + i, r, { hp: 46, title: 'Leading a Rival Crew' }))
    );
  }
  const F = Folk && Folk.FOLK;
  if (F)
    for (const role in F)
      if (F[role].look)
        counted(async () => {
          const d = await H.def(H.avoidLook(F[role].look, hero));
          F[role]._sprite = d.sprite;
          F[role]._face = d.face;
          F[role]._glow = d.glow;
        });
  let k = 0;
  const worker = async () => {
    while (k < jobs.length) {
      const j = jobs[k++];
      await j.fn();
      j.done();
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}
function npcCount() {
  // how many prepNpcs paints
  const B = window.ExploreBands,
    F = window.ExploreFolk && ExploreFolk.FOLK;
  return (
    (B ? B.BANDS.filter(b => b.bandit).length + (B.ROGUES || []).length : 0) +
    (F ? Object.values(F).filter(f => f.look).length : 0)
  );
}
