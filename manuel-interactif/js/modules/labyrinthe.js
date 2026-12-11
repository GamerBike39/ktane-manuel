(function () {
  const KT = window.KT;
  const { mazes } = KT.data;
  const at = (c) => 55 + c * 38; // centre d'une case dans la réplique
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const ROWS = ['1ʳᵉ', '2ᵉ', '3ᵉ', '4ᵉ', '5ᵉ', '6ᵉ'];

  const wallPath = (maze, x, y, step) => {
    let d = '';
    maze.right.forEach((line, r) => [...line].forEach((w, c) => {
      if (w === '1') d += `M${x + (c + 1) * step} ${y + r * step}v${step}`;
    }));
    maze.down.forEach((line, r) => [...line].forEach((w, c) => {
      if (w === '1') d += `M${x + c * step} ${y + (r + 1) * step}h${step}`;
    }));
    return d;
  };

  const solution = (s) => (s.maze !== null && s.start && s.goal ? KT.solve.mazePath(s.maze, s.start, s.goal) : null);
  const mode = (s) => (s.maze === null ? 'circle' : !s.start ? 'start' : 'goal');

  function stage(s) {
    const maze = s.maze === null ? null : mazes[s.maze];
    const path = solution(s);
    const cells = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        cells.push(`<g class="cell" data-act="cell" data-arg="${c},${r}" data-key="cell:${c},${r}" role="button" tabindex="0" aria-label="Case colonne ${c + 1}, ligne ${r + 1}">
          <rect x="${at(c) - 19}" y="${at(r) - 19}" width="38" height="38" fill="transparent"/>
          <rect class="pip" x="${at(c) - 6}" y="${at(r) - 6}" width="12" height="12" rx="2"/></g>`);
      }
    }
    const circles = maze
      ? maze.circles.map(([c, r]) => `<circle cx="${at(c)}" cy="${at(r)}" r="14" class="maze-ring"/>`).join('') : '';
    const route = path && path.cells.length > 1
      ? `<polyline class="route" points="${path.cells.map(([c, r]) => `${at(c)},${at(r)}`).join(' ')}"/>` : '';
    const goal = s.goal ? `<path d="M${at(s.goal[0])} ${at(s.goal[1]) - 11}l11 20h-22z" fill="#ff453a"/>` : '';
    const start = s.start ? `<circle data-walker cx="${at(s.start[0])}" cy="${at(s.start[1])}" r="9" fill="#fff" stroke="#17191c" stroke-width="2"/>` : '';
    return KT.face(`
      <rect x="34" y="34" width="232" height="232" rx="6" fill="#0d120e"/>
      ${cells.join('')}
      <g pointer-events="none">${maze ? `<path d="${wallPath(maze, 36, 36, 38)}" class="walls"/>` : ''}${circles}${route}${goal}${start}</g>
      <path d="M135 26L150 12L165 26Z M135 274L150 288L165 274Z M26 135L12 150L26 165Z M274 135L288 150L274 165Z" fill="#17191c"/>`,
    { label: 'Grille du labyrinthe, 6 colonnes par 6 lignes' });
  }

  const miniMaze = (maze, i, selected) => KT.btn('pick', i, `
    <svg viewBox="-2 -2 64 64" aria-hidden="true">
      <rect width="60" height="60" fill="#0d120e" stroke="#4c5348" stroke-width="2"/>
      <path d="${wallPath(maze, 0, 0, 10)}" class="walls thin"/>
      ${maze.circles.map(([c, r]) => `<circle cx="${c * 10 + 5}" cy="${r * 10 + 5}" r="3.6" class="maze-ring thin"/>`).join('')}
    </svg><span>${i + 1}</span>`, { cls: 'mini-maze', pressed: selected, label: `Labyrinthe ${i + 1}` });

  KT.register({
    id: 'labyrinthe',
    title: 'Labyrinthe',
    kind: 'solve',
    hint: 'Une grille de petits carrés avec deux cercles',
    ask: ['Où est un cercle vert ? (colonne, ligne)', 'Où est le point blanc ? Le triangle rouge ?'],
    thumb: () => KT.thumb(
      '<rect x="16" y="20" width="64" height="64" rx="3" fill="#0d120e"/>'
      + Array.from({ length: 36 }, (_, i) => `<rect x="${21 + (i % 6) * 10}" y="${25 + Math.floor(i / 6) * 10}" width="4" height="4" fill="#5a6356"/>`).join('')
      + '<circle cx="33" cy="47" r="5" fill="none" stroke="#35d07f" stroke-width="1.6"/><path d="M63 62l5 9h-10z" fill="#ff453a"/><circle cx="43" cy="67" r="3.5" fill="#fff"/>',
    ),
    initial: () => ({ maze: null, start: null, goal: null }),
    stage,
    controls(s) {
      const m = mode(s);
      const step = (id, n, text, done) => `<li class="${m === id && !done ? 'is-current' : done ? 'is-done' : ''}"><span class="num">${done ? '✓' : n}</span>${text}</li>`;
      return `<h2>Touche les cases sur la réplique</h2>
        <ol class="maze-steps">
          ${step('circle', 1, 'Un des deux <b class="green">cercles verts</b> (un seul suffit)', s.maze !== null)}
          ${step('start', 2, 'Le <b>point blanc</b> : où il se trouve', !!s.start)}
          ${step('goal', 3, 'Le <b class="red">triangle rouge</b> : la sortie', !!s.goal)}
        </ol>
        <p class="hint">Pour vous repérer : « colonne 2 depuis la gauche, ligne 4 depuis le haut ».</p>
        <div class="row">
          ${KT.btn('moved', null, 'Nouveau départ', { cls: 'ghost', disabled: !s.start })}
          ${KT.btn('clear', null, 'Autre labyrinthe', { cls: 'ghost', disabled: s.maze === null })}
        </div>`;
    },
    verdict(s) {
      const path = solution(s);
      if (!path) {
        const titles = { circle: 'Où est un cercle vert ?', start: 'Où est le point blanc ?', goal: 'Où est le triangle rouge ?' };
        return { tone: s.maze === null ? 'idle' : 'info', kicker: s.maze === null ? 'En attente' : `Labyrinthe ${s.maze + 1} reconnu`, title: titles[mode(s)] };
      }
      if (!path.moves.length) return { tone: 'go', kicker: 'Arrivé', title: 'Il y est déjà' };
      return {
        tone: 'go',
        kicker: `Labyrinthe ${s.maze + 1} · ${path.moves.length} appuis`,
        title: 'Dicte-lui ce trajet',
        body: `<ol class="moves">${path.groups.map((g) => `<li><span class="arrow">${g.arrow}</span><b>${g.count}</b> ${g.name}</li>`).join('')}</ol>
          <p class="hint">En cas de mur (erreur), son point ne bouge pas : repartez de sa position actuelle.</p>`,
      };
    },
    extra: (s) => `<h2>Les neuf labyrinthes</h2><div class="mini-mazes">${mazes.map((m, i) => miniMaze(m, i, s.maze === i)).join('')}</div>`,
    on: {
      cell(s, arg) {
        const cell = arg.split(',').map(Number);
        if (s.maze === null) {
          const found = KT.solve.mazeByCircle(...cell);
          if (found >= 0) s.maze = found;
          else s.miss = cell;
        } else if (!s.start) s.start = cell;
        else s.goal = same(cell, s.goal) ? null : cell;
      },
      pick(s, i) { s.maze = Number(i); },
      moved(s) { s.start = null; },
      clear(s) { s.maze = null; s.start = null; s.goal = null; },
    },
    // Le point blanc parcourt le chemin, case après case.
    mounted(root, s, ctx) {
      const path = solution(s);
      const walker = root.querySelector('[data-walker]');
      if (!path || !walker || !ctx.motion || path.moves.length === 0) return;
      let i = 0;
      ctx.every(420, () => {
        i = (i + 1) % (path.cells.length + 3);
        const [c, r] = path.cells[Math.min(i, path.cells.length - 1)];
        walker.setAttribute('cx', at(c));
        walker.setAttribute('cy', at(r));
      });
    },
    rules: () => `<p>Les <strong>cercles verts</strong> identifient lequel des neuf labyrinthes est utilisé. Il faut amener le point blanc jusqu’au triangle rouge avec les flèches. <strong>Les murs sont invisibles sur la bombe</strong> : c’est à toi de les connaître. Les lignes se comptent de la ${ROWS[0]} (en haut) à la ${ROWS[5]} (en bas).</p>`,
    demo: [
      { say: 'Il voit une grille sans aucun mur. « Il y a un cercle vert tout à gauche, 2ᵉ ligne. »', state: { maze: null } },
      { say: 'Ce cercle n’existe que dans un labyrinthe : les murs apparaissent pour toi seul.', state: { maze: 0 } },
      { say: '« Le point blanc est en bas à gauche. »', state: { maze: 0, start: [0, 5] } },
      { say: '« Le triangle rouge est en haut à droite. » Le chemin est calculé : dicte les flèches.', state: { maze: 0, start: [0, 5], goal: [5, 0] } },
    ],
  });
})();
