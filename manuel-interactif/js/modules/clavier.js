(function () {
  const KT = window.KT;
  const { keypadColumns, glyphNames } = KT.data;
  const ALL = [...new Set(keypadColumns.flat())];
  const SLOTS = [[36, 66], [154, 66], [36, 176], [154, 176]];

  function stage(s) {
    const { order } = KT.solve.keypad(s.picked);
    const inner = SLOTS.map(([x, y], i) => {
      const name = s.picked[i];
      const rank = order && name ? order.indexOf(name) : -1;
      return `
        <g class="key ${rank >= 0 ? 'is-ordered' : ''}" style="--d:${rank * 0.55}s">
          <rect x="${x}" y="${y}" width="108" height="102" rx="8" fill="#ece5cf" stroke="#5d5a4c" stroke-width="3"/>
          <rect class="key-led" x="${x + 38}" y="${y + 9}" width="32" height="7" rx="3"/>
          ${name ? `<g transform="translate(${x + 19} ${y + 24}) scale(.7)" class="ink"><path d="${KT.glyphs[name]}" fill-rule="evenodd"/></g>`
    : `<text x="${x + 54}" y="${y + 68}" text-anchor="middle" class="face-num" font-size="30">?</text>`}
          ${rank >= 0 ? `<g class="rank"><circle cx="${x + 94}" cy="${y + 88}" r="13" fill="#17191c"/><text x="${x + 94}" y="${y + 94}" text-anchor="middle" class="face-tag">${rank + 1}</text></g>` : ''}
        </g>`;
    }).join('');
    return KT.face(inner, { label: 'Clavier à quatre symboles' });
  }

  const columnsView = (s) => {
    const { columns } = KT.solve.keypad(s.picked);
    return `<div class="glyph-columns">${keypadColumns.map((col, i) => `
      <ol class="${s.picked.length && !columns.includes(i) ? 'is-out' : s.picked.length && columns.length === 1 ? 'is-found' : ''}" aria-label="Colonne ${i + 1}">
        ${col.map((g) => `<li class="${s.picked.includes(g) ? 'is-picked' : ''}" title="${glyphNames[g]}">${KT.glyph(g)}<span class="sr-only">${glyphNames[g]}</span></li>`).join('')}
      </ol>`).join('')}</div>`;
  };

  KT.register({
    id: 'clavier',
    title: 'Clavier',
    kind: 'solve',
    hint: 'Quatre touches avec des symboles étranges',
    ask: ['Décris-moi les 4 symboles'],
    thumb: () => KT.thumb([[14, 24, 'psi'], [52, 24, 'omega'], [14, 60, 'starf'], [52, 60, 'squid']]
      .map(([x, y, g]) => `<rect x="${x}" y="${y}" width="32" height="30" rx="3" fill="#ece5cf" stroke="#5d5a4c"/><g class="ink" transform="translate(${x + 4} ${y + 3}) scale(.24)"><path d="${KT.glyphs[g]}" fill-rule="evenodd"/></g>`).join('')),
    initial: () => ({ picked: [] }),
    stage,
    controls(s) {
      const { columns } = KT.solve.keypad(s.picked);
      const possible = new Set(columns.flatMap((i) => keypadColumns[i]));
      return `<h2>Touche les 4 symboles qu’il décrit <small>${s.picked.length}/4</small></h2>
        <div class="glyph-grid">${ALL.map((g) => {
    const picked = s.picked.includes(g);
    return KT.btn('toggle', g, `${KT.glyph(g)}<span>${glyphNames[g]}</span>`, {
      cls: `glyph-btn ${!picked && !possible.has(g) ? 'is-dim' : ''}`, pressed: picked,
    });
  }).join('')}</div>`;
    },
    verdict(s) {
      const { order, columns } = KT.solve.keypad(s.picked);
      if (order) {
        return {
          tone: 'go',
          kicker: `Colonne ${columns[0] + 1} · de haut en bas`,
          title: 'Appuie dans cet ordre',
          body: `<ol class="press-order">${order.map((g, i) => `<li style="--d:${i * 0.12}s"><b>${i + 1}</b>${KT.glyph(g)}<span>${glyphNames[g]}</span></li>`).join('')}</ol>`,
        };
      }
      if (!columns.length) return { tone: 'stop', kicker: 'Impossible', title: 'Aucune colonne ne contient tout ça', body: '<p>Un symbole a été mal identifié. Les étoiles, les « C à point » et les E inversés prêtent souvent à confusion.</p>' };
      if (s.picked.length === 4) return { tone: 'stop', kicker: 'Ambigu', title: 'Vérifie les symboles' };
      return {
        tone: 'idle',
        kicker: 'En attente',
        title: `${4 - s.picked.length} symbole${s.picked.length < 3 ? 's' : ''} à trouver`,
        body: s.picked.length ? `<p>Colonne${columns.length > 1 ? 's' : ''} encore possible${columns.length > 1 ? 's' : ''} : ${columns.map((i) => i + 1).join(', ')}</p>` : '',
      };
    },
    extra: (s) => `<h2>Les six colonnes</h2>${columnsView(s)}`,
    on: {
      toggle(s, g) {
        const i = s.picked.indexOf(g);
        if (i >= 0) s.picked.splice(i, 1);
        else if (s.picked.length < 4) s.picked.push(g);
      },
    },
    key: (e) => (e.key === 'Backspace' ? ['pop'] : null),
    rules: () => `<p><strong>Une seule colonne</strong> contient les quatre symboles du clavier. Appuyez sur les touches dans l’ordre où elles apparaissent dans cette colonne, <strong>de haut en bas</strong>.</p>`,
    demo: [
      { say: 'Quatre symboles bizarres. Pas besoin de les nommer correctement : décrivez-les.', state: { picked: [] } },
      { say: '« Un trident, un peu comme la lettre psi. » Deux colonnes le contiennent.', state: { picked: ['psi'] } },
      { say: '« Un oméga. » Il ne reste qu’une colonne possible.', state: { picked: ['psi', 'omega'] } },
      { say: '« Un a et un e collés, et un N avec un chapeau. »', state: { picked: ['psi', 'omega', 'ae', 'nhat'] } },
      { say: 'La colonne donne l’ordre de haut en bas : les voyants s’allument dans cet ordre.', state: { picked: ['psi', 'omega', 'ae', 'nhat'] } },
    ],
  });
  KT.modules.at(-1).on.pop = (s) => { s.picked.pop(); };
})();
