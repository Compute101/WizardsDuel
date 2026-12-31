// ═══════════════════════════════════════════════════════════════════════
// THE COUNTING HOUSE'S ART (js/counting_house.js): sailors' faces, made by the user's portrait generator
// (js/portraits.js) from each one's own seed, so everybody has a face of their own and keeps it, and the goods'
// icons (SVG), which stand in for sheet 110 (docs/art-prompts.md 2). A named person's own painted face, once it's
// there, is used instead (js/placeholders.js).
// ═══════════════════════════════════════════════════════════════════════
const HouseArt = (() => {
  'use strict';
  const COAT = { master: '#2c3e66', mate: '#3f5f7a', carpenter: '#8a6238', cook: '#e6dcc8', mage: '#6a3f8c' },
    BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // till the parts are in
  // the people with names of their own (js/portraits.js, LOOK)
  const LOOKS = {
    fp_tolla: { sex: 'f', seed: 5, look: { head: 'femaleBig', skin: '#d8905f', hair: '#b89778', style: 'shortParted', eyes: '#3f6f9c', eye: 'eye1', brow: 'brow2', browMood: 0, nose: 'nose2', mouth: 'mouth1', mood: 0, age: 2, cheek: null, ring: null, hat: null, glasses: null, coat: '#34568a', scarf: null } }, // prettier-ignore
    fp_beck: { sex: 'm', seed: 9, look: { head: 'male', skin: '#6b4028', hair: '#1c1410', style: 'cropped', eyes: '#4a2c14', eye: 'eyeRound', ey: 0, ex: 0, by: -1, brow: 'brow1', browMood: 2, ear: 'ear2', nose: 'nose3', apex: null, mouth: 'mouth4', mood: 1, chin: null, cheek: null, age: 0, whiskers: 0, ring: null, hat: null, glasses: null, coat: '#e8e0cc', scarf: '#b8433a' } }, // prettier-ignore
    fp_dorrit: { sex: 'f', seed: 14, look: { head: 'female', skin: '#e8b894', hair: '#efece4', style: 'bun', eyes: '#6c7078', eye: 'eye1', ey: 1, brow: 'brow1', browMood: 0, nose: 'nose7', mouth: 'mouth3', mood: 0, age: 3, cheek: 'cheek2', ring: null, hat: null, glasses: 'glasses', quills: 1, coat: '#e0b83c', scarf: '#2a2420' } }, // prettier-ignore
    fp_corvo: { sex: 'f', seed: 21, look: { head: 'femaleBig', skin: '#c28155', hair: '#1c1414', style: 'curls', eyes: '#5a3a1c', eye: 'eyeRound', brow: 'brow2', browMood: 2, nose: 'nose5', mouth: 'mouth3', mood: 1, age: 2, cheek: null, ring: 'ring4', oneRing: false, metal: ['#e6c040', '#b89028'], hat: 'headscarf', hatCols: ['#c8302c', '#f0d8a0'], glasses: null, coat: '#d8788c', scarf: null } } // prettier-ignore
  };
  // a sailor's face, as a data URL: p is { face (the seed), race, sex, trade, years, marks, art, land }
  function faceOf(p) {
    const real = p.art && window.Placeholders && Placeholders.realFace(p.art);
    if (real) return real;
    const L = LOOKS[p.art],
      has = k => (p.marks || []).some(m => m.k === k);
    return (
      Portraits.face({
        seed: p.face || 1,
        race: p.race,
        sex: p.sex,
        years: p.years,
        beard: has('beard'),
        scar: has('scar'),
        coat: COAT[p.trade],
        land: p.land,
        ...L
      }) || BLANK
    );
  }

  // ── the goods ── 32 × 32, chunky, a dark line round each
  const O = 'stroke="#2a1a10" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const ICON = {
    barley: `<path ${O} fill="#d8b070" d="M8 12q-3 8 0 15q8 3 16 0q3-7 0-15q-3-3-5-3h-6q-3 0-5 3z"/><path ${O} fill="#b88a48" d="M12 9q4-3 8 0l1-4q-5-2-10 0z"/><path ${O} fill="none" d="M16 24v-8m0 3l-3-3m3 3l3-3m-3 6l-3-3m3 3l3-3"/>`,
    butter: `<path ${O} fill="#c8d4dc" d="M5 19h22l-3 8h-16z"/><path ${O} fill="#ffe27a" d="M8 11l12-3 5 3v8h-17z"/><path ${O} fill="#f4c84a" d="M8 11h12v8h-12z"/>`,
    salt: `<path ${O} fill="#eef2f4" d="M6 24l4-13 8-4 8 6 1 11-8 4z"/><path ${O} fill="#c4d0d8" d="M18 7l1 21 8-4-1-11z"/><path d="M11 14l3-2M11 20l4-1" ${O}/>`,
    bacon: `<path ${O} fill="#c8564a" d="M6 9q10-5 20 0l1 14q-11 6-22 0z"/><path d="M8 13q8-4 16 0M8 18q8-4 17 0M9 23q7-3 15 0" fill="none" stroke="#fbe0cc" stroke-width="2.6"/>`,
    tiles: `<path ${O} fill="#dfe8f2" d="M9 5h17v17h-17z"/><path ${O} fill="#f7fafc" d="M5 10h17v17h-17z"/><path fill="none" stroke="#2f62a8" stroke-width="1.8" d="M8 13h11v11h-11zM13.500 13v11M8 18.500h11"/>`,
    apricots: `<path ${O} fill="#a87840" d="M5 17h22l-3 10h-16z"/><circle cx="11" cy="14" r="5" ${O} fill="#f49a3a"/><circle cx="21" cy="14" r="5" ${O} fill="#e8812c"/><circle cx="16" cy="10" r="5" ${O} fill="#ffb450"/><path d="M16 6l2-3" ${O}/>`,
    brass: `<path ${O} fill="#e0a83c" d="M16 5l2 3 4-1 1 4 4 1-1 4 3 2-3 3 0 4-4 0-2 3-4-1-4 1-2-3-4 0 0-4-3-3 3-2-1-4 4-1 1-4 4 1z"/><circle cx="16" cy="17" r="5" ${O} fill="#7a4a1c"/>`,
    clocks: `<path ${O} fill="#8a4c28" d="M7 14l9-10 9 10v13h-18z"/><circle cx="16" cy="17" r="6" ${O} fill="#fff4d8"/><path d="M16 13v4l3 2" ${O} fill="none"/><path d="M13 27v3M19 27v3" ${O}/>`,
    china: `<path ${O} fill="#f8f6f0" d="M8 13h14q1 13-7 13t-7-13z"/><path ${O} fill="none" d="M22 15q6 0 4 5t-6 3"/><path ${O} fill="#f8f6f0" d="M8 16l-5-3 1 5 5 4z"/><path ${O} fill="#dcd8cc" d="M10 13q5-7 10 0z"/><circle cx="15" cy="8" r="1.500" ${O} fill="#f8f6f0"/>`,
    silk: `<path ${O} fill="#8a5ac0" d="M6 11h16v14h-16z"/><ellipse cx="22" cy="18" rx="4" ry="7" ${O} fill="#b48ae0"/><path ${O} fill="none" d="M22 14q2 4 0 8"/><path ${O} fill="#a878d8" d="M6 25q-3 3 2 4l8-1v-3z"/>`,
    spice: `<path ${O} fill="#f0e0c4" d="M9 11h14v14q-7 4-14 0z"/><path ${O} fill="#c8382c" d="M9 15q7 3 14 0v10q-7 4-14 0z"/><path ${O} fill="#9a6a38" d="M10 6h12v5h-12z"/>`,
    spill: `<path ${O} fill="#48b8f0" d="M16 3l6 9-2 15h-8l-2-15z"/><path fill="#c8f0ff" d="M16 6l-3 7 2 12 1-1z"/><path ${O} fill="#2f8cc8" d="M22 16l4 3-2 8h-4zM10 16l-4 3 2 8h4z"/>`
  };
  const svg = (inner, cls) =>
    `<svg class="ch-ic ${cls || ''}" viewBox="0 0 32 32" aria-hidden="true">${inner}</svg>`;
  const good = (g, cls) => svg(ICON[g] || '', cls);
  const cat = () =>
    svg(
      `<path ${O} fill="#e08a3c" d="M9 28q-3-8 2-13l-1-8 4 3q3-1 5 0l3-2v7q5 5 2 13z"/><path ${O} fill="none" d="M24 26q5-1 4-7"/><path d="M13 14v1M18 14v1" ${O}/><path fill="#fff0dc" d="M13 18h5l-1 7h-3z"/>`
    );
  return { faceOf, LOOKS, good, cat, svg, ICON };
})();
window.HouseArt = HouseArt;
