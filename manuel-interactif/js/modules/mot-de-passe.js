(function () {
  const KT = window.KT;
  const { passwords } = KT.data;
  const found = (s) => {
    const candidates = KT.solve.passwordCandidates(s.cols);
    return { candidates, answer: candidates.length === 1 && s.cols.some(Boolean) ? candidates[0] : null };
  };

  function stage(s, ctx) {
    const { answer } = found(s);
    const cols = [0, 1, 2, 3, 4].map((i) => {
      const x = 33 + i * 47;
      const letter = answer ? answer[i] : s.cols[i].length === 1 ? s.cols[i] : '';
      return `${KT.pencil.text(x + 22, 62, String(i + 1), { angle: 0 })}
        <path d="M${x + 22} 76l13 17h-26z M${x + 22} 218l13 -17h-26z" fill="#161616"/>
        <rect x="${x + 1}" y="104" width="43" height="86" rx="4" fill="#ffffff" stroke="#161616" stroke-width="2"/>
        <text x="${x + 22}" y="161" text-anchor="middle" class="pass-letter ${answer ? 'is-found' : ''}" style="--d:${i * 0.13}s">${letter.toUpperCase() || '?'}</text>`;
    }).join('');
    return KT.face(`${cols}
      <rect x="102" y="240" width="96" height="34" rx="5" fill="#ffffff" stroke="#161616" stroke-width="2"/>
      <text x="150" y="263" text-anchor="middle" class="word-label">VALIDER</text>
      ${answer && !ctx.manual ? KT.pencil.ring(150, 257, 62, 26, 0.7) : ''}`, { label: 'Mot de passe : cinq colonnes de lettres' });
  }

  KT.register({
    id: 'mot-de-passe',
    title: 'Mot de passe',
    kind: 'solve',
    hint: 'Cinq lettres avec des flèches au-dessus et en dessous',
    thumb: () => KT.thumb('MDPXY'.split('').map((l, i) => {
      const x = 10 + i * 16;
      return `<path d="M${x + 7} 30l5 6h-10z M${x + 7} 70l5 -6h-10z" fill="#161616"/><rect x="${x}" y="40" width="14" height="20" fill="#ffffff" stroke="#161616"/><text x="${x + 7}" y="55" text-anchor="middle" font-size="13" font-family="monospace" fill="#161616">${l}</text>`;
    }).join('')),
    initial: () => ({ cols: ['', '', '', '', ''] }),
    stage,
    staticControls: true,
    controls: (s) => `<h2>Les lettres disponibles, colonne par colonne</h2>
      <div class="pass-inputs">${s.cols.map((value, i) => `
        <label>Colonne ${i + 1}
          <input type="text" inputmode="text" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"
            data-input="type" data-arg="${i}" data-key="col:${i}" value="${KT.esc(value.toUpperCase())}">
        </label>`).join('')}</div>`,
    verdict(s) {
      const { candidates, answer } = found(s);
      if (answer) return { tone: 'go', kicker: 'Un seul mot possible', title: `<span class="password">${answer.toUpperCase()}</span>`, body: '<p>Il compose le mot avec les flèches puis appuie sur <strong>Valider</strong>.</p>' };
      if (!candidates.length) return { tone: 'stop', kicker: 'Aucun mot', title: 'Une lettre est fausse', body: '<p>Fais relire les colonnes (attention aux B/D/P/T à l’oral).</p>' };
      const next = KT.solve.bestColumn(s.cols, candidates);
      return {
        tone: 'idle',
        kicker: `${candidates.length} mots possibles`,
        title: next === null ? 'Complète les colonnes' : `Demande la colonne ${next + 1}`,
      };
    },
    extra(s) {
      const { candidates } = found(s);
      return `<h2>Les 35 mots</h2><ul class="pass-words">${passwords.map((w) => `<li class="${candidates.includes(w) ? '' : 'is-out'}">${w}</li>`).join('')}</ul>`;
    },
    on: {
      type(s, arg, ctx, value) { s.cols[Number(arg)] = value.toLowerCase().replace(/[^a-z]/g, ''); },
    },
    mounted(root, s) {
      root.querySelectorAll('[data-input="type"]').forEach((input) => {
        const value = s.cols[Number(input.dataset.arg)].toUpperCase();
        if (input.value !== value) input.value = value;
      });
    },
    rules: () => `<p>Les flèches font défiler les lettres possibles de chaque position. <strong>Une seule combinaison</strong> forme un mot de la liste ; une fois affiché, on appuie sur Valider.</p>`,
    demo: [
      { say: 'Cinq colonnes de lettres qui défilent. Inutile de tout lire.', state: { cols: ['', '', '', '', ''] } },
      { say: 'Colonne 1 : « M, B, D, G, Q, K ». Il reste onze mots.', state: { cols: ['mbdgqk', '', '', '', ''] } },
      { say: 'Colonne 3 : « T, Q, W, X, Z, J ». Plus que match et matin.', state: { cols: ['mbdgqk', '', 'tqwxzj', '', ''] } },
      { say: 'Colonne 4 : « I, B, D, F, G, Q ». Un seul mot possible : MATIN.', state: { cols: ['mbdgqk', '', 'tqwxzj', 'ibdfgq', ''] } },
    ],
  });
})();
