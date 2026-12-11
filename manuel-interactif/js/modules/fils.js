(function () {
  const KT = window.KT;
  const { COLORS } = KT.data;
  const KEYS = { rouge: 'R', blanc: 'L', bleu: 'B', jaune: 'J', noir: 'N' };

  const wirePath = (y, bend) => `M62 ${y}C108 ${y - bend} 182 ${y + bend} 238 ${y}`;
  const stroke = (d, color, cls = '') =>
    `<g class="${cls}"><path d="${d}" fill="none" stroke="#00000055" stroke-width="12" stroke-linecap="round"/>`
    + `<path d="${d}" fill="none" stroke="${COLORS[color].hex}" stroke-width="8.5" stroke-linecap="round"/></g>`;

  const scissors = (y) => `
    <g class="scissors" transform="translate(150 ${y})">
      <g class="blade blade-a"><path d="M-3 -2L9 -34L13 -32L3 2Z" fill="#e8ebee" stroke="#30343a"/>
        <circle cx="-9" cy="17" r="9" fill="none" stroke="#e23b3b" stroke-width="5"/><path d="M-5 9L1 -1" stroke="#e23b3b" stroke-width="5"/></g>
      <g class="blade blade-b"><path d="M3 -2L-9 -34L-13 -32L-3 2Z" fill="#cfd4d9" stroke="#30343a"/>
        <circle cx="9" cy="17" r="9" fill="none" stroke="#e23b3b" stroke-width="5"/><path d="M5 9L-1 -1" stroke="#e23b3b" stroke-width="5"/></g>
      <circle r="3" fill="#30343a"/>
    </g>`;

  function stage(s, ctx) {
    const result = KT.solve.wires(s.wires, ctx.bomb);
    const n = Math.max(s.wires.length, 3);
    const gap = 200 / n;
    let inner = '<rect x="34" y="44" width="28" height="224" rx="5" fill="#33362f"/>'
      + '<rect x="238" y="44" width="28" height="224" rx="5" fill="#33362f"/>';
    let tool = '';
    for (let i = 0; i < n; i++) {
      const y = Math.round(56 + gap * (i + 0.5));
      const color = s.wires[i];
      inner += `<text x="22" y="${y + 5}" class="face-num">${i + 1}</text>`
        + `<circle cx="48" cy="${y}" r="5" fill="#9a9d94"/><circle cx="252" cy="${y}" r="5" fill="#9a9d94"/>`;
      if (!color) {
        inner += `<path d="${wirePath(y, 0)}" stroke="#6f736a" stroke-dasharray="3 7" stroke-width="2" fill="none"/>`;
      } else if (result.status === 'answer' && result.index === i) {
        const tip = (x1, x2) => `<path d="M${x1} ${y + 2}H${x2}" stroke="#d9893f" stroke-width="4" stroke-linecap="round"/>`;
        inner += `<g class="half half-left">${stroke(`M62 ${y}C86 ${y - 7} 106 ${y + 2} 130 ${y + 2}`, color)}${tip(133, 140)}</g>`
          + `<g class="half half-right">${stroke(`M170 ${y + 2}C194 ${y + 3} 214 ${y + 7} 238 ${y}`, color)}${tip(160, 167)}</g>`;
        tool = scissors(y);
      } else {
        inner += stroke(wirePath(y, i % 2 ? -9 : 9), color);
      }
    }
    return KT.face(inner + tool, { label: `Module à ${s.wires.length} fils` });
  }

  KT.register({
    id: 'fils',
    title: 'Fils',
    kind: 'solve',
    hint: 'Quelques fils colorés tendus à l’horizontale',
    ask: ['Combien de fils ?', 'Leurs couleurs, de haut en bas'],
    thumb: () => KT.thumb(
      '<rect x="12" y="22" width="9" height="62" rx="2" fill="#33362f"/><rect x="79" y="22" width="9" height="62" rx="2" fill="#33362f"/>'
      + [['#e5383b', 32], ['#f4f3ec', 46], ['#2f6fed', 60], ['#f7c600', 74]]
        .map(([c, y]) => `<path d="M21 ${y}C40 ${y - 5} 60 ${y + 5} 79 ${y}" fill="none" stroke="${c}" stroke-width="4"/>`).join(''),
    ),
    initial: () => ({ wires: [] }),
    stage,
    controls: (s) => `
      <h2>Ajoute les fils, de haut en bas</h2>
      <div class="row">${Object.keys(KEYS).map((c) =>
        KT.btn('add', c, `${KT.swatch(c)}${COLORS[c].label}`, { cls: 'big', disabled: s.wires.length >= 6, kbd: KEYS[c] })).join('')}</div>
      <ol class="wire-list">${s.wires.map((c, i) =>
        `<li>${KT.btn('remove', i, `<b>${i + 1}</b>${KT.swatch(c)}${COLORS[c].label}<span aria-hidden="true">×</span>`, { cls: 'pill', label: `Retirer le fil ${i + 1}, ${COLORS[c].label}` })}</li>`).join('')}</ol>
      <div class="row">${KT.btn('undo', null, 'Retirer le dernier', { cls: 'ghost', disabled: !s.wires.length, kbd: '⌫' })}</div>`,
    verdict(s, ctx) {
      const n = s.wires.length;
      if (n < 3) {
        return { tone: 'idle', kicker: 'En attente', title: `Encore ${3 - n} fil${3 - n > 1 ? 's' : ''} au minimum`, body: '<p>Un module compte de 3 à 6 fils. Un seul est à couper.</p>' };
      }
      const r = KT.solve.wires(s.wires, ctx.bomb);
      if (r.status === 'need') return { tone: 'need', kicker: `${n} fils`, title: 'Il me manque une info', need: r.need, trace: r.trace };
      return {
        tone: 'go',
        kicker: `Pour ${n} fils exactement`,
        title: `Coupe le ${KT.ordinal(r.index + 1)} fil`,
        body: `<p>${KT.chip(s.wires[r.index])}</p>`,
        trace: r.trace,
      };
    },
    on: {
      add: (s, color) => { if (s.wires.length < 6) s.wires.push(color); },
      remove: (s, i) => { s.wires.splice(Number(i), 1); },
      undo: (s) => { s.wires.pop(); },
    },
    key(e) {
      if (e.key === 'Backspace') return ['undo'];
      const color = Object.keys(KEYS).find((c) => KEYS[c].toLowerCase() === e.key.toLowerCase());
      return color ? ['add', color] : null;
    },
    rules() {
      const groups = [3, 4, 5, 6].map((n) => {
        const probe = KT.solve.wires(Array(n).fill('rouge'), { serialOdd: false });
        return `<div class="card"><h3>${n} fils</h3><ol>${probe.trace.map((t) => `<li>${t.text}</li>`).join('')}</ol></div>`;
      });
      return `<p>Un seul fil à couper. Les fils se comptent <strong>de haut en bas</strong> ; la première règle vraie l’emporte.</p><div class="cards">${groups.join('')}</div>`;
    },
    demo: [
      { say: 'Ton partenaire annonce un module avec des fils. Fais-lui lire les couleurs de haut en bas.', state: { wires: [] } },
      { say: '« Rouge… puis bleu… »', state: { wires: ['rouge', 'bleu'] } },
      { say: '« …rouge, et jaune. » Quatre fils.', state: { wires: ['rouge', 'bleu', 'rouge', 'jaune'] } },
      { say: 'Deux fils rouges : la 1ʳᵉ règle dépend du n° de série. Tu demandes le dernier chiffre.', state: { wires: ['rouge', 'bleu', 'rouge', 'jaune'] } },
      { say: '« Ça finit par 7. » Impair : on coupe le dernier fil rouge, le 3ᵉ.', state: { wires: ['rouge', 'bleu', 'rouge', 'jaune'] }, bomb: { serialOdd: true } },
    ],
  });
})();
