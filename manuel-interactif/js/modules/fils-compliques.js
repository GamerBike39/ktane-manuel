(function () {
  const KT = window.KT;
  const SETS = [
    { id: 'red', label: 'Du rouge', cx: 741, cy: 884, angle: 45, kbd: 'R', dash: '34 16 8 16', width: 7 },
    { id: 'blue', label: 'Du bleu', cx: 859, cy: 884, angle: -45, kbd: 'B', dash: '', width: 8 },
    { id: 'star', label: 'Étoile ★', cx: 622, cy: 1003, angle: 45, kbd: 'E', dash: '6 14', width: 6 },
    { id: 'led', label: 'Lumière allumée', cx: 979, cy: 1003, angle: -45, kbd: 'L', dash: '16 6', width: 13 },
  ];
  // Emplacement de la lettre de chaque région (clé : rouge, bleu, étoile, lumière).
  const SPOTS = {
    '0000': [800, 605], '1000': [590, 690], '0100': [1008, 690], '0010': [442, 925], '0001': [1157, 925],
    '1010': [543, 812], '1100': [800, 782], '0101': [1056, 812], '1110': [686, 930], '1101': [919, 930],
    '1111': [800, 1050], '0110': [633, 1105], '1001': [955, 1103], '0111': [722, 1145], '1011': [878, 1145], '0011': [800, 1215],
  };
  const MEANING = {
    C: 'Couper', N: 'Ne pas couper', S: 'Couper si le n° de série est pair',
    P: 'Couper si port parallèle', B: 'Couper si 2 piles ou plus',
  };

  const ellipse = (set, attrs = '') =>
    `<ellipse cx="${set.cx}" cy="${set.cy}" rx="356" ry="192" transform="rotate(${set.angle} ${set.cx} ${set.cy})" ${attrs}/>`;

  function venn(s) {
    const key = KT.solve.complicated(s, {}).key;
    const active = SETS.filter((_, i) => key[i] === '1');
    const outside = SETS.filter((_, i) => key[i] === '0');
    let area = '<rect class="venn-area" x="310" y="560" width="980" height="750"/>';
    for (const set of active) area = `<g clip-path="url(#vc-${set.id})">${area}</g>`;
    return `<svg class="venn" viewBox="310 560 980 750" role="img" aria-label="Diagramme de Venn des fils compliqués, région ${KT.data.venn[key]} sélectionnée">
      <defs>
        ${SETS.map((set) => `<clipPath id="vc-${set.id}">${ellipse(set)}</clipPath>`).join('')}
        <mask id="vm" maskUnits="userSpaceOnUse" x="310" y="560" width="980" height="750">
          <rect x="310" y="560" width="980" height="750" fill="#fff"/>
          ${outside.map((set) => ellipse(set, 'fill="#000"')).join('')}
        </mask>
      </defs>
      <g mask="url(#vm)">${area}</g>
      ${SETS.map((set, i) => ellipse(set, `class="venn-ring ring-${set.id} ${key[i] === '1' ? 'is-on' : ''}" stroke-width="${set.width}" stroke-dasharray="${set.dash}"`)).join('')}
      ${Object.entries(SPOTS).map(([k, [x, y]]) => `<text x="${x}" y="${y + 16}" class="venn-letter ${k === key ? 'is-on' : ''}">${KT.data.venn[k]}</text>`).join('')}
    </svg>`;
  }

  // Tant que rien n'est décrit, pas de réponse : un fil blanc nu doit être confirmé.
  const described = (s) => !!(s.red || s.blue || s.star || s.led || s.plain);

  function stage(s, ctx) {
    const solved = KT.solve.complicated(s, ctx.bomb);
    const r = described(s) && !ctx.manual ? solved : { cut: undefined };
    const marks = r.cut === true ? KT.pencil.ring(150, 161, 32, 24, 0.9) : r.cut === false ? KT.pencil.cross(149, 157, 46) : '';
    const path = 'M146 82C128 112 166 134 150 160S134 204 148 230';
    const halves = ['M146 82C128 112 166 134 150 154', 'M150 168C138 188 134 204 148 230'];
    const paint = (d) => `<path d="${d}" fill="none" stroke="#161616" stroke-width="17" stroke-linecap="round"/>`
      + `<path d="${d}" fill="none" stroke="${s.red && !s.blue ? '#e5383b' : s.blue && !s.red ? '#2f6fed' : s.red ? '#e5383b' : '#f4f3ec'}" stroke-width="13" stroke-linecap="round"/>`
      + (s.red && s.blue ? `<path d="${d}" fill="none" stroke="#2f6fed" stroke-width="13" stroke-dasharray="12 12"/>` : '');
    const wire = r.cut === true
      ? `<g class="vhalf vhalf-top">${paint(halves[0])}</g><g class="vhalf vhalf-bottom">${paint(halves[1])}</g>`
      : paint(path);
    return KT.face(`
      <rect x="56" y="42" width="188" height="44" rx="7" fill="#ffffff"/>
      <circle class="lamp ${s.led ? 'is-on' : ''}" cx="148" cy="64" r="13"/>
      <rect x="56" y="222" width="188" height="60" rx="7" fill="#ffffff"/>
      <rect x="127" y="234" width="42" height="40" rx="5" fill="#ffffff"/>
      <text x="148" y="266" text-anchor="middle" class="star">${s.star ? '★' : ''}</text>
      ${wire}${marks}
      <text x="246" y="162" text-anchor="middle" class="face-num">n° ${s.count + 1}</text>`, { label: 'Un fil compliqué avec sa lumière et son étoile' });
  }

  KT.register({
    id: 'compliques',
    title: 'Fils compliqués',
    kind: 'solve',
    hint: 'Fils verticaux avec lampes en haut et étoiles en bas',
    thumb: () => KT.thumb(
      '<rect x="12" y="20" width="66" height="14" rx="2" fill="#ffffff"/><rect x="12" y="76" width="66" height="16" rx="2" fill="#ffffff"/>'
      + [[22, '#e5383b'], [38, '#2f6fed'], [54, '#f4f3ec'], [70, '#e5383b']].map(([x, c], i) => `<path d="M${x} 34C${x - 6} 48 ${x + 6} 62 ${x} 76" fill="none" stroke="${c}" stroke-width="4"/><circle cx="${x}" cy="27" r="3.5" fill="${i % 2 ? '#ffe14d' : '#ffffff'}"/><text x="${x}" y="88" font-size="11" text-anchor="middle">${i % 3 ? '' : '★'}</text>`).join(''),
    ),
    initial: () => ({ red: false, blue: false, star: false, led: false, count: 0 }),
    stage,
    controls: (s) => `
      <h2>Décris le fil n° ${s.count + 1}</h2>
      <div class="toggle-grid">${SETS.map((set) => KT.btn('toggle', set.id, `<i class="mark mark-${set.id}"></i>${set.label}`, { cls: 'toggle', pressed: !!s[set.id], kbd: set.kbd })).join('')}</div>
      <div class="row">
        ${KT.btn('plain', null, 'Fil blanc, rien d’autre', { cls: 'big', pressed: !!s.plain })}
        ${KT.btn('next', null, 'Fil suivant →', { cls: 'primary big', kbd: '⏎' })}
      </div>`,
    verdict(s, ctx) {
      if (!described(s)) return { tone: 'idle', kicker: `Fil n° ${s.count + 1}`, title: 'Rouge ? Bleu ? Étoile ? Lampe ?' };
      const r = KT.solve.complicated(s, ctx.bomb);
      const why = `<p class="why"><b class="letter">${r.letter}</b>${MEANING[r.letter]}</p>`;
      if (r.cut === null) return { tone: 'need', kicker: `Fil n° ${s.count + 1}`, title: 'Il me manque une info', body: why, need: r.need };
      return r.cut
        ? { tone: 'go', kicker: `Fil n° ${s.count + 1}`, title: 'Coupe-le', body: why }
        : { tone: 'stop', kicker: `Fil n° ${s.count + 1}`, title: 'Ne le coupe pas', body: why };
    },
    extra: (s) => `<h2>Le diagramme</h2>
      <p class="hint">Chaque ovale est une caractéristique. La zone surlignée est celle de ton fil : sa lettre donne l’ordre.</p>
      <div class="venn-wrap">${venn(s)}
        <ul class="venn-legend">
          ${SETS.map((set) => `<li class="${s[set.id] ? 'is-on' : ''}"><svg viewBox="0 0 60 12" aria-hidden="true"><path d="M0 6H60" class="venn-ring" stroke-width="${set.width / 2}" stroke-dasharray="${set.dash.split(' ').map((n) => n / 2).join(' ')}"/></svg>${set.label}</li>`).join('')}
          ${Object.entries(MEANING).map(([l, m]) => `<li class="legend-letter"><b class="letter">${l}</b>${m}</li>`).join('')}
        </ul>
      </div>`,
    on: {
      toggle(s, id) { s[id] = !s[id]; s.plain = false; },
      plain(s) { Object.assign(s, { red: false, blue: false, star: false, led: false, plain: !s.plain }); },
      next(s) { Object.assign(s, { red: false, blue: false, star: false, led: false, plain: false, count: (s.count + 1) % 6 }); },
    },
    key(e) {
      const k = e.key.toLowerCase();
      if (k === 'enter' && e.target === document.body) return ['next'];
      const set = SETS.find((x) => x.kbd.toLowerCase() === k);
      return set ? ['toggle', set.id] : null;
    },
    rules: () => `<p>Chaque fil se juge <strong>séparément</strong>, selon quatre caractéristiques : contient-il du rouge, du bleu, y a-t-il une étoile sous lui, sa lampe est-elle allumée ? Un fil peut être rayé de plusieurs couleurs.</p>`,
    demo: [
      { say: 'Chaque fil a une lampe au-dessus et parfois une étoile dessous.', state: {} },
      { say: '« Le premier a du rouge. » On entre dans l’ovale rouge : S.', state: { red: true } },
      { say: '« …et du bleu. » Intersection rouge + bleu : encore S.', state: { red: true, blue: true } },
      { say: '« La lampe est allumée. » La région change à chaque détail.', state: { red: true, blue: true, led: true } },
      { say: '« Et il y a une étoile ! » Les quatre à la fois : N, on ne coupe surtout pas.', state: { red: true, blue: true, led: true, star: true } },
    ],
  });
  KT.vennSpots = SPOTS;
})();
