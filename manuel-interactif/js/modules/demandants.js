// Les trois modules « demandants » : on ne les désarme pas, ils reviennent.
(function () {
  const KT = window.KT;
  const { COLORS } = KT.data;

  const needyHead = (value = '40') => `
    <rect x="30" y="20" width="84" height="34" fill="url(#p-hazard)" stroke="#17191c"/>
    <rect x="186" y="20" width="84" height="34" fill="url(#p-hazard)" stroke="#17191c"/>
    <rect x="122" y="18" width="56" height="38" rx="4" fill="#14100e"/>
    <text x="150" y="46" text-anchor="middle" class="led-digits" font-size="28" data-needy>${value}</text>`;

  /* ------------------------------------------------------ Évacuation du gaz */
  const QUESTIONS = {
    gaz: { text: 'ÉVACUER LE GAZ ?', key: 'O', say: 'Oui' },
    boom: { text: 'EXPLOSER ?', key: 'N', say: 'Non' },
  };

  KT.register({
    id: 'gaz',
    title: 'Évacuation du gaz',
    kind: 'needy',
    hint: 'Un petit écran d’ordinateur avec les touches O et N',
    ask: ['Lis-moi la question en entier'],
    thumb: () => KT.thumb(
      '<rect x="14" y="28" width="72" height="42" rx="3" fill="#07140a"/><text x="50" y="53" text-anchor="middle" font-family="monospace" font-size="11" fill="#5dff8a">GAZ ?</text>'
      + '<rect x="24" y="76" width="22" height="16" rx="2" fill="#ece5cf"/><rect x="54" y="76" width="22" height="16" rx="2" fill="#ece5cf"/><text x="35" y="88" text-anchor="middle" font-size="11" fill="#17191c">O</text><text x="65" y="88" text-anchor="middle" font-size="11" fill="#17191c">N</text>',
      { needy: true },
    ),
    initial: () => ({ q: null }),
    stage(s) {
      const q = s.q ? QUESTIONS[s.q] : null;
      const key = (x, letter) => `<g class="word-key ${q?.key === letter ? 'is-read' : ''}"><rect x="${x}" y="236" width="64" height="44" rx="6" fill="#ece5cf" stroke="#5d5a4c" stroke-width="2"/><text x="${x + 32}" y="266" text-anchor="middle" class="word-label" font-size="22">${letter}</text></g>`;
      return KT.face(`${needyHead()}
        <rect x="30" y="68" width="240" height="154" rx="10" fill="#07140a" stroke="#4e5149" stroke-width="3"/>
        <text x="150" y="140" text-anchor="middle" class="crt">${q ? q.text : '_'}</text>
        <text x="150" y="180" text-anchor="middle" class="crt crt-dim">O / N</text>
        ${key(72, 'O')}${key(164, 'N')}`, { needy: true, label: 'Écran d’évacuation du gaz' });
    },
    controls: (s) => `<h2>Que demande l’ordinateur ?</h2><div class="row">
      ${KT.btn('ask', 'gaz', 'Évacuer le gaz ?', { cls: 'big', pressed: s.q === 'gaz' })}
      ${KT.btn('ask', 'boom', 'Exploser / détoner ?', { cls: 'big', pressed: s.q === 'boom' })}</div>
      <p class="hint">La notice dit simplement de répondre aux questions. Les deux questions ci-dessus sont une astuce de joueurs, ajoutée à cette version.</p>`,
    verdict(s) {
      if (!s.q) return { tone: 'idle', kicker: 'Module demandant', title: 'Réponds à la question' };
      const q = QUESTIONS[s.q];
      return { tone: 'go', kicker: q.text, title: `Appuie sur <span class="digit">${q.key}</span> (${q.say})` };
    },
    on: { ask(s, q) { s.q = q; } },
    rules: () => `<p>Répondez à la question de l’ordinateur avec <strong>O</strong> (oui) ou <strong>N</strong> (non) avant la fin de son compte à rebours. Lisez bien : répondre trop vite est le vrai piège.</p>`,
    demo: [
      { say: 'Le module sonne et son compte à rebours démarre.', state: { q: null } },
      { say: '« Évacuer le gaz ? » Oui, on évacue.', state: { q: 'gaz' } },
      { say: 'Parfois la question change : « Exploser ? » Évidemment non.', state: { q: 'boom' } },
    ],
  });

  /* ----------------------------------------------------------- Condensateur */
  KT.register({
    id: 'condensateur',
    title: 'Condensateur',
    kind: 'needy',
    hint: 'Une jauge qui monte et un levier',
    ask: ['La jauge est-elle haute ?'],
    thumb: () => KT.thumb(
      '<rect x="18" y="26" width="14" height="64" fill="#17191c"/><rect x="20" y="58" width="10" height="30" fill="#f7c600"/>'
      + '<rect x="66" y="28" width="14" height="62" rx="3" fill="#33362f"/><rect x="60" y="36" width="26" height="10" rx="3" fill="#e5383b"/>',
      { needy: true },
    ),
    initial: () => ({}),
    stage: () => KT.face(`${needyHead()}
      <rect x="52" y="74" width="48" height="206" rx="6" fill="#17191c"/>
      <rect class="charge" data-charge x="58" y="274" width="36" height="0" fill="#f7c600"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M104 ${90 + i * 30}h14" stroke="#17191c" stroke-width="3"/>`).join('')}
      <rect x="204" y="82" width="36" height="190" rx="9" fill="#33362f"/>
      <g class="lever" data-lever data-hold role="button" tabindex="0" aria-label="Levier : maintenir pour décharger">
        <rect x="186" y="90" width="72" height="34" rx="10" fill="#e5383b" stroke="#7c1d1f" stroke-width="3"/>
        <path d="M200 102h44 M200 112h44" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>
      </g>
      <text x="152" y="188" text-anchor="middle" class="face-num" data-percent>0 %</text>`, { needy: true, label: 'Condensateur et levier de décharge' }),
    controls: () => `<h2>Essaie : maintiens le levier</h2>
      <div class="row"><button type="button" class="btn big primary" data-hold data-key="hold">Maintenir le levier en bas</button></div>
      <p class="hint">Simulation : à la souris, au doigt, ou avec la barre d’espace.</p>`,
    verdict: () => ({ tone: 'go', kicker: 'Module demandant', title: 'Maintiens le levier en bas', body: '<p>Quelques secondes suffisent. Pensez-y avant que la jauge soit pleine.</p>' }),
    on: {},
    // Petite simulation : la charge monte seule, le levier la fait redescendre.
    mounted(root, s, ctx) {
      const bar = root.querySelector('[data-charge]');
      const lever = root.querySelector('[data-lever]');
      const percent = root.querySelector('[data-percent]');
      const needy = root.querySelector('[data-needy]');
      let level = 35;
      let holding = ctx.demo && s.pull;
      root.querySelectorAll('[data-hold]').forEach((el) => {
        const set = (value) => () => { holding = value; };
        el.addEventListener('pointerdown', set(true));
        ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((t) => el.addEventListener(t, set(false)));
        el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holding = true; } });
        el.addEventListener('keyup', set(false));
      });
      const paint = () => {
        const h = level * 2;
        bar.setAttribute('y', 274 - h);
        bar.setAttribute('height', h);
        bar.setAttribute('fill', level > 75 ? '#ff453a' : '#f7c600');
        percent.textContent = `${Math.round(level)} %`;
        needy.textContent = String(Math.max(0, Math.round((100 - level) * 0.45))).padStart(2, '0');
        lever.classList.toggle('is-down', holding);
      };
      paint();
      if (ctx.motion || ctx.demo) {
        ctx.every(80, () => { level = Math.min(100, Math.max(0, level + (holding ? -2.4 : 0.45))); paint(); });
      } else {
        ctx.every(80, () => { if (holding) level = Math.max(0, level - 2.4); paint(); });
      }
    },
    rules: () => `<p>Le condensateur se charge tout seul. <strong>Maintenez le levier en bas</strong> pour le décharger avant la surcharge. Il n’y a rien d’autre à savoir.</p>`,
    demo: [
      { say: 'La jauge monte toute seule. À 100 %, c’est une erreur.', state: { pull: false } },
      { say: 'On maintient le levier en bas : la charge redescend.', state: { pull: true } },
    ],
  });

  /* ---------------------------------------------------------------- Molette */
  const SIDES = ['en haut', 'à droite', 'en bas', 'à gauche'];
  const ARROWS = ['↑', '→', '↓', '←'];
  const POS = { haut: 0, droite: 1, bas: 2, gauche: 3 };
  const LED_X = [38, 74, 110, 190, 226, 262];

  function knobStage(s) {
    const r = KT.solve.knob(s.lights, s.complete);
    const turn = r.status === 'answer' ? (POS[r.pos] + s.label) % 4 : null;
    const check = r.status === 'more' ? r.check : [];
    const labelAt = [[150, 82], [208, 138], [150, 198], [92, 138]][s.label];
    const leds = s.lights.map((on, i) => {
      const x = LED_X[i % 6];
      const y = i < 6 ? 232 : 264;
      return `<g class="knob-led ${on ? 'is-on' : ''} ${check.includes(i) ? 'is-check' : ''}" data-act="led" data-arg="${i}" data-key="led:${i}" role="button" tabindex="0" aria-pressed="${on}" aria-label="Lumière ${i < 6 ? 'rangée du haut' : 'rangée du bas'}, ${(i % 6) + 1}">
        <circle cx="${x}" cy="${y}" r="16" fill="transparent"/><circle class="bulb" cx="${x}" cy="${y}" r="11"/></g>`;
    }).join('');
    return KT.face(`${needyHead('25')}
      <circle cx="150" cy="134" r="68" fill="#ece5cf" stroke="#5d5a4c" stroke-width="3"/>
      <text x="${labelAt[0]}" y="${labelAt[1]}" text-anchor="middle" class="knob-label" transform="rotate(${s.label * 90} ${labelAt[0]} ${labelAt[1] - 5})">HAUT</text>
      <g class="knob-turn" style="transform:rotate(${(turn ?? s.label) * 90}deg)">
        <circle cx="150" cy="134" r="34" fill="#34372f"/>
        <path d="M150 80l15 30h-30z" fill="${turn === null ? '#7c8074' : '#e5383b'}"/>
      </g>${leds}`, { needy: true, label: 'Molette et ses douze lumières' });
  }

  KT.register({
    id: 'molette',
    title: 'Molette',
    kind: 'needy',
    hint: 'Un bouton rotatif entouré de douze petites lumières',
    ask: ['Quelles lumières sont allumées ?', 'De quel côté est écrit HAUT ?'],
    thumb: () => KT.thumb(
      '<circle cx="50" cy="48" r="22" fill="#ece5cf" stroke="#5d5a4c"/><circle cx="50" cy="48" r="10" fill="#34372f"/><path d="M50 30l6 12h-12z" fill="#34372f"/>'
      + [18, 29, 40, 60, 71, 82].map((x, i) => `<circle cx="${x}" cy="78" r="3.6" fill="${i % 2 ? '#35d07f' : '#4b4f46'}"/><circle cx="${x}" cy="89" r="3.6" fill="${i % 3 ? '#4b4f46' : '#35d07f'}"/>`).join(''),
      { needy: true },
    ),
    initial: () => ({ lights: Array(12).fill(false), label: 0, complete: false }),
    stage: knobStage,
    controls: (s) => `<h2>Touche les lumières allumées sur la réplique</h2>
      <p class="hint">Deux rangées de six, en deux groupes de trois colonnes.</p>
      <h2>Où est écrit « HAUT » sur la molette ?</h2>
      <div class="row">${SIDES.map((side, i) => KT.btn('side', i, `${ARROWS[i]} ${KT.cap(side)}`, { cls: 'big', pressed: s.label === i })).join('')}</div>
      <div class="row">${KT.btn('clear', null, 'Éteindre tout (nouvelle activation)', { cls: 'ghost', disabled: !s.lights.some(Boolean) })}</div>`,
    verdict(s) {
      const r = KT.solve.knob(s.lights, s.complete);
      if (r.status === 'incomplete') return { tone: 'idle', kicker: 'Module demandant', title: 'Quelles lumières sont allumées ?' };
      if (r.status === 'unknown') return { tone: 'stop', kicker: 'Aucune configuration', title: 'Une lumière est en trop' };
      if (r.status === 'more') {
        return {
          tone: 'need',
          kicker: `Encore possible : ${r.positions.map((p) => p.toUpperCase()).join(', ')}`,
          title: 'Vérifie les lumières qui clignotent',
          body: r.exact ? `<p>Elles sont allumées ? Touche-les. Sinon :</p>${KT.btn('done', null, 'Non, c’est tout', { cls: 'primary' })}` : '<p>Continue à toucher les lumières allumées.</p>',
        };
      }
      const turn = (POS[r.pos] + s.label) % 4;
      return {
        tone: 'go',
        kicker: `Position « ${KT.cap(r.pos)} »`,
        title: `Tourne la pointe ${SIDES[turn]} <span class="digit">${ARROWS[turn]}</span>`,
        body: s.label ? '<p>Direction réelle à l’écran, en tenant compte du « HAUT » pivoté.</p>' : '',
      };
    },
    on: {
      led(s, i) { s.lights[Number(i)] = !s.lights[Number(i)]; s.complete = false; },
      side(s, i) { s.label = Number(i); },
      done(s) { s.complete = true; },
      clear(s) { s.lights = Array(12).fill(false); s.complete = false; },
    },
    rules: () => `<p>La molette doit pointer dans la bonne direction <strong>quand son compte à rebours se termine</strong>. La direction est relative au côté marqué « HAUT », qui peut être pivoté.</p>
      <div class="cards">${['haut', 'bas', 'gauche', 'droite'].map((p) => `<div class="card"><h3>Position « ${KT.cap(p)} »</h3>${KT.data.knob.filter((k) => k.pos === p).map((k) => `<span class="knob-mini">${k.rows.map((row) => `<span>${[...row].map((c) => `<i class="${c === 'x' ? 'on' : ''}"></i>`).join('')}</span>`).join('')}</span>`).join('')}</div>`).join('')}</div>`,
    demo: [
      { say: 'Douze lumières. Dicte-les rangée par rangée.', state: { lights: Array(12).fill(false), label: 0 } },
      { say: 'Quelques lumières allumées suffisent souvent à conclure.', state: { lights: [false, false, false, false, true, false, true, false, false, true, true, true], label: 0 } },
      { say: 'Ici : position « Gauche ». La pointe se tourne vers la gauche.', state: { lights: [false, false, false, false, true, false, true, false, false, true, true, true], label: 0 } },
      { say: 'Si « HAUT » est écrit à droite, tout pivote d’un quart de tour : la pointe va vers le haut.', state: { lights: [false, false, false, false, true, false, true, false, false, true, true, true], label: 1 } },
    ],
  });

  KT.needyColors = COLORS;
})();
