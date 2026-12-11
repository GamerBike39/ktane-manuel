(function () {
  const KT = window.KT;
  const { wordsDisplay, wordsLists } = KT.data;
  const POSITIONS = ['en haut à gauche', 'en haut à droite', 'au milieu à gauche', 'au milieu à droite', 'en bas à gauche', 'en bas à droite'];
  // Les mots qui se prononcent pareil sont regroupés pour éviter les confusions.
  const DISPLAY_GROUPS = [
    ['OUI', 'NON', 'OK', 'RIEN', 'VIDE', '', 'PREMIER', 'ATTENDS'],
    ['AU', 'EAU', 'HAUT'], ['VER', 'VERS', 'VERT', 'VERRE'], ['TON', 'TONS', 'THON'],
    ['TES', "T'ES", 'TU ES'], ['C', "C'EST"], ['MOT', 'MOTS', 'MAUX'], ['ROUGE', 'BOUGE'],
  ];
  const LABEL_GROUPS = [
    ['PRÊT', 'PREMIER', 'NON', 'OUI', 'VIDE', 'RIEN'], ['E', 'EUX', 'EUHHH'], ['GAUCHE', 'DROITE', 'MILIEU'],
    ['APPUIE', 'ATTENDS', 'MAINTIENS', 'AVANT', 'SUIVANT', 'COMME', 'FAIT', 'OK'],
    ['TOI', 'TON', 'TONS', 'THON', 'TES', "T'ES"], ['QUOI', 'QUOI ?'],
  ];
  const shown = (word) => (word === '' ? '(écran vide)' : KT.esc(word));

  function stage(s, ctx) {
    const read = s.display === null ? -1 : wordsDisplay[s.display];
    // Au crayon : l'écran à lire, puis le bouton à lire.
    let marks = '';
    if (!ctx.manual && read < 0) marks = KT.pencil.ring(131, 58, 108, 36);
    else if (!ctx.manual && !s.label) marks = KT.pencil.ring(77 + (read % 2) * 108, 129 + Math.floor(read / 2) * 58, 56, 31);
    const buttons = [0, 1, 2, 3, 4, 5].map((i) => {
      const x = 28 + (i % 2) * 108;
      const y = 106 + Math.floor(i / 2) * 58;
      const active = i === read;
      return `<g class="word-key ${active ? 'is-read' : ''}">
        <rect x="${x}" y="${y}" width="98" height="46" rx="6" fill="#ffffff" stroke="#161616" stroke-width="2"/>
        ${active ? (s.label ? `<text x="${x + 49}" y="${y + 29}" text-anchor="middle" class="word-label">${KT.esc(s.label)}</text>`
    : `<g transform="translate(${x + 49} ${y + 23})" class="eye"><path d="M-22 0C-12 -15 12 -15 22 0C12 15 -12 15 -22 0Z" fill="none" stroke="#161616" stroke-width="3.5"/><circle r="6" fill="#161616"/></g>`) : ''}
      </g>`;
    }).join('');
    const rounds = [0, 1, 2].map((i) => `<rect x="250" y="${224 - i * 34}" width="16" height="22" rx="3" fill="${i < s.round ? '#2fb457' : '#ffffff'}"/>`).join('');
    const inner = `
      <rect x="28" y="28" width="206" height="60" rx="6" fill="#ffffff"/>
      <text x="131" y="68" text-anchor="middle" class="screen-word">${s.display === null ? '…' : KT.esc(s.display)}</text>
      ${buttons}
      <rect x="244" y="150" width="28" height="108" rx="5" fill="#ffffff"/>${rounds}${marks}`;
    return KT.face(inner, { label: 'Module Jeux de mots : un écran et six boutons' });
  }

  const wordGrid = (groups, act, selected) => `<div class="word-groups">${groups.map((g) =>
    `<div class="word-group">${g.map((w) => KT.btn(act, w, shown(w), { cls: 'word', pressed: selected === w })).join('')}</div>`).join('')}</div>`;

  KT.register({
    id: 'mots',
    title: 'Jeux de mots',
    kind: 'solve',
    hint: 'Un écran, six boutons avec des mots',
    thumb: () => KT.thumb(
      '<rect x="12" y="10" width="62" height="20" rx="2" fill="#ffffff"/>'
      + [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${12 + (i % 2) * 34}" y="${36 + Math.floor(i / 2) * 19}" width="30" height="14" rx="2" fill="#ffffff" stroke="#161616"/>`).join('')
      + '<rect x="82" y="36" width="8" height="52" fill="#ffffff"/>',
    ),
    initial: () => ({ display: null, label: null, round: 0 }),
    stage,
    controls(s) {
      if (s.display === null) {
        return `<h2><span class="num">1</span>Le mot sur l’écran (fais épeler)</h2>${wordGrid(DISPLAY_GROUPS, 'display', s.display)}`;
      }
      return `
        <p class="done-step">Écran : <b>${shown(s.display)}</b> ${KT.btn('back', null, 'Changer', { cls: 'ghost small' })}</p>
        <h2><span class="num">2</span>Quel mot est écrit sur le bouton <em>${POSITIONS[wordsDisplay[s.display]]}</em> ?</h2>
        ${wordGrid(LABEL_GROUPS, 'label', s.label)}`;
    },
    verdict(s) {
      if (s.display === null) return { tone: 'idle', kicker: `Manche ${Math.min(s.round + 1, 3)} / 3`, title: 'Que dit l’écran ?' };
      if (s.label === null) {
        return { tone: 'info', kicker: 'Fais lire un bouton', title: `Le bouton ${POSITIONS[wordsDisplay[s.display]]}`, body: '<p>Il ne faut pas encore appuyer.</p>' };
      }
      const words = KT.solve.wordsToPress(s.label);
      return {
        tone: 'go',
        kicker: `Liste « ${KT.esc(s.label)} »`,
        title: 'Appuie sur le premier de ces mots qu’il voit',
        body: `<ol class="word-list">${words.map((w) => `<li>${KT.esc(w)}</li>`).join('')}</ol>
          ${KT.btn('next', null, 'Manche suivante →', { cls: 'primary', kbd: '⏎' })}`,
      };
    },
    on: {
      display(s, w) { s.display = w; s.label = null; },
      label(s, w) { s.label = w; },
      back(s) { s.display = null; s.label = null; },
      next(s) { s.round = s.round >= 2 ? 0 : s.round + 1; s.display = null; s.label = null; },
    },
    key: (e) => (e.key === 'Enter' && e.target === document.body ? ['next'] : null),
    rules() {
      const map = Object.entries(wordsDisplay).map(([w, p]) => `<div class="eye-card"><b>${shown(w)}</b><span class="mini-grid">${[0, 1, 2, 3, 4, 5].map((i) => `<i class="${i === p ? 'on' : ''}"></i>`).join('')}</span></div>`).join('');
      const lists = Object.entries(wordsLists).map(([k, words]) => `<div><dt>${KT.esc(k)}</dt><dd>${words.map(KT.esc).join(', ')}</dd></div>`).join('');
      return `<p>Deux temps : <strong>l’écran</strong> dit quel bouton lire, puis <strong>le mot de ce bouton</strong> dit quelle liste suivre. Trois réussites désarment le module.</p>
        <h3>Étape 1 : écran → bouton à lire</h3><div class="eye-grid">${map}</div>
        <h3>Étape 2 : mot du bouton → liste</h3><dl class="word-dict">${lists}</dl>`;
    },
    demo: [
      { say: 'Un écran affiche un mot. « C’est écrit OUI. »', state: { display: null } },
      { say: 'Pour OUI, on lit le bouton du milieu à gauche (l’œil).', state: { display: 'OUI' } },
      { say: '« Dessus il y a ATTENDS. » On suit la liste ATTENDS.', state: { display: 'OUI', label: 'ATTENDS' } },
      { say: 'Tu lis la liste ; il appuie sur le premier mot présent sur ses boutons. Puis manche suivante.', state: { display: 'OUI', label: 'ATTENDS', round: 1 } },
    ],
  });
})();
