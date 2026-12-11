(function () {
  const KT = window.KT;
  const { COLORS } = KT.data;
  // Disposition sur la bombe : bleu en haut, rouge à gauche, vert en bas, jaune à droite.
  const PADS = { bleu: [150, 92], rouge: [92, 150], vert: [150, 208], jaune: [208, 150] };
  const ORDER = ['rouge', 'bleu', 'vert', 'jaune'];
  const TONES = { rouge: 330, bleu: 415, vert: 262, jaune: 523 };

  // Au crayon, sur chaque losange : les rangs auxquels il faut appuyer dessus.
  const ranks = (s, ctx) => {
    const r = KT.solve.simon(s.flashes, ctx.bomb);
    if (ctx.manual || r.status !== 'answer') return '';
    return Object.entries(PADS).map(([c, [x, y]]) => {
      const list = r.presses.map((p, i) => (p === c ? i + 1 : 0)).filter(Boolean);
      return list.length ? KT.pencil.text(x, y + 35, list.join(' '), { size: 32 }) : '';
    }).join('');
  };

  const stage = (s, ctx) => KT.face(`
      <circle cx="150" cy="150" r="126" fill="#ffffff"/>
      ${Object.entries(PADS).map(([c, [x, y]]) => `
        <g class="pad" data-pad="${c}" style="--c:${COLORS[c].hex}">
          <rect x="${x - 39}" y="${y - 39}" width="78" height="78" rx="9" transform="rotate(45 ${x} ${y})" fill="${COLORS[c].hex}"/>
          <text x="${x}" y="${y + 6}" text-anchor="middle" class="pad-name">${COLORS[c].label}</text>
        </g>`).join('')}
      <circle cx="150" cy="150" r="17" fill="#ffffff"/>
      <text x="150" y="157" text-anchor="middle" class="led-digits" font-size="20" data-step></text>
      ${ranks(s, ctx)}`,
  { label: 'Simon : quatre losanges colorés' });

  KT.register({
    id: 'simon',
    title: 'Simon',
    kind: 'solve',
    hint: 'Quatre losanges de couleur qui clignotent',
    thumb: () => KT.thumb([['#2f6fed', 50, 34], ['#e5383b', 30, 54], ['#1fae5b', 50, 74], ['#f7c600', 70, 54]]
      .map(([c, x, y]) => `<rect x="${x - 12}" y="${y - 12}" width="24" height="24" rx="3" transform="rotate(45 ${x} ${y})" fill="${c}"/>`).join('')),
    initial: () => ({ flashes: [] }),
    stage,
    controls: (s, ctx) => `
      <h2>La <em>nouvelle</em> couleur qui clignote</h2>
      <div class="row simon-input">${ORDER.map((c, i) => KT.btn('add', c, `${KT.swatch(c)}${COLORS[c].label}`, { cls: 'big', kbd: i + 1 })).join('')}</div>
      <div class="row">${KT.btn('undo', null, 'Retirer le dernier', { cls: 'ghost', disabled: !s.flashes.length, kbd: '⌫' })}</div>
      <div class="row strikes" role="group" aria-label="Erreurs sur la bombe"><span>Erreurs</span>
        <div class="seg">${['0', 'X', 'XX'].map((mark, n) => `<button type="button" data-bomb="strikes" data-val="${n}" data-key="strikes:${n}" aria-pressed="${ctx.bomb.strikes === n}" aria-label="${n} erreur${n > 1 ? 's' : ''}">${mark}</button>`).join('')}</div>
      </div>
      ${s.flashes.length ? `<ol class="flash-list">${s.flashes.map((c) => `<li>${KT.swatch(c)}${COLORS[c].label}</li>`).join('')}</ol>` : ''}`,
    verdict(s, ctx) {
      const r = KT.solve.simon(s.flashes, ctx.bomb);
      if (r.status === 'need') return { tone: 'need', kicker: 'Simon', title: 'Il me manque une info', need: r.need };
      if (r.status === 'incomplete') return { tone: 'idle', kicker: 'En attente', title: 'Quelle couleur clignote ?' };
      return {
        tone: 'go',
        kicker: `${ctx.bomb.vowel ? 'Avec' : 'Sans'} voyelle · ${ctx.bomb.strikes} erreur${ctx.bomb.strikes > 1 ? 's' : ''}`,
        title: 'Appuie, dans l’ordre',
        body: `<ol class="press-colors">${r.presses.map((c) => `<li style="--c:${COLORS[c].hex}">${COLORS[c].label}</li>`).join('')}</ol>`,
      };
    },
    on: {
      add(s, c) { s.flashes.push(c); },
      undo(s) { s.flashes.pop(); },
    },
    key(e) {
      if (e.key === 'Backspace') return ['undo'];
      const c = ORDER[Number(e.key) - 1];
      return c ? ['add', c] : null;
    },
    // Rejoue sur la réplique la séquence à saisir.
    mounted(root, s, ctx) {
      const r = KT.solve.simon(s.flashes, ctx.bomb);
      if (r.status !== 'answer') return;
      const label = root.querySelector('[data-step]');
      const pads = (c) => root.querySelector(`[data-pad="${c}"]`);
      if (!ctx.motion) {
        label.textContent = r.presses.length;
        return;
      }
      const play = () => {
        r.presses.forEach((c, i) => {
          ctx.after(400 + i * 850, () => { pads(c).classList.add('is-lit'); label.textContent = i + 1; KT.beep(TONES[c], 300); });
          ctx.after(400 + i * 850 + 550, () => pads(c).classList.remove('is-lit'));
        });
        ctx.after(400 + r.presses.length * 850 + 1200, play);
      };
      play();
    },
    rules() {
      const table = (rows) => `<table class="simon-table"><thead><tr><th scope="col">Erreurs</th>${ORDER.map((c) => `<th scope="col">Flash ${KT.swatch(c)}${COLORS[c].label}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((row, i) => `<tr><th scope="row">${i}</th>${ORDER.map((c) => `<td style="--c:${COLORS[row[c]].hex}">${COLORS[row[c]].label}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      return `<p>Un bouton clignote ; on appuie sur la couleur <strong>correspondante</strong> (pas la même !). La séquence s’allonge d’un flash à chaque réussite.</p>
        <h3>Le n° de série contient une voyelle</h3><div class="scroll">${table(KT.data.simon.voyelle)}</div>
        <h3>Aucune voyelle</h3><div class="scroll">${table(KT.data.simon.sans)}</div>`;
    },
    demo: [
      { say: 'Quatre boutons lumineux. L’un d’eux clignote : « Rouge ! »', state: { flashes: ['rouge'] }, bomb: { vowel: true } },
      { say: 'Avec une voyelle et zéro erreur, rouge se traduit par bleu. Il appuie sur Bleu.', state: { flashes: ['rouge'] }, bomb: { vowel: true } },
      { say: 'La séquence reprend et s’allonge : « Rouge, puis vert. » Il faut tout retaper, traduit.', state: { flashes: ['rouge', 'vert'] }, bomb: { vowel: true } },
      { say: 'Attention : après une erreur, la table change. La même séquence ne se traduit plus pareil.', state: { flashes: ['rouge', 'vert'] }, bomb: { vowel: true, strikes: 1 } },
    ],
  });
})();
