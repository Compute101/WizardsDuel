// Choosing who a spell is aimed at.

// After the ritual: with more than one foe, the picker taps who the spell is aimed at
function chooseTarget(who, action) {
  if (fieldHooks && fieldHooks.chooseTarget(who, action)) return; // a field battle: aimed on the map
  const foes = targetableFoes(who).length ? targetableFoes(who) : foesOf(who);
  const done = t => {
    action.target = t;
    commitPick(who, action);
  };
  if (action.self) done(who);
  else if (action.ok && isTide(who, action))
    // either way: a friend (yourself included) to wash clean and ward, or a foe to knock back
    showTargetPicker(
      who,
      [who].concat(alliesOf(who), foes),
      t => {
        if (t === who || seatTeam(t) === seatTeam(who)) {
          action.ally = t;
          done(foes[0]);
        } else done(t);
      },
      'Who does the tide wash over?'
    );
  else if (action.ok && canShareProtection(who, action) && alliesOf(who).length)
    showTargetPicker(
      who,
      [who].concat(alliesOf(who)),
      t => {
        action.ally = t;
        done(foes[0]);
      },
      'Protect who?'
    );
  else if (!action.ok || !needsTarget(who, action)) done(foes[0]);
  else if (
    canTargetMinion(who, action) &&
    !hitsAllFoes(who, action) &&
    foes.some(f => bodiesOf(gs[f]).length)
  )
    showTargetPicker(
      who,
      foes,
      (t, uid) => {
        if (uid != null) action.minion = uid;
        done(t);
      },
      'Choose a target',
      true
    );
  else if (foes.length <= 1) done(foes[0]);
  else if (hitsAllFoes(who, action))
    done(weakestFoe(who)); // no need to choose: it hits them all
  else showTargetPicker(who, foes, done);
}

function showTargetPicker(who, foes, cb, title = 'Choose a target', withMinions = false) {
  let ov = document.getElementById('target-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'target-overlay';
    ov.innerHTML =
      '<div class="tg-box"><div class="tg-title">Choose a target</div><div class="tg-list"></div></div>';
    document.body.appendChild(ov);
  }
  ov.querySelector('.tg-title').textContent = title;
  ov.querySelector('.tg-list').innerHTML = foes
    .map(w => {
      const st = gs[w],
        cfg = seatCfg(w),
        el = st.shieldType && elemById(st.shieldType);
      const ward = hasWard(st) ? `<span class="tg-ward">🛡 ${el.icon} ${wardLabel(st)}</span>` : '';
      const ban = (cfg.forbidden || []).map(id => elemById(id).icon).join('');
      return (
        `<button class="tg-foe" data-who="${w}" style="--tg-col:${cfg.col}">` +
        `<img src="${seatFace(w)}" alt=""><span class="tg-name">${cfg.name}${w === who ? ' (you)' : ''}</span>` +
        `<span class="tg-hp">❤ ${st.hp} / ${st.maxHp}</span>${ward}` +
        (ban ? `<span class="tg-ban">⛔ ${ban}</span>` : '') +
        `</button>` +
        (withMinions
          ? bodiesOf(st)
              .map(
                m =>
                  `<button class="tg-foe tg-minion" data-who="${w}" data-uid="${m.uid}" style="--tg-col:${cfg.col}">` +
                  `<span class="tg-mico">${m.icon || '💀'}</span><span class="tg-name">${minionName(m)}</span>` +
                  `<span class="tg-hp">❤ ${m.hp}${m.dmg ? ' · bites ' + m.dmg : ''} · ${stanceOf(w).mode === 'guard' ? '🛡 guarding' : '⚔️ attacking'}</span></button>`
              )
              .join('')
          : '')
      );
    })
    .join('');
  ov.querySelectorAll('.tg-foe').forEach(
    b =>
      (b.onclick = () => {
        ov.classList.remove('show');
        cb(b.dataset.who, b.dataset.uid != null ? +b.dataset.uid : undefined);
      })
  );
  ov.classList.add('show');
}

// Enthral: secretly call the category the foe will pick next round
function showCallPicker(cb) {
  let ov = document.getElementById('target-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'target-overlay';
    ov.innerHTML = '<div class="tg-box"><div class="tg-title"></div><div class="tg-list"></div></div>';
    document.body.appendChild(ov);
  }
  const hint = {
    damage: 'Their strike is lost',
    protect: 'Their ward never rises',
    dispel: 'Their dispel or curse is lost'
  };
  ov.querySelector('.tg-title').textContent = 'Call their next move';
  ov.querySelector('.tg-list').innerHTML = ENTHRAL_CALLS.map(
    c =>
      `<button class="tg-foe tg-call" data-cat="${c}"><span class="tg-ico">${ELEM_CATS[c].icon}</span>` +
      `<span class="tg-name">${ELEM_CATS[c].name}</span><span class="tg-ward">${hint[c]}</span></button>`
  ).join('');
  ov.querySelectorAll('.tg-call').forEach(
    b =>
      (b.onclick = () => {
        ov.classList.remove('show');
        cb(b.dataset.cat);
      })
  );
  ov.classList.add('show');
}
