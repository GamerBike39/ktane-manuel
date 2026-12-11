(function () {
  const KT = window.KT;
  const { COLORS, sequences } = KT.data;
  const ORDER = ['rouge', 'bleu', 'noir'];
  const LETTERS = ['A', 'B', 'C'];
  const Y = { A: 92, B: 150, C: 208 };
  const pretty = (rule) => (rule.length === 1 ? rule : `${rule.slice(0, -1).split('').join(', ')} ou ${rule.at(-1)}`);

  function stage(s, ctx) {
    const { steps } = KT.solve.sequence(s.history);
    const last = steps.at(-1);
    let marks = '';
    if (!ctx.manual && !last) marks = KT.pencil.text(137, 136, 'A, B ou C ?', { size: 30 }) + KT.pencil.arrow(84, 160, 190, 160, 0.08);
    else if (!ctx.manual) {
      const middle = (Y.B + Y[last.letter]) / 2;
      marks = last.cut ? KT.pencil.ring(137, middle, 32, 24, 0.9) : KT.pencil.cross(137, middle, 18);
    }
    const labels = LETTERS.map((l) => `<text x="212" y="${Y[l] + 7}" text-anchor="middle" class="seq-end">${l}</text>`).join('');
    let wire = '';
    // Un panneau compte 1 à 3 fils : son numéro de départ est inconnu (et inutile aux règles).
    // On affiche à la place le rang du fil dans sa couleur.
    const rank = last ? `<text x="58" y="${Y.B + 6}" text-anchor="middle" font-size="17">${KT.ordinal(last.nth)}</text>` : '';
    if (last) {
      const from = Y.B;
      const to = Y[last.letter];
      const mx = 137;
      const my = (from + to) / 2;
      const color = COLORS[last.color].hex;
      const line = (d, cls) => `<g class="${cls}"><path d="${d}" stroke="#161616" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
      wire = last.cut
        ? line(`M78 ${from}L${mx - 7} ${my - (to - from) * 0.06}`, 'half half-left') + line(`M${mx + 7} ${my + (to - from) * 0.06}L196 ${to}`, 'half half-right')
        : line(`M78 ${from}L196 ${to}`, '');
    }
    return KT.face(`
      <rect x="88" y="20" width="98" height="26" rx="5" fill="#ffffff" stroke="#161616"/><path d="M137 25l12 14h-24z" fill="#161616"/>
      <rect x="40" y="58" width="194" height="184" rx="6" fill="#ffffff" stroke="#161616" stroke-width="2"/>
      ${labels}${rank}${wire}
      <rect x="88" y="252" width="98" height="26" rx="5" fill="#ffffff" stroke="#161616"/><path d="M137 272l12 -14h-24z" fill="#161616"/>
      <rect x="246" y="62" width="30" height="180" rx="5" fill="#ffffff"/>
      ${ORDER.map((c, i) => `<text x="261" y="${100 + i * 56}" text-anchor="middle" class="seq-count" fill="${c === 'noir' ? '#161616' : COLORS[c].hex}">${KT.solve.sequence(s.history).counts[c]}</text>`).join('')}${marks}`,
    { label: 'Séquences de fils : trois fils reliés à A, B ou C' });
  }

  KT.register({
    id: 'sequences',
    title: 'Séquences de fils',
    kind: 'solve',
    hint: 'Trois fils reliés à A, B, C, avec des flèches haut et bas',
    thumb: () => KT.thumb(
      '<rect x="14" y="22" width="60" height="58" rx="3" fill="#ffffff"/>'
      + '<path d="M26 34L64 68" stroke="#e5383b" stroke-width="3"/><path d="M26 51L64 34" stroke="#2f6fed" stroke-width="3"/><path d="M26 68L64 51" stroke="#161616" stroke-width="3"/>'
      + ['A', 'B', 'C'].map((l, i) => `<text x="69" y="${38 + i * 17}" font-size="11" fill="#161616" text-anchor="middle">${l}</text><text x="20" y="${38 + i * 17}" font-size="11" fill="#161616" text-anchor="middle">${i + 1}</text>`).join('')
      + '<rect x="82" y="30" width="8" height="46" fill="#ffffff"/>',
    ),
    initial: () => ({ history: [], color: null }),
    stage,
    controls(s) {
      const { counts } = KT.solve.sequence(s.history);
      return `<h2>Chaque fil : sa couleur et sa lettre</h2>
        <div class="seq-grid">${ORDER.map((c, i) => `
          <span class="seq-color ${s.color === c ? 'is-armed' : ''}">${KT.swatch(c)}${COLORS[c].label}<small>vus : ${counts[c]}</small><kbd>${i + 1}</kbd></span>
          ${LETTERS.map((l) => KT.btn('add', `${c}:${l}`, `<i style="--c:${COLORS[c].hex}"></i>${l}`, { cls: 'big seq-btn', label: `Fil ${COLORS[c].label} relié à ${l}`, disabled: counts[c] >= 9 })).join('')}`).join('')}</div>
        <p class="hint">Coupez ce qu’il faut <strong>avant</strong> de changer de panneau.</p>
        <div class="row">${KT.btn('undo', null, 'Annuler le dernier', { cls: 'ghost', disabled: !s.history.length, kbd: '⌫' })}</div>`;
    },
    verdict(s) {
      const { steps } = KT.solve.sequence(s.history);
      const last = steps.at(-1);
      if (!last) return { tone: 'idle', kicker: 'En attente', title: 'Premier fil : couleur et lettre ?' };
      const body = `<p>${KT.ordinal(last.nth)} fil ${COLORS[last.color].label.toLowerCase()}, relié à ${last.letter}. À couper si relié à <strong>${pretty(last.rule)}</strong>.</p>
        <ol class="seq-log">${steps.slice(-6).map((x) => `<li class="${x.cut ? 'cut' : 'keep'}">${KT.swatch(x.color)}${x.letter} · ${x.cut ? 'coupé' : 'laissé'}</li>`).join('')}</ol>`;
      return last.cut
        ? { tone: 'go', kicker: `Fil ${steps.length}`, title: 'Coupe-le', body }
        : { tone: 'stop', kicker: `Fil ${steps.length}`, title: 'Laisse-le', body };
    },
    extra(s) {
      const { counts } = KT.solve.sequence(s.history);
      return `<h2>Le compteur de chaque couleur</h2><div class="cards">${ORDER.map((c) => `
        <div class="card"><h3>${KT.swatch(c)}${COLORS[c].label}</h3><table class="seq-table"><tbody>${sequences[c].map((rule, i) =>
    `<tr class="${i < counts[c] ? 'is-used' : i === counts[c] ? 'is-next' : ''}"><th scope="row">${KT.ordinal(i + 1)}</th><td>${pretty(rule)}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`;
    },
    on: {
      add(s, arg) { const [color, letter] = arg.split(':'); s.history.push({ color, letter }); s.color = null; },
      arm(s, c) { s.color = c; },
      undo(s) { s.history.pop(); },
    },
    // Au clavier : 1/2/3 choisit la couleur, puis A/B/C ajoute le fil.
    key(e, s) {
      if (e.key === 'Backspace') return ['undo'];
      const color = ORDER[Number(e.key) - 1];
      if (color) return ['arm', color];
      const letter = e.key.toUpperCase();
      return s.color && LETTERS.includes(letter) ? ['add', `${s.color}:${letter}`] : null;
    },
    rules: () => `<p>Plusieurs panneaux se succèdent (flèches haut et bas). Pour chaque fil, on regarde <strong>combien de fils de cette couleur</strong> sont déjà apparus sur tout le module : le tableau dit à quelles lettres il faut couper.</p>`,
    demo: [
      { say: 'Premier panneau. « Un fil rouge relié à C. » 1er rouge : on coupe si C.', state: { history: [{ color: 'rouge', letter: 'C' }] } },
      { say: '« Un bleu vers A. » 1er bleu : seulement si B. On le laisse.', state: { history: [{ color: 'rouge', letter: 'C' }, { color: 'bleu', letter: 'A' }] } },
      { say: '« Un rouge vers C. » C’est le 2e rouge : cette fois il faut B. Même fil, autre réponse !', state: { history: [{ color: 'rouge', letter: 'C' }, { color: 'bleu', letter: 'A' }, { color: 'rouge', letter: 'C' }] } },
    ],
  });
})();
