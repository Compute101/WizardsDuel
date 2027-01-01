// ── Wheel art: the spell wheel's frame and its icon set, drawn as SVG (no emoji) ──
// WheelArt.defs are put once into a hidden <svg> in the page, so any wheel (the battle wheel in js/duel,
// the spell book's three) can <use> its icons and fill with its gradients. Icons are line art on a 24-unit
// grid in currentColor, so a <use> takes its colour from `color`. Signature abilities have no art of their
// own yet: they show their element's icon with a gold star (WheelArt.icon(..., {star:true})).
const WheelArt = (() => {
  const GLYPHS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ']; // the Arcana alphabet (CLAUDE.md)
  const ICONS = {
    fire:
      '<path d="M12 2.5c.9 3.4 5.3 5.6 5.3 11.4a5.3 5.3 0 0 1-10.6 0c0-2.7 1.4-4.2 2.1-6.1 1 1.1 1.4 2.4 1.4 3.7 1-2.5.5-6.1 1.8-9z" fill="currentColor" fill-opacity=".22"/>' +
      '<path d="M12 19.2a2.4 2.4 0 0 1-2.4-2.4c0-1.7 1.5-2.6 2.4-4.4.9 1.8 2.4 2.7 2.4 4.4a2.4 2.4 0 0 1-2.4 2.4z" fill="currentColor" fill-opacity=".55"/>',
    air: '<path d="M3 9h10.5a2.8 2.8 0 1 0-2.8-2.8"/><path d="M3 13h15a3 3 0 1 1-3 3"/><path d="M3 17h6.5"/><path d="M15.5 9.2h3"/>',
    lightning:
      '<path d="M13.5 2 5.5 13.5H11L9.5 22l9-12.5H13L15 2z" fill="currentColor" fill-opacity=".28"/>',
    arcane:
      '<path d="M12 3.5l1.7 6.8 6.8 1.7-6.8 1.7L12 20.5l-1.7-6.8L3.5 12l6.8-1.7z" fill="currentColor" fill-opacity=".28"/>' +
      '<circle cx="12" cy="12" r="9" stroke-dasharray="1.6 2.6"/>',
    water:
      '<path d="M12 3c2.9 4.3 6 7.4 6 11.2a6 6 0 0 1-12 0C6 10.4 9.1 7.3 12 3z" fill="currentColor" fill-opacity=".2"/>' +
      '<path d="M8.6 15.4c1.1.9 2.3.9 3.4 0s2.3-.9 3.4 0"/><path d="M9.6 11.4c.5-1 1.1-1.8 1.6-2.5"/>',
    earth:
      '<path d="M2.5 20 9 8.5l3.6 6 2.4-3.6L21.5 20z" fill="currentColor" fill-opacity=".25"/>' +
      '<path d="M9 8.5 7.6 12l1.8-.9 1.4 1.3"/><path d="M15 10.9l-1 2.4 1.4-.6"/>',
    ice:
      '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/>' +
      '<path d="M9.8 4.3 12 6.3l2.2-2M9.8 19.7 12 17.7l2.2 2M4.6 10.3l2.9-.6-.9-2.8M19.4 13.7l-2.9.6.9 2.8M4.6 13.7l2.9.6-.9 2.8M19.4 10.3l-2.9-.6.9-2.8"/>',
    dark:
      '<path d="M15.5 3.2a9 9 0 1 0 5.3 13.3A7.2 7.2 0 0 1 15.5 3.2z" fill="currentColor" fill-opacity=".28"/>' +
      '<path d="M17.6 6.2l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor"/>',
    // the categories
    damage:
      '<path d="M12 2l2.2 6.5L21 7l-4.6 5L21 17l-6.8-1.5L12 22l-2.2-6.5L3 17l4.6-5L3 7l6.8 1.5z" fill="currentColor" fill-opacity=".25"/>',
    protect:
      '<path d="M12 2.8 19.5 5.6v5.8c0 4.7-3.2 8.3-7.5 10-4.3-1.7-7.5-5.3-7.5-10V5.6z" fill="currentColor" fill-opacity=".22"/>' +
      '<path d="M12 6.8v10.4"/>',
    dispel:
      '<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3.5 3.5 0 1 1 15.5 10a5.5 5.5 0 1 1-6.9 7.4"/>' +
      '<circle cx="5.2" cy="20" r=".9" fill="currentColor"/><circle cx="3.4" cy="16.4" r=".7" fill="currentColor"/><circle cx="20.3" cy="5" r=".8" fill="currentColor"/>',
    // the free Actions (the wheels' centres)
    attack:
      '<path d="M20 4h-3.2L7.6 13.2l3.2 3.2L20 7.2z" fill="currentColor" fill-opacity=".25"/>' +
      '<path d="M5.5 11.5l7 7M7.6 16.4 4 20"/><circle cx="3.6" cy="20.4" r="1.2"/>',
    guard:
      '<path d="M12 2.8 19.5 5.6v5.8c0 4.7-3.2 8.3-7.5 10-4.3-1.7-7.5-5.3-7.5-10V5.6z" fill="currentColor" fill-opacity=".22"/>' +
      '<path d="M12 6.5v11M7.8 10.6h8.4"/>',
    // a fighter's arms on the satchel's Party page (`weapon.icon` in fighters.json; a sword is `attack`, a shield `guard`)
    axe: '<path d="M12 22V2.5"/><path d="M12 5.500h2.500c2 0 3.6-1 5-2.8 1.6 3.8 1.6 7.8 0 11.6-1.4-1.8-3-2.8-5-2.800H12z" fill="currentColor" fill-opacity=".3"/><path d="M12 6.500H9.500v4H12"/>',
    halberd:
      '<path d="M11 22.500V7"/><path d="M11 1.2 13 7H9z" fill="currentColor" fill-opacity=".3"/><path d="M11 8h2.500c1.8 0 3-.8 4-2.2 1.3 3 1.3 6.2 0 9.2-1-1.4-2.2-2.2-4-2.200H11z" fill="currentColor" fill-opacity=".3"/><path d="M11 9 6 10.300l5 1.5"/>',
    spear:
      '<path d="M4 21 15 9"/><path d="M21 3l-1.6 6.2-2.8 1.6-2.9-2.8 1.5-2.9z" fill="currentColor" fill-opacity=".25"/>',
    hammer:
      '<path d="M4.5 20.5 13 11"/><path d="M10.6 6.2l3.6-3.4 7 7-3.5 3.6z" fill="currentColor" fill-opacity=".25"/>',
    bow: '<path d="M7 3c8 1.5 11.5 6 14 14"/><path d="M7 3 21 17" stroke-width="1"/><path d="M4 20 17.5 6.500M17.5 6.500h-4M17.5 6.500v4M4 20l.4-3M4 20l3-.4"/>',
    claws: '<path d="M6 4c-.5 6 .5 11 3 16M12 3c-.5 6.5.3 12 2.3 17M18 4c0 5.5.5 10 1.7 14"/>',
    suit: '<path d="M8 3 3.5 6l1.7 5 2.3-.8V21h9V10.200l2.3.8 1.7-5L16 3c-1 1.7-2.3 2.5-4 2.500S9 4.7 8 3z" fill="currentColor" fill-opacity=".22"/><path d="M12 5.500V21M7.5 13h9M7.5 17h9"/>',
    grapple:
      '<path d="M7.5 7.5a4.8 4.8 0 1 1 6.8 6.8l-1.6 1.6"/><path d="M16.5 16.5a4.8 4.8 0 1 1-6.8-6.8l1.6-1.6"/>',
    // what else can sit in a sector
    seal:
      '<rect x="5.5" y="10.5" width="13" height="10" rx="2" fill="currentColor" fill-opacity=".25"/>' +
      '<path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7M12 14v3"/><circle cx="12" cy="13.6" r=".9" fill="currentColor"/>',
    cleanse:
      '<path d="M10 3l1.6 5.4L17 10l-5.4 1.6L10 17l-1.6-5.4L3 10l5.4-1.6z" fill="currentColor" fill-opacity=".3"/>' +
      '<path d="M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8zM18.5 3.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z" fill="currentColor"/>',
    hide:
      '<path d="M12 2.8 19.5 5.6v5.8c0 4.7-3.2 8.3-7.5 10-4.3-1.7-7.5-5.3-7.5-10V5.6z" fill="currentColor" fill-opacity=".15"/>' +
      '<path d="M4.8 9.4c1.2 1.4 2.6 1.4 3.8 0 1.1 1.4 2.5 1.4 3.4 0 .9 1.4 2.3 1.4 3.4 0 1.2 1.4 2.6 1.4 3.8 0M5.8 13.4c1 1.3 2.4 1.3 3.4 0 .9 1.3 2.3 1.3 2.8 0 .5 1.3 1.9 1.3 2.8 0 1 1.3 2.4 1.3 3.4 0M8 17.3c.9 1.1 2 1.1 2.7 0 .5 1.1 1.6 1.1 2.6 0 .7 1.1 1.8 1.1 2.7 0"/>',
    banned: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    unlearnt:
      '<path d="M3 5.5c3-1.3 6-1.3 9 .7 3-2 6-2 9-.7v13c-3-1.3-6-1.3-9 .7-3-2-6-2-9-.7z" fill="currentColor" fill-opacity=".15"/><path d="M12 6.2v13"/>',
    star: '<path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" fill="currentColor"/>',
    // the battle screen's other buttons
    meditate:
      '<circle cx="12" cy="5.2" r="2.3" fill="currentColor" fill-opacity=".35"/>' +
      '<path d="M12 7.8v6.4M12 9.8c-2 .9-3.6 2.4-4.8 4.4M12 9.8c2 .9 3.6 2.4 4.8 4.4"/>' +
      '<path d="M4 18.2c2.7-1.9 5.4-1.9 8 0 2.6-1.9 5.3-1.9 8 0" fill="currentColor" fill-opacity=".2"/>' +
      '<path d="M5.5 20.8h13" stroke-opacity=".55"/>',
    phase:
      '<path d="M12 12a1.6 1.6 0 1 1 1.6-1.6 3.4 3.4 0 1 1-5.1 2.9 5.2 5.2 0 1 1 8.6 3.6 7 7 0 0 1-10.7-.6"/>' +
      '<path d="M3.5 7.5l1.6.4M19.8 4.5l-.9 1.4M20.5 18.5l-1.5-.5" stroke-opacity=".6"/>',
    // a draught from your belt (Explore)
    potion:
      '<path d="M9.5 3h5M10.3 3v4.6c-3.3 1.1-5.3 3.8-5.3 6.9 0 3.9 3.1 6.5 7 6.5s7-2.6 7-6.5c0-3.1-2-5.8-5.3-6.9V3"/>' +
      '<path d="M5.6 13.2c2.1-1 4.3-1 6.4 0s4.3 1 6.4 0c.3 4-2.4 6.3-6.4 6.3s-6.7-2.3-6.4-6.3z" fill="currentColor" fill-opacity=".35"/>' +
      '<path d="M9 15.6l.2.2M14.6 16.4l.2.2" stroke-opacity=".7"/>',
    // field battles' panel (js/field_battle.js): the captain's orders and the panel's tools
    advance:
      '<path d="M4 18l8-6 8 6" stroke-opacity=".5"/><path d="M4 12.5l8-6 8 6"/><path d="M12 6.5V2.8" stroke-opacity=".6"/>',
    hold: '<path d="M6 21V3.5"/><path d="M6 4h11l-2.6 3.8L17 11.6H6z" fill="currentColor" fill-opacity=".25"/><path d="M3 21h6"/>',
    fallback: '<path d="M10 5.5 4 11.5l6 6"/><path d="M4.5 11.5H14a6 6 0 0 1 6 6v1"/>',
    focus:
      '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity=".3"/><path d="M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4"/>',
    stay: '<ellipse cx="12" cy="18.5" rx="7.5" ry="2.6" stroke-dasharray="2.2 2"/><path d="M12 3v11.5M8.5 11l3.5 3.5 3.5-3.5"/>',
    quick: '<path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6z" fill="currentColor" fill-opacity=".25"/>',
    weave:
      '<path d="M4 17c3-6 5-9 8-9s2 6 5 6 2.5-2.5 3-4"/><circle cx="4" cy="17" r="1.2" fill="currentColor"/><path d="M17.5 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z" fill="currentColor"/>',
    zoomin: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20.5 20.5M7.5 10.5h6M10.5 7.5v6"/>',
    zoomout: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20.5 20.5M7.5 10.5h6"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" fill-opacity=".25"/>',
    fast: '<path d="M3.5 5.5v13l8-6.5zM12 5.5v13l8.5-6.5z" fill="currentColor" fill-opacity=".25"/>',
    slow: '<path d="M4 17.5h13.5c1.5 0 2.5-1 2.5-2.3 0-1-.8-1.7-1.8-1.7"/><path d="M6.5 17.5a5.5 5.5 0 0 1 11 0" fill="currentColor" fill-opacity=".25"/><path d="M18 13.5v-2.5a1.6 1.6 0 1 1 2.5 1.3"/>',
    skip: '<path d="M4 5.5v13l9-6.5z" fill="currentColor" fill-opacity=".25"/><path d="M17.5 5v14"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M12 10.5v6.5"/><circle cx="12" cy="7.3" r="1" fill="currentColor"/>',
    flag: '<path d="M6 21V3.5"/><path d="M6 4.5c3-1.8 5.5 1.8 8.5 0s3.5-.5 3.5-.5v8s-.5-1.3-3.5.5-5.5-1.8-8.5 0" fill="currentColor" fill-opacity=".35"/>',
    heart:
      '<path d="M12 20.5S3.5 15.2 3.5 9.2A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 2.2c0 6-8.5 11.3-8.5 11.3z" fill="currentColor" fill-opacity=".35"/>',
    mana: '<path d="M12 2.5 18.5 12 12 21.5 5.5 12z" fill="currentColor" fill-opacity=".3"/><path d="M12 7.5 15 12l-3 4.5L9 12z"/>',
    ward: '<path d="M12 2.8 19.5 5.6v5.8c0 4.7-3.2 8.3-7.5 10-4.3-1.7-7.5-5.3-7.5-10V5.6z" fill="currentColor" fill-opacity=".22"/>',
    orders:
      '<path d="M3.5 9.5v5l3 .5 11 4.5V4.5l-11 4.5z" fill="currentColor" fill-opacity=".2"/><path d="M7 15.2l1.3 4.8h2.5l-1-4.2M20 10v4"/>',
    ally: '<circle cx="12" cy="7.5" r="3.5" fill="currentColor" fill-opacity=".3"/><path d="M5 20.5a7 7 0 0 1 14 0"/>',
    leave: '<path d="M4 12h15M14 6.5l5.5 5.5-5.5 5.5"/>',
    // fighters' techniques and named fighters' own abilities (js/tech_path.js, TECHS / BASICS / PERKS in js/duel/fighters/perks.js)
    tech_bash:
      '<path d="M9.5 3.5 16 6v5c0 4-2.700 7.2-6.500 8.700C5.700 18.200 3 15 3 11V6z" fill="currentColor" fill-opacity=".25"/><path d="M18.500 8.500 21.500 7M19 12h3M18.500 15.500l3 1.500"/>',
    tech_protect:
      '<path d="M14.500 5.500 21 8v4.500c0 3.700-2.600 6.500-6.500 8-3.900-1.500-6.500-4.300-6.500-8V8z" fill="currentColor" fill-opacity=".25"/><circle cx="5" cy="6" r="2.200"/><path d="M2 14.500c0-2.500 1-4.300 3-4.300"/>',
    tech_cleave:
      '<path d="M3.500 16C5 7.500 12 3 20.500 5"/><path d="M3.500 16C7.500 10 13 7.500 20.500 5" /><path d="M7 21v-3.500M17 16v-4M5 19.300h4M15 14h4"/>',
    tech_taunt:
      '<path d="M3 9.500v5l3 .5 8 4V5L6 9z" fill="currentColor" fill-opacity=".25"/><path d="M17 8.500c1.500 2 1.500 5 0 7M19.500 6c2.700 3.500 2.700 8.500 0 12"/>',
    tech_rank:
      '<path d="M2.500 12H18"/><path d="M22 12l-5-2.500v5z" fill="currentColor" fill-opacity=".25"/><circle cx="9.500" cy="6" r="2"/><circle cx="9.500" cy="18" r="2"/>',
    tech_brace:
      '<path d="M3 20.500 16 7.500"/><path d="M20.500 3l-1.500 6-4.500-4.500z" fill="currentColor" fill-opacity=".25"/><path d="M2.500 20.500h9M14 14.500l3 3M17 12l3.500 3.500"/>',
    tech_twin:
      '<path d="M3 13 16 4.500M16 4.500h-4.500M16 4.500l-1.500 4.200M8 21l13-8.500M21 12.500h-4.500M21 12.500l-1.500 4.200"/>',
    tech_pin:
      '<path d="M12 2.500v12M12 14.500l-3-4M12 14.500l3-4M9.500 2.500 12 5l2.500-2.500"/><ellipse cx="12" cy="18" rx="8" ry="3" fill="currentColor" fill-opacity=".25"/>',
    tech_aim:
      '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor" fill-opacity=".25"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5"/>',
    tech_suppress:
      '<path d="M2 6.500h9M2 10h6M8 6.500 6 4.500M8 6.500 6 8.500"/><circle cx="16.500" cy="13.500" r="2.800" fill="currentColor" fill-opacity=".25"/><path d="M10.500 21c.5-3 2.800-4.500 6-4.500s5 1.500 5.500 4.500M13 7.500l3.500 3 3.500-3"/>',
    tech_crush:
      '<path d="M4 3.500 12 11"/><path d="M9.500 13.500l5-5 4.500 4.500-5 5z" fill="currentColor" fill-opacity=".25"/><path d="M12 21.500l2-2M17.500 21.500v-3M21.500 18.500l-2.500-1.500"/>',
    tech_stagger:
      '<circle cx="12" cy="13.500" r="4.500" fill="currentColor" fill-opacity=".25"/><path d="M4 8.500c1-3 4.300-5 8-5s7 2 8 5"/><path d="M4 4.500v4h4M20 4.500v4h-4"/><path d="M10.500 12.500l1 1M13.500 12.500l-1 1M10.500 15.500h3"/>',
    tech_breaker:
      '<path d="M12 3a9 9 0 0 1 8.500 7M12 21a9 9 0 0 1-8.500-7M3.500 10A9 9 0 0 1 8 4M20.500 14a9 9 0 0 1-4.500 6"/><path d="M13 5.500 8.500 13h3l-1 5.500L15.500 11h-3z" fill="currentColor" fill-opacity=".25"/>',
    tech_harry:
      '<path d="M20 3.500C11 4 6 9 5 17c7 0 13-4 15-13.500z" fill="currentColor" fill-opacity=".25"/><path d="M3 21 15 8.500M8.500 14.500h4M11 11.500h4.500"/>',
    tech_takedown:
      '<circle cx="17" cy="6" r="2.500"/><path d="M15.500 8.500 10 13l3.500 2.500L12 20"/><path d="M3 20.500h18" /><circle cx="4.700" cy="16" r="2" fill="currentColor" fill-opacity=".25"/><path d="M6.500 17.500h5"/>',
    tech_charge:
      '<path d="M13 4l8 8-8 8v-5H9V9h4z" fill="currentColor" fill-opacity=".25"/><path d="M2 8h4M2 12h4M2 16h4"/>',
    tech_retreat:
      '<path d="M11 4l-8 8 8 8v-5h4V9h-4z" fill="currentColor" fill-opacity=".25"/><path d="M18 5v14M21 5v14"/>',
    tech_other:
      '<path d="M6 4v5c0 3 6 3 6 7v5M18 4v5c0 3-6 3-6 7"/><circle cx="6" cy="4" r="1.500" fill="currentColor" fill-opacity=".25"/><circle cx="18" cy="4" r="1.500" fill="currentColor" fill-opacity=".25"/>',
    tech_gift:
      '<path d="M8.500 8.500a3.500 3.500 0 1 1 5 3.200c-1.200.6-1.700 1.400-1.700 2.800"/><circle cx="11.800" cy="18" r="1" fill="currentColor"/>',
    tech_tough:
      '<path d="M12 20.500S3.500 15.200 3.500 9.200A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8.500 2.200c0 6-8.500 11.300-8.500 11.300z" fill="currentColor" fill-opacity=".25"/><path d="M12 9.500v6M9 12.500h6"/>',
    tech_strong:
      '<path d="M4 20c0-6 1-11 4-15l4 1-1 4c5-1.500 9 1 9 5.500 0 3-3 5-7 5z" fill="currentColor" fill-opacity=".25"/><path d="M11 10c-.5 1.800-1.200 3-2.500 4"/>',
    tech_keen:
      '<path d="M2 12c3-4.700 6.300-7 10-7s7 2.300 10 7c-3 4.700-6.300 7-10 7s-7-2.300-10-7z" fill="currentColor" fill-opacity=".25"/><circle cx="12" cy="12" r="3.200"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    tech_soul:
      '<path d="M12 2.500c4.500 5 6 8 6 11.500a6 6 0 0 1-12 0c0-3.500 1.500-6.500 6-11.500z" fill="currentColor" fill-opacity=".25"/><path d="M12 11l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z" fill="currentColor"/>',
    tech_headstrong:
      '<path d="M8 8c-4-4-7 1-4.500 4.500C5 14.500 7 13 6.500 11M16 8c4-4 7 1 4.500 4.500C19 14.500 17 13 17.500 11"/><path d="M8 8c2-1.500 6-1.500 8 0l-1 9-3 4-3-4z" fill="currentColor" fill-opacity=".25"/>',
    tech_resolute:
      '<path d="M3 20 6 8l5-4 7 2 3 14z" fill="currentColor" fill-opacity=".25"/><path d="M6 8l5 3 7-5M11 11l-1 9M11 11l5 4"/>',
    tech_endurance:
      '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.200 2.200 0 1 1-2.200 2.200"/>',
    tech_stamina:
      '<path d="M6 3h12M6 21h12M7 3c0 5 3 6 5 9-2 3-5 4-5 9M17 3c0 5-3 6-5 9 2 3 5 4 5 9"/><path d="M9 20c.500-2.500 1.500-3.500 3-4.500 1.500 1 2.500 2 3 4.500z" fill="currentColor" fill-opacity=".25"/>',
    tech_grit:
      '<path d="M4 8c2.500-2 13.500-2 16 0v8c-2.500 2-13.500 2-16 0z" fill="currentColor" fill-opacity=".25"/><path d="M4 12h16M8 7v10M12 6.500v11M16 7v10"/>',
    tech_bloodup:
      '<path d="M12 3c4 5 6 8 6 11.500a6 6 0 0 1-12 0C6 11 8 8 12 3z" fill="currentColor" fill-opacity=".25"/><path d="M12 18v-6M9.500 14.300 12 11.700l2.500 2.600"/>',
    tech_riposte:
      '<path d="M4 4l13 13M4 4v3.500L14.500 18M4 4h3.500L18 14.500"/><path d="M20 4 13.500 10.500M10.500 13.500 7 17M5 14.500l4.500 4.500M14 20l6-6"/>',
    tech_grip:
      '<path d="M7 11V5.500a1.500 1.500 0 0 1 3 0V4a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 3 0V8a1.500 1.500 0 0 1 3 0v6c0 4-2.500 7-6.500 7S6 18.500 4 14.500c-.8-1.700 1.500-3 3-.5z" fill="currentColor" fill-opacity=".25"/><path d="M10 5.500V11M13 5.500V11M16 8v3"/>',
    tech_steady:
      '<circle cx="12" cy="4.500" r="2"/><path d="M12 6.500V21M7.500 10h9"/><path d="M3.500 13.500c.5 4.500 4 7.500 8.500 7.500s8-3 8.500-7.500M3.500 13.500 2 16.500M3.500 13.500l3 2M20.500 13.500l1.500 3M20.500 13.500l-3 2"/>',
    tech_stomach:
      '<path d="M5 8h11v11.500a1.500 1.500 0 0 1-1.500 1.500h-8A1.500 1.500 0 0 1 5 19.500z" fill="currentColor" fill-opacity=".25"/><path d="M16 11h2.500a1.500 1.500 0 0 1 1.500 1.500v3a1.500 1.500 0 0 1-1.500 1.500H16M5 8c-1.500-3 2-4.500 3.500-3 1.500-2.500 5-1.500 5 .5 2-.5 3.500 1 2.500 2.500M8.500 12v5M12 12v5"/>',
    tech_kept:
      '<path d="M7 3.500 3.500 6l1.500 4.500 2-.7V20h7M14.500 3.500 18 6l-1 3.500M7 3.500c1 2 6.500 2 7.500 0" /><path d="M20 12l-6 6M14 18l-1.500 3.500L16 20M18.500 10.500l3 3" /><path d="M7 9.800V20h7l-1.500-4 4-5z" fill="currentColor" fill-opacity=".25" stroke="none"/>',
    tech_swing:
      '<path d="M4 17A9 9 0 1 1 20 15"/><path d="M20 15l1.800-4M20 15l-4-1.500"/><path d="M12 13v8M8.500 9.500h7v4h-7z" fill="currentColor" fill-opacity=".25"/>',
    tech_first:
      '<path d="M13.500 2.500 5 13.500h6l-1 8 8.500-11h-6z" fill="currentColor" fill-opacity=".25"/><path d="M20 4v5M18.500 5 20 4"/>',
    gift_shadow:
      '<path d="M12 3c-5 0-7 4-7 8.500C5 16 3.500 18 2.500 20.500h19C20.500 18 19 16 19 11.500 19 7 17 3 12 3z" fill="currentColor" fill-opacity=".25"/><path d="M8.500 13c0-3 1.500-5 3.500-5s3.500 2 3.500 5-1.500 4-3.500 4-3.500-1-3.500-4z"/>',
    gift_courage:
      '<path d="M9 18V5.500l10-2V16"/><ellipse cx="6.500" cy="18" rx="2.700" ry="2.200" fill="currentColor" fill-opacity=".3"/><ellipse cx="16.500" cy="16" rx="2.700" ry="2.200" fill="currentColor" fill-opacity=".3"/><path d="M9 9l10-2"/>',
    gift_ease:
      '<path d="M12 20.500C6 16 3 12.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-3 7-9 11.500z" fill="currentColor" fill-opacity=".25"/><path d="M11 15V9.500l4-1V14"/>',
    gift_lullaby:
      '<path d="M15.500 15.500A7.500 7.500 0 1 1 9 4a6 6 0 0 0 6.500 11.500z" fill="currentColor" fill-opacity=".25"/><path d="M15 4h5l-5 6h5"/>',
    gift_hands:
      '<path d="M3 13c3 0 4 1.500 6 1.500h4M3 20h8c4 0 7-3 9.500-7-2-1-4 .5-5.500 2"/><path d="M12 3v6M9 6h6" /><circle cx="12" cy="6" r="4.300" fill="currentColor" fill-opacity=".2" stroke="none"/>',
    gift_dazzle:
      '<circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity=".3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
    craft_hunting:
      '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.500" fill="currentColor" fill-opacity=".3"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5"/>',
    craft_oath:
      '<path d="M12 3 20 6v5.500c0 4.500-3.200 7.500-8 9.500-4.800-2-8-5-8-9.500V6z" fill="currentColor" fill-opacity=".2"/><path d="M12 7v9M8.500 10.500h7"/>',
    craft_ambush:
      '<path d="M20.500 3.500 10 14l-2-2z" fill="currentColor" fill-opacity=".25"/><path d="M6 10l6 6M8 15l-3.500 3.500M3 13v-3M3 7V5M8 7V4"/>',
    perk_line:
      '<path d="M3 6.500 7 5l4 1.500V12c0 3-1.700 4.700-4 6-2.300-1.300-4-3-4-6z" fill="currentColor" fill-opacity=".25"/><path d="M13 6.500 17 5l4 1.500V12c0 3-1.700 4.700-4 6-2.300-1.300-4-3-4-6z" fill="currentColor" fill-opacity=".25"/><path d="M2 21h20"/>',
    perk_bodyguard:
      '<circle cx="8" cy="6" r="2.700" fill="currentColor" fill-opacity=".25"/><path d="M3 20.500c0-6 1.500-10 5-10s5 4 5 10"/><path d="M18 21.500V4"/><path d="M18 6h1c1 0 2-.7 2.700-1.700.8 2 .8 4.300 0 6.300C21 9.700 20 9 19 9h-1z" fill="currentColor" fill-opacity=".25"/>',
    perk_overwatch:
      '<path d="M2 9c3-4 6.300-6 10-6s7 2 10 6c-3 4-6.300 6-10 6S5 13 2 9z"/><circle cx="12" cy="9" r="2.700" fill="currentColor" fill-opacity=".25"/><path d="M4 20h15M19 20l-3-2M19 20l-3 2"/>',
    perk_badger:
      '<path d="M4 7c0-3 3-3.500 4.500-1.500h7C17 3.500 20 4 20 7c0 6-4 13-8 13S4 13 4 7z" fill="currentColor" fill-opacity=".25"/><path d="M9.500 6 10.500 15M14.500 6 13.500 15M8 10.500v.2M16 10.500v.2"/><circle cx="12" cy="17.500" r="1" fill="currentColor"/>'
  };
  const SVGNS = 'http://www.w3.org/2000/svg';
  let defsEl = null;
  const grads = {};
  function symbols() {
    return Object.entries(ICONS)
      .map(
        ([id, body]) =>
          `<symbol id="wi-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</symbol>`
      )
      .join('');
  }
  function install() {
    if (defsEl || typeof document === 'undefined') return;
    const host = document.createElementNS(SVGNS, 'svg');
    host.setAttribute('width', '0');
    host.setAttribute('height', '0');
    host.setAttribute('aria-hidden', 'true');
    host.style.position = 'absolute';
    host.style.overflow = 'hidden';
    host.innerHTML =
      '<defs>' +
      symbols() +
      // the frame's gold and the stone behind the sectors
      '<linearGradient id="wa-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#e0b04c"/><stop offset=".65" stop-color="#8a5f1c"/><stop offset="1" stop-color="#f0cc6a"/></linearGradient>' +
      '<radialGradient id="wa-stone" cx="0" cy="0" r="1"><stop offset="0" stop-color="#1d1236"/><stop offset=".7" stop-color="#110a22"/><stop offset="1" stop-color="#07040f"/></radialGradient>' +
      '<radialGradient id="wa-hub" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#3a2766"/><stop offset="1" stop-color="#120a24"/></radialGradient>' +
      '<filter id="wa-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="wa-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0.8" stdDeviation="0.9" flood-color="#000" flood-opacity=".85"/></filter>' +
      '</defs>';
    document.body.appendChild(host);
    defsEl = host.querySelector('defs');
  }
  // a sector's fill: dark at the hub, the colour at the rim (gradient across the whole wheel, radius r)
  function grad(col, r) {
    install();
    const id = 'wa-g' + col.replace(/[^0-9a-z]/gi, '') + '-' + Math.round(r);
    if (!grads[id] && defsEl) {
      const g = document.createElementNS(SVGNS, 'radialGradient');
      g.setAttribute('id', id);
      g.setAttribute('gradientUnits', 'userSpaceOnUse');
      g.setAttribute('cx', '0');
      g.setAttribute('cy', '0');
      g.setAttribute('r', String(r));
      g.innerHTML =
        `<stop offset=".2" stop-color="${col}" stop-opacity=".4"/>` +
        `<stop offset=".6" stop-color="${col}" stop-opacity=".78"/>` +
        `<stop offset="1" stop-color="${col}"/>`;
      defsEl.appendChild(g);
      grads[id] = true;
    }
    return 'url(#' + id + ')';
  }
  // Ability icons (tools/cut_ability_icons.py): sprites/icons/abilities/<spell id>.png for each id listed in
  // its index.json; a spell without one keeps its element's line icon and a gold star
  const ABILITY_DIR = 'sprites/icons/abilities/';
  let abilities = new Set();
  function loadAbilities() {
    if (typeof fetch === 'undefined') return Promise.resolve();
    return fetch(ABILITY_DIR + 'index.json', { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : []))
      .then(list => (abilities = new Set(Array.isArray(list) ? list : [])))
      .catch(() => {});
  }
  function abilityImg(id) {
    return id && abilities.has(id) ? ABILITY_DIR + id + '.png' : null;
  }
  // an icon centred on (x, y), `size` across; opts: {col, cls, star (a gold star badge), dim, img (a picture
  // instead of a line icon: an ability's own art)}
  function icon(id, x, y, size, opts) {
    install();
    const o = opts || {},
      h = size / 2,
      col = o.col || '#fff4d6';
    if (o.img)
      return (
        `<image href="${o.img}" class="wa-img" x="${(x - h * 1.15).toFixed(1)}" y="${(y - h * 1.15).toFixed(1)}" ` +
        `width="${(size * 1.15).toFixed(1)}" height="${(size * 1.15).toFixed(1)}"${o.dim ? ' opacity=".35"' : ''} filter="url(#wa-shadow)" pointer-events="none"/>`
      );
    let s =
      `<use href="#wi-${ICONS[id] ? id : 'arcane'}" class="${o.cls || 'wa-ico'}" x="${(x - h).toFixed(1)}" y="${(y - h).toFixed(1)}" ` +
      `width="${size}" height="${size}" style="color:${col}${o.dim ? ';opacity:.35' : ''}" filter="url(#wa-shadow)" pointer-events="none"/>`;
    if (o.star) {
      const b = size * 0.46;
      s += `<use href="#wi-star" class="wa-star" x="${(x + h * 0.55 - b / 2).toFixed(1)}" y="${(y - h * 0.95 - b / 2).toFixed(1)}" width="${b.toFixed(1)}" height="${b.toFixed(1)}" style="color:#f0cc6a" filter="url(#wa-shadow)" pointer-events="none"/>`;
    }
    return s;
  }
  // the wheel's frame, drawn under the sectors: stone disc, then (over them, `rim`) the gold band with
  // the Arcana glyphs engraved round it and a stud at each sector edge
  function back(r) {
    install();
    return `<circle r="${r + 4}" fill="url(#wa-stone)"/>`;
  }
  function rim(r, n, opts) {
    install();
    const o = opts || {},
      band = o.band || 16,
      r0 = r + 2,
      r1 = r0 + band,
      rm = (r0 + r1) / 2;
    let s =
      `<g pointer-events="none"><circle r="${r1 + 1.5}" fill="none" stroke="#07040f" stroke-width="3"/>` +
      `<circle r="${rm}" fill="none" stroke="url(#wa-gold)" stroke-width="${band}" opacity=".95"/>` +
      `<circle r="${rm}" fill="none" stroke="#1a0f2e" stroke-width="${band - 4}"/>` +
      `<circle r="${r0}" fill="none" stroke="#f0cc6a" stroke-width=".8"/><circle r="${r1}" fill="none" stroke="#f0cc6a" stroke-width=".8"/>`;
    // the glyphs, engraved between the studs (three a sector, round the alphabet)
    const fs = band * 0.72,
      per = 3;
    for (let k = 0; k < n * per; k++) {
      const sec = Math.floor(k / per),
        a = -Math.PI / 2 - Math.PI / n + (sec + (1 + (k % per)) / (per + 1)) * ((Math.PI * 2) / n),
        x = rm * Math.cos(a),
        y = rm * Math.sin(a);
      s += `<text class="wa-glyphs" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" fill="#f6dc8e" text-anchor="middle" dominant-baseline="central" transform="rotate(${((a * 180) / Math.PI + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${GLYPHS[k % GLYPHS.length]}</text>`;
    }
    const step = (Math.PI * 2) / n;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 - step / 2 + i * step,
        x = rm * Math.cos(a),
        y = rm * Math.sin(a),
        d = band * 0.42;
      s += `<path d="M${x.toFixed(1)} ${(y - d).toFixed(1)} L${(x + d).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y + d).toFixed(1)} L${(x - d).toFixed(1)} ${y.toFixed(1)}Z" transform="rotate(${((a * 180) / Math.PI + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="url(#wa-gold)" stroke="#3a2608" stroke-width=".6"/>`;
    }
    return s + '</g>';
  }
  // gold lines between the sectors and round the rings
  function lines(rings, n) {
    const r0 = rings[0][0],
      r1 = rings[rings.length - 1][1],
      step = (Math.PI * 2) / n;
    let s = '<g pointer-events="none">';
    rings.forEach(
      ([a]) => (s += `<circle r="${a}" fill="none" stroke="#c9a84c" stroke-opacity=".45" stroke-width=".8"/>`)
    );
    s += `<circle r="${r1}" fill="none" stroke="#c9a84c" stroke-opacity=".6" stroke-width="1"/>`;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 - step / 2 + i * step;
      s += `<line x1="${(r0 * Math.cos(a)).toFixed(1)}" y1="${(r0 * Math.sin(a)).toFixed(1)}" x2="${(r1 * Math.cos(a)).toFixed(1)}" y2="${(r1 * Math.sin(a)).toFixed(1)}" stroke="#c9a84c" stroke-opacity=".7" stroke-width="1.1"/>`;
    }
    return s + '</g>';
  }
  // the hub: a gold-rimmed boss
  function hub(r) {
    return (
      `<circle r="${r + 3}" fill="none" stroke="url(#wa-gold)" stroke-width="4"/>` +
      `<circle r="${r}" fill="url(#wa-hub)" stroke="#07040f" stroke-width="1.2" class="wa-hubdisc"/>` +
      `<circle r="${r - 4}" fill="none" stroke="#c9a84c" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="1.5 2"/>`
    );
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
    else install();
  }
  if (typeof document !== 'undefined') loadAbilities();
  return { ICONS, icon, grad, back, rim, lines, hub, install, loadAbilities, abilityImg };
})();
