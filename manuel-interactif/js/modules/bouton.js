(function () {
  const KT = window.KT;
  const { COLORS } = KT.data;
  const BUTTON_COLORS = ['rouge', 'bleu', 'jaune', 'blanc', 'noir'];
  const LABELS = ['Annuler', 'Exploser', 'Maintenir', 'Appuyer'];
  const STRIPS = ['bleu', 'blanc', 'jaune', 'rouge'];
  const STRIP_NAMES = { bleu: 'Bleue', blanc: 'Blanche', jaune: 'Jaune', rouge: 'Autre' };

  const clock = (total) => `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;

  function stage(s, ctx) {
    const r = KT.solve.button(s, ctx.bomb);
    const holding = r.status === 'answer' && r.action === 'hold';
    const fill = s.color ? COLORS[s.color].hex : '#ffffff';
    const light = !s.color || ['blanc', 'jaune'].includes(s.color);
    let marks = '';
    if (!ctx.manual && r.action === 'tap') {
      marks = KT.pencil.text(212, 52, 'un coup !') + KT.pencil.arrow(210, 64, 172, 126, 0.2, 0.2);
    } else if (!ctx.manual && holding && !s.strip) {
      marks = KT.pencil.text(206, 52, 'maintiens') + KT.pencil.ring(253, 184, 25, 98, 0.2);
    }
    const inner = `
      <rect x="24" y="24" width="124" height="46" rx="6" fill="#ffffff"/>
      <text x="86" y="58" text-anchor="middle" class="led-digits" font-size="32" data-clock>${s.strip ? '1:08' : '-:--'}</text>
      <rect x="28" y="92" width="184" height="184" rx="16" fill="#ffffff" stroke="#161616" stroke-width="3"/>
      <circle cx="120" cy="188" r="80" fill="#ffffff"/>
      <g class="dome ${holding ? 'is-held' : ''} ${r.action === 'tap' ? 'is-tapped' : ''}">
        <circle cx="120" cy="184" r="72" fill="${fill}"/>
        <text x="120" y="192" text-anchor="middle" class="dome-label" fill="${light ? '#161616' : '#ffffff'}">${s.label ? s.label.toUpperCase() : '?'}</text>
      </g>
      <rect x="236" y="92" width="34" height="184" rx="6" fill="#ffffff"/>
      <rect class="strip ${s.strip ? 'is-on' : ''}" x="242" y="98" width="22" height="172" rx="3" fill="${s.strip ? COLORS[s.strip].hex : '#e6e2d8'}"/>
      <g data-release hidden>${KT.pencil.ring(86, 47, 70, 30)}${KT.pencil.text(204, 54, 'relâche !', { size: 26 })}</g>
      ${marks}`;
    return KT.face(inner, { label: 'Module du gros bouton' });
  }

  KT.register({
    id: 'bouton',
    title: 'Bouton',
    kind: 'solve',
    hint: 'Un gros bouton rond avec un mot écrit dessus',
    thumb: () => KT.thumb(
      '<circle cx="44" cy="56" r="30" fill="#ffffff"/><circle cx="44" cy="54" r="26" fill="#2f6fed"/>'
      + '<rect x="80" y="28" width="9" height="56" rx="2" fill="#f7c600"/>',
    ),
    initial: () => ({ color: null, label: null, strip: null }),
    stage,
    controls(s, ctx) {
      const r = KT.solve.button(s, ctx.bomb);
      const holding = r.status === 'answer' && r.action === 'hold';
      return `
        <h2>Couleur du bouton</h2>
        <div class="row">${BUTTON_COLORS.map((c) => KT.btn('color', c, `${KT.swatch(c)}${c === 'noir' ? 'Autre' : COLORS[c].label}`, { cls: 'big', pressed: s.color === c })).join('')}</div>
        <h2>Mot écrit dessus</h2>
        <div class="row">${LABELS.map((l) => KT.btn('label', l, l, { cls: 'big', pressed: s.label === l })).join('')}</div>
        <div class="step ${holding ? '' : 'is-locked'}">
          <h2>Couleur de la bande allumée <small>(une fois le bouton enfoncé)</small></h2>
          <div class="row">${STRIPS.map((c) => KT.btn('strip', c, `${c === 'rouge' ? '<i class="swatch swatch-other"></i>' : KT.swatch(c)}${STRIP_NAMES[c]}`, { cls: 'big', pressed: s.strip === c, disabled: !holding })).join('')}</div>
        </div>`;
    },
    verdict(s, ctx) {
      const r = KT.solve.button(s, ctx.bomb);
      if (r.status === 'incomplete') return { tone: 'idle', kicker: 'En attente', title: 'Couleur et mot du bouton ?' };
      if (r.status === 'need') return { tone: 'need', kicker: 'Ne touche à rien', title: 'Il me manque une info', need: r.need, trace: r.trace };
      if (r.action === 'tap') return { tone: 'go', kicker: 'Bouton', title: 'Appuie et relâche aussitôt', trace: r.trace };
      if (!s.strip) {
        return { tone: 'go', kicker: 'Bouton', title: 'Maintiens-le enfoncé', body: '<p>Puis demande la couleur de la bande qui s’allume à droite.</p>', trace: r.trace };
      }
      const digit = KT.solve.releaseDigit(s.strip);
      return {
        tone: 'go',
        kicker: `Bande ${STRIP_NAMES[s.strip].toLowerCase()}`,
        title: `Relâche quand un <span class="digit">${digit}</span> s’affiche`,
        body: '<p>N’importe quelle position du compte à rebours.</p>',
        trace: r.trace,
      };
    },
    on: {
      color: (s, c) => { s.color = c; s.strip = null; },
      label: (s, l) => { s.label = l; s.strip = null; },
      strip: (s, c) => { s.strip = c; },
    },
    // Compte à rebours d'exemple : montre à quels instants il faut relâcher.
    mounted(root, s, ctx) {
      if (!s.strip) return;
      const text = root.querySelector('[data-clock]');
      const tag = root.querySelector('[data-release]');
      const digit = String(KT.solve.releaseDigit(s.strip));
      let t = 68;
      const paint = () => {
        const value = clock(t);
        const hit = value.includes(digit);
        text.innerHTML = [...value].map((ch) => (ch === digit ? `<tspan class="hit">${ch}</tspan>` : ch)).join('');
        tag.toggleAttribute('hidden', !hit);
      };
      paint();
      if (ctx.motion) ctx.every(1000, () => { t = t > 40 ? t - 1 : 68; paint(); });
    },
    rules() {
      const probe = KT.solve.button({ color: 'noir', label: 'x' }, { batteries: 0, car: false, frk: false });
      return `<p>On applique les règles dans l’ordre, et on s’arrête à la première qui colle.</p>
        <ol class="rule-list">${probe.trace.map((t) => `<li>${t.text}</li>`).join('')}</ol>
        <h3>Si tu maintiens : quand relâcher ?</h3>
        <div class="cards">${STRIPS.map((c) => `<div class="card strip-card" style="--c:${c === 'rouge' ? '#ffffff' : COLORS[c].hex}"><h3>Bande ${STRIP_NAMES[c].toLowerCase()}</h3><p class="huge">${KT.solve.releaseDigit(c)}</p></div>`).join('')}</div>`;
    },
    demo: [
      { say: 'Un gros bouton. Demande sa couleur et le mot écrit dessus.', state: {} },
      { say: '« Il est bleu, marqué Annuler. » C’est la règle 1 : on maintient.', state: { color: 'bleu', label: 'Annuler' } },
      { say: 'Le bouton reste enfoncé et une bande s’allume. « Elle est bleue ! »', state: { color: 'bleu', label: 'Annuler', strip: 'bleu' } },
      { say: 'Bande bleue : il relâche dès qu’un 4 apparaît au compteur.', state: { color: 'bleu', label: 'Annuler', strip: 'bleu' } },
    ],
  });
})();
