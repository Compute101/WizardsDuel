// Townsfolk: their names and faces, whether they are about, drawing them and talking to them.
'use strict';

// ── townsfolk (js/explore_folk.js): what they need to act on the world ──
const Folk = window.ExploreFolk || null;
const Year = window.ExploreYear || null; // the University Year's terms, lectures, exams, clubs and plot (js/explore_year.js)
const Lecture = window.ExploreLecture || null; // the lecture theatre's decor and the lectures played in it (js/explore_lecture.js)

// ── people in rooms ──
const NPC_SPRITE = { wenna: 'sprites/echoes/fire_weak.png', lamplighter: 'sprites/echoes/air_weak.png' }; // stand-ins until their own art
const NPC_FACE = { wenna: 'echo_fire_weak', lamplighter: 'echo_air_weak' }; // ditto
function npcFace(n) {
  if (n.comp) return waitingOf(n) ? allyFace(waitingOf(n)) : exploreFaceSrc(n.comp);
  if (n.hire) return 'portraits/small/' + n.hire.key + '.jpg';
  if (fatBulldog(n)) return FAT_BULLDOG.face;
  if (Folk && Folk.knows(n.role)) return Folk.face(n, folkApi);
  const k = n.role === 'wounded' ? (MAP.ev || {}).key : NPC_FACE[n.role];
  return k ? 'portraits/small/' + k + '.jpg' : null;
}
function npcTitle(n) {
  const ev = MAP.ev || {};
  if (n.comp) return (waitingOf(n) || {}).name || 'Someone';
  if (n.hire) return n.hire.name;
  if (Folk && Folk.knows(n.role)) return Folk.title(n, folkApi);
  if (n.dw && window.DelveCrew) return DelveCrew.title(n);
  return n.role === 'wounded'
    ? ev.name + ', wounded'
    : n.role === 'wenna'
      ? 'Wenna the Baker'
      : n.role === 'lamplighter'
        ? 'The Lamplighter'
        : 'Someone';
}
function talkTo(n) {
  if (isKid() && /^bdg_/.test(n.role) && !folkApi.quest('badgers').charge) {
    showDialog(npcTitle(n), dlg('talkTo.the-big-badger-snuffles-your'), [
      { label: dlg('talkTo.bye-badger') }
    ]);
    return;
  }
  if (isKid() && Kids()) {
    Kids().talk(n, npcTitle(n), folkApi); // cards to swap, and the game that's theirs
    return;
  }
  if (isKid()) {
    showDialog(npcTitle(n), KID_HELLO[Math.floor(Math.random() * KID_HELLO.length)], [
      { label: dlg('talkTo.bye') }
    ]);
    return;
  }
  if (n.hire) {
    Hire.talk(n, hireApi);
    return;
  }
  if (n.comp) {
    talkWaiting(n);
    return;
  }
  if (n.dw && window.DelveCrew) {
    if (Math.abs(n.x - wiz.x) > 4) n.face = wiz.x > n.x ? 1 : -1;
    if (window.DurinQuest && DurinQuest.crewTalk(n, folkApi)) return; // the matter of the mug
    DelveCrew.talk(n, crewApi);
    return;
  }
  if (Folk && Folk.knows(n.role)) {
    Folk.talk(n, folkApi);
    return;
  }
  const ev = MAP.ev || {},
    st = roomState();
  if (n.role === 'wounded') {
    if (ev.mode === 'join') {
      showDialog(
        ev.name + ', wounded',
        dlg('talkTo.wounded.is-propped-against-the-wall', {
          ev: ev.name,
          either: ev.key === 'archer' ? dlg('talkTo.wounded.draw-a-bow') : dlg('talkTo.wounded.swing-a-sword')
        }),
        [
          {
            label: dlg('talkTo.wounded.take-with-you', { ev: ev.name }),
            disabled: allies.length >= MAX_ALLIES,
            fn: () => {
              allies.push({ key: ev.key, level: 0, name: ev.name, hp: null });
              st.done = true;
              n.gone = true;
              toast(dlg('talkTo.wounded.limps-after-you-allies-fight', { ev: ev.name }));
            }
          },
          {
            label: dlg('talkTo.wounded.leave-them-some-bread'),
            fn: () => {
              st.done = true;
            }
          }
        ]
      );
    } else {
      const promised = rescues.some(r => r.room === MAP.id);
      showDialog(
        ev.name + ', wounded',
        promised
          ? dlg('talkTo.wounded.youll-tell-marda-at-the')
          : dlg('talkTo.wounded.cannot-stand-theres-a-safe', { ev: ev.name }),
        promised
          ? []
          : [
              {
                label: dlg('talkTo.wounded.ill-tell-her'),
                fn: () => {
                  rescues.push({ name: ev.name, room: MAP.id, where: roomSpec && roomSpec.outside.map });
                  toast(dlg('talkTo.wounded.find-marda-at-the-gleaners'));
                }
              },
              { label: dlg('talkTo.wounded.not-my-problem') }
            ]
      );
    }
    return;
  }
  if (n.role === 'wenna') {
    showDialog('Wenna the Baker', dlg('talkTo.wenna.a-round-woman-of-ember'), [
      {
        label: dlg('talkTo.wenna.trade-2-cinderglass-for-a'),
        disabled: (spill.fire || 0) < 2,
        fn: () => {
          spill.fire -= 2;
          heal(wizKeys[wizIdx], 20);
          toast(dlg('talkTo.wenna.the-bread-is-hot-enough'));
        }
      },
      {
        label: dlg('talkTo.wenna.ask-about-the-city'),
        fn: () => showDialog('Wenna the Baker', dlg('talkTo.wenna.the-collegium-bought-forty-loaves'), [])
      }
    ]);
    return;
  }
  if (n.role === 'lamplighter') {
    showDialog('The Lamplighter', dlg('talkTo.lamplighter.a-tall-gentle-figure-of'), [
      {
        label: dlg('talkTo.lamplighter.trade-2-nightglass-for-a'),
        disabled: (spill.dark || 0) < 2,
        fn: () => {
          spill.dark -= 2;
          addItem('potion');
          toast(dlg('talkTo.lamplighter.he-pours-a-little-of'));
        }
      },
      {
        label: dlg('talkTo.lamplighter.ask-about-hollowmeres-lanterns'),
        fn: () => {
          showDialog('The Lamplighter', dlg('talkTo.lamplighter.hollowmere-i-walk-out-there'), []);
          if (window.HollowmereHouses) HollowmereHouses.lampsAsked(folkApi); // somebody there would like to know
        }
      },
      ...(window.HollowmereHouses && !isKid() ? HollowmereHouses.extra('lamplighter', folkApi) : []),
      // a lecturer's question for him (js/explore_colleges.js: Dr Crowe's)
      ...(window.ExploreColleges && !isKid() ? ExploreColleges.extra('lamplighter', folkApi) : []),
      ...(window.ClemencyQuest && !isKid() ? ClemencyQuest.extra('lamplighter', folkApi) : [])
    ]);
    return;
  }
}
// someone standing about: not gone, and not the wizard you're playing (ExploreFolk.absent)
function present(n) {
  return !n.gone && !n.inFight && !(Folk && Folk.absent(n, folkApi)); // inFight: drawn by a field battle
}
// fat Bulldogs (by request): about half of Wrenford's Bulldogs, picked once per Bulldog, are the fat one
const FAT_BULLDOG = { sprite: 'sprites/halberdier_fat.png', face: 'portraits/small/halberdier_fat.jpg' };
function fatBulldog(n) {
  if (n._fat === undefined) n._fat = /^bulldog/.test(n.role) && Math.random() < 0.5;
  return n._fat;
}
// the spriteHeight of the roster character whose sprite this is (a gnome or a dwarf drawn as a townsperson)
let rosterHeights = null;
function rosterHeight(src) {
  if (!rosterHeights) {
    if (!chars) return 0;
    rosterHeights = {};
    for (const c of Object.values(chars || {}))
      if (c && c.sprite && c.spriteHeight && c.spriteHeight !== 1) rosterHeights[c.sprite] = c.spriteHeight;
  }
  return rosterHeights[src] || 0;
}
function drawNpc(n, t) {
  if (n.comp) {
    const al = waitingOf(n);
    if (al) drawAlly({ al, x: n.x, y: n.y, face: wiz.x > n.x ? 1 : -1, moving: false, walk: 0 }, t, 0);
    return;
  }
  let src = n.src || NPC_SPRITE[n.role];
  if (!src && Folk && Folk.knows(n.role)) src = fatBulldog(n) ? FAT_BULLDOG.sprite : Folk.sprite(n, folkApi);
  if (n.role === 'wounded') {
    const f = fighters[(MAP.ev || {}).key];
    src = f && f.sprite;
  }
  if (!src) return;
  const img = imgOf(src);
  if (!img.complete || !img.naturalWidth) return;
  // an old 192×320 mage spritesheet (stand-ins for townsfolk without art): its first frame, 48×64, facing left
  const sheet = img.naturalWidth === 192 && img.naturalHeight === 320,
    sw = sheet ? 48 : img.naturalWidth,
    sh = sheet ? 64 : img.naturalHeight;
  // dwarves stand short, Varg tall; a roster wizard standing about (Fizzwick, a gnome) keeps the height
  // their battle sprite has (spriteHeight), as in battle and in the party
  const fs =
    (Folk && Folk.FOLK && Folk.FOLK[n.role] && Folk.FOLK[n.role].scale) || n.scale || rosterHeight(src) || 1;
  const h = WIZ_H * (n.role === 'wounded' ? 0.8 : 1.05) * fs * (MAP.people || 1),
    w = (h * sw) / sh;
  if (!n.asleep && !n.lift) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(n.x, n.y - 2, w * 0.3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  // hover: adrift over their shadow; hop: little jumps, two and a rest (Tansy Whirligig)
  const up = n.asleep
    ? 0
    : n.hover
      ? n.hover + Math.sin(t / 700) * 4
      : n.hop && t % 2400 < 900
        ? Math.abs(Math.sin(((t % 2400) / 450) * Math.PI)) * n.hop
        : 0;
  const bob = n.moving ? Math.abs(Math.sin(n.walk)) * 2.5 : up;
  ctx.translate(n.x, n.y - bob - (n.lift || 0)); // lift: up on a roof (Ilva Evenlode)
  if (n.fade != null) ctx.globalAlpha = n.fade;
  if (n.face < 0) ctx.scale(-1, 1); // a walking dwarf faces the way they go
  if (n.moving) ctx.rotate(Math.sin(n.walk) * 0.025);
  if (n.asleep) {
    // lying down along the bed, head to one side (the bed's base is just behind them, so they draw over it)
    ctx.filter = 'brightness(0.8)';
    const bk = n.dw && n.dw.bedKind; // the Delve's own beds: a box bed lies aslant, a bunk has shelves
    if (bk === 'dvBed') {
      if (n.face < 0) ctx.scale(-1, 1); // the bed isn't mirrored, so neither is who's in it
      ctx.translate(15, -70);
      ctx.rotate(-Math.PI / 2 + 0.62);
    } else {
      ctx.translate(h / 2, bk === 'dvBunk' ? -70 : -64);
      ctx.rotate(-Math.PI / 2);
    }
    ctx.translate(0, w / 2);
  }
  if (n.role === 'wounded') {
    ctx.filter = 'saturate(0.5) brightness(0.85)';
    ctx.scale(-1, 0.8);
  } // slumped, facing in
  else if (NPC_SPRITE[n.role] || n.shimmer) ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t / 200); // named Echoes shimmer; people don't
  if (n.alpha != null) ctx.globalAlpha *= Math.max(0, Math.min(1, n.alpha)); // fading (Clemency's Echo)
  if (n.flip) ctx.scale(-1, 1); // facing left
  if (sheet) ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, sw, sh, -w / 2, -h, w, h);
  ctx.restore();
  if (n.asleep) {
    // z z z rising over a sleeper
    ctx.save();
    ctx.font = 'italic bold 13px serif';
    ctx.fillStyle = 'rgba(220,225,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const k = (t / 1400 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.85;
      ctx.fillText('z', n.x - (n.face < 0 ? -1 : 1) * (h / 2 - 4) + k * 14, n.y - 78 - k * 22);
    }
    ctx.restore();
  }
  // ?placeholders (or localStorage wd-show-ph = 1): tag people still drawn with stand-in art
  if (showPlaceholders() && Folk && Folk.placeholder && Folk.placeholder(n)) {
    ctx.save();
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    const lab = 'PH ' + n.role;
    const tw = ctx.measureText(lab).width + 8;
    ctx.fillStyle = 'rgba(255,40,160,0.88)';
    ctx.fillRect(n.x - tw / 2, n.y - h - 20, tw, 17);
    ctx.fillStyle = '#fff';
    ctx.fillText(lab, n.x, n.y - h - 7);
    ctx.restore();
  }
}

// read once (a URL search and a localStorage read for every person every frame was waste); reload to change it
let phShow = null;
const showPlaceholders = () =>
  phShow != null ? phShow : (phShow = !!(window.Placeholders && Placeholders.show()));
