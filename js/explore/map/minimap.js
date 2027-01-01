// The minimap in the corner.
'use strict';

// a sector palette's ground colours on the minimap
const MINI_PAL = {
  frost: { G: '#c4ccd6', d: '#b4bcc6', R: '#8e98a8', P: '#a8b0bc' },
  drowned: { G: '#24403c', R: '#4c6670', P: '#5a7078', O: '#1d4a70' },
  storm: { G: '#2c3040', R: '#555a74', P: '#62667e' },
  quarry: { G: '#6a6030', R: '#9a8664', P: '#a8946e' },
  gale: { G: '#8a9068', R: '#a8a49a', P: '#b8b4aa' },
  aether: { G: '#3a3050', R: '#6a5490', P: '#7a64a0' },
  gloom: { G: '#1c1824', R: '#3a3048', P: '#443a52' }
};
function buildMinimap() {
  const S = 4,
    c = document.createElement('canvas');
  c.width = COLS * S;
  c.height = ROWS * S;
  const m = c.getContext('2d');
  const col = {
    G: '#3f6a2a',
    d: '#5d6a33',
    D: '#7a5a3a',
    R: '#8a8a94',
    M: '#6f7d63',
    P: '#a69a8e',
    W: '#1d4a70',
    K: '#8a5a30',
    O: '#24557a',
    a: '#3d3a32',
    e: '#4e4034',
    c: '#6a6560',
    f: '#857b70',
    S: '#dfe6f0',
    g: '#9a9088',
    n: '#c8ccd0',
    m: '#7a6248',
    F: '#2f6a78',
    X: '#7a2ab0',
    L: '#4a4a26',
    J: '#5f8a32',
    Y: '#8a8478',
    h: '#8e8478',
    v: '#14121a',
    U: '#6e4630',
    Z: '#4d5a34',
    r: '#5a5262',
    s: '#6a4a30',
    t: '#24667a',
    x: '#c8501e'
  };
  Object.assign(col, MINI_PAL[MAP.palette] || {});
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      m.fillStyle = col[groundKind[y][x]] || col.G;
      m.fillRect(x * S, y * S, S, S);
    }
  const k = S / T;
  for (const b of MAP.blocks || []) {
    m.fillStyle = 'rgba(10,8,20,0.55)';
    m.fillRect(b.x * k, b.y * k, b.w * k, b.h * k);
  }
  for (const o of objs) {
    const s = sizeOf(o.kind, o.scale);
    if (o.decal) {
      m.fillStyle = o.kind.endsWith('Broken') ? '#5a4a3a' : '#b7a58a';
      for (const b of o.fb) m.fillRect(b.x * k, b.y * k, b.w * k, Math.max(2, b.h * k));
    } else if (/^(house|back|side|tavern|chapel|tower|wr(House|Back|Side))/.test(o.kind)) {
      m.fillStyle =
        { slate: '#7d8ea6', moss: '#5f8a4a', dusk: '#7a55a0', char: '#5e5650', burnt: '#4a4038' }[
          o.kind.split('_')[1]
        ] ||
        (/Slate|^wr/.test(o.kind)
          ? '#7d8ea6'
          : /Purple|tower/.test(o.kind)
            ? '#7a55a0'
            : o.kind === 'chapel'
              ? '#9a948a'
              : '#b4582e');
      m.fillRect((o.x - s.w / 2) * k, (o.y - s.h * 0.6) * k, s.w * k, s.h * 0.6 * k);
    } else if (o.kind === 'tree' || o.kind === 'bush') {
      m.fillStyle = '#1f3d16';
      m.fillRect(o.x * k - 1, o.y * k - 2, 2, 2);
    } else if (o.kind === 'deadtree') {
      m.fillStyle = '#4a3424';
      m.fillRect(o.x * k - 1, o.y * k - 2, 2, 2);
    } else if (o.kind.match(/^(rubble|ruinWall|wallLow|lowwall|arch)/)) {
      m.fillStyle = '#c9c3b6';
      m.fillRect((o.x - s.w / 2) * k, o.y * k - 2, s.w * k, 2);
    } else if (o.lore) {
      m.fillStyle = '#ffd866';
      m.fillRect(o.x * k - 1, o.y * k - 2, 3, 3);
    }
  }
  for (const x of MAP.exits || []) {
    m.fillStyle = '#ffd866';
    m.fillRect(x.x * k, x.y * k, Math.max(3, x.w * k), Math.max(3, x.h * k));
  }
  mini = c;
}
function sizeMini() {
  if (!COLS) return;
  const mw = Math.round(Math.min(176, vw * 0.3));
  el.mini.width = COLS * 4;
  el.mini.height = ROWS * 4;
  el.mini.style.width = mw + 'px';
  el.mini.style.height = Math.round((mw * ROWS) / COLS) + 'px';
  placeMini();
}
// On a phone the minimap sits under the top bar (style.css); the bar wraps to two or three rows depending
// on what it shows (gold, the tiredness chip), so its spot is measured from the bar, not fixed: at a fixed
// 104 px it covered the clock button when the bar wrapped to a third row.
function placeMini() {
  const bar = document.querySelector('#explore-screen .ex-top');
  if (!bar || !el.mini) return;
  const narrow = window.matchMedia('(max-width: 560px)').matches;
  const below = Math.round(bar.getBoundingClientRect().bottom + 8);
  el.mini.style.top = narrow ? below + 'px' : '';
  if (el.toast) el.toast.style.top = narrow ? below + 6 + 'px' : '';
}
function drawMini() {
  const m = el.mini.getContext('2d');
  m.drawImage(mini, 0, 0);
  const k = 4 / T;
  m.strokeStyle = 'rgba(255,255,255,0.7)';
  m.lineWidth = 1;
  m.strokeRect(cam.x * k + 0.5, cam.y * k + 0.5, (vw / zoom) * k, (vh / zoom) * k);
  for (const a of actors) {
    m.fillStyle = a.e.el ? SPILL[a.e.el][1] : '#ff5050';
    m.fillRect(a.x * k - 1.5, a.y * k - 1.5, 3, 3);
  }
  for (const c of crews) {
    m.fillStyle = c.b.col;
    m.strokeStyle = '#000';
    m.fillRect(c.x * k - 2.5, c.y * k - 2.5, 5, 5);
    m.strokeRect(c.x * k - 2.5, c.y * k - 2.5, 5, 5);
  }
  if (way && way.map === MAP.id) {
    m.strokeStyle = '#ffd666';
    m.lineWidth = 2;
    m.beginPath();
    m.arc(way.x * k, way.y * k, 3.5 + Math.sin(performance.now() / 200), 0, Math.PI * 2);
    m.stroke();
  }
  m.fillStyle = '#fff';
  m.beginPath();
  m.arc(wiz.x * k, wiz.y * k, 2.5, 0, Math.PI * 2);
  m.fill();
}
