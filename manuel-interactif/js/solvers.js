// Logique pure des modules : aucune dépendance au DOM, testée par tests/solvers.test.js.
(function (root) {
  const data = typeof module !== 'undefined' ? require('./data.js') : root.KT.data;

  /* Logique à trois valeurs : true, false, ou null (« information pas encore connue »). */
  const and = (...vals) => (vals.includes(false) ? false : vals.includes(null) ? null : true);
  const known = (v) => (v === undefined ? null : v);
  const atLeast = (n, min) => (n === null || n === undefined ? null : n >= min);

  /* Évalue des règles dans l'ordre : on s'arrête à la première vraie, ou à la première inconnue. */
  function firstRule(rules) {
    const trace = rules.map((r) => ({ text: r.text, state: 'skip' }));
    for (let i = 0; i < rules.length; i++) {
      const result = rules[i].test;
      if (result === true) {
        trace[i].state = 'yes';
        return { status: 'answer', rule: i, trace };
      }
      if (result === null) {
        trace[i].state = 'ask';
        return { status: 'need', rule: i, need: rules[i].need, trace };
      }
      trace[i].state = 'no';
    }
    return { status: 'incomplete', trace };
  }

  /* ------------------------------------------------------------------ Fils */
  function wires(colors, bomb) {
    const n = colors.length;
    if (n < 3 || n > 6) return { status: 'incomplete', trace: [] };
    const count = (c) => colors.filter((x) => x === c).length;
    const last = colors[n - 1];
    const lastIndexOf = (c) => colors.lastIndexOf(c);
    const odd = known(bomb.serialOdd);
    const rule = (text, test, cut) => ({ text, test, cut, need: ['serialOdd'] });

    const table = {
      3: [
        rule('Aucun fil rouge → couper le 2e fil', count('rouge') === 0, 1),
        rule('Le dernier fil est blanc → couper le dernier', last === 'blanc', n - 1),
        rule('Plus d’un fil bleu → couper le dernier bleu', count('bleu') > 1, lastIndexOf('bleu')),
        rule('Sinon → couper le dernier fil', true, n - 1),
      ],
      4: [
        rule('Plus d’un rouge et n° de série impair → couper le dernier rouge', and(count('rouge') > 1, odd), lastIndexOf('rouge')),
        rule('Dernier fil jaune et aucun rouge → couper le 1er', last === 'jaune' && count('rouge') === 0, 0),
        rule('Exactement un bleu → couper le 1er', count('bleu') === 1, 0),
        rule('Plus d’un jaune → couper le dernier', count('jaune') > 1, n - 1),
        rule('Sinon → couper le 2e', true, 1),
      ],
      5: [
        rule('Dernier fil noir et n° de série impair → couper le 4e', and(last === 'noir', odd), 3),
        rule('Exactement un rouge et plus d’un jaune → couper le 1er', count('rouge') === 1 && count('jaune') > 1, 0),
        rule('Aucun noir → couper le 2e', count('noir') === 0, 1),
        rule('Sinon → couper le 1er', true, 0),
      ],
      6: [
        rule('Aucun jaune et n° de série impair → couper le 3e', and(count('jaune') === 0, odd), 2),
        rule('Exactement un jaune et plus d’un blanc → couper le 4e', count('jaune') === 1 && count('blanc') > 1, 3),
        rule('Aucun rouge → couper le dernier', count('rouge') === 0, n - 1),
        rule('Sinon → couper le 4e', true, 3),
      ],
    };

    const rules = table[n];
    const result = firstRule(rules);
    if (result.status === 'answer') result.index = rules[result.rule].cut;
    return result;
  }

  /* ---------------------------------------------------------------- Bouton */
  function button(btn, bomb) {
    if (!btn.color || !btn.label) return { status: 'incomplete', trace: [] };
    const batteries = known(bomb.batteries);
    const is = (color) => btn.color === color;
    const says = (label) => btn.label === label;
    const rules = [
      { text: 'Bleu marqué « Annuler » → maintenir', test: is('bleu') && says('Annuler'), act: 'hold' },
      { text: 'Plus d’une pile et marqué « Exploser » → appuyer-relâcher', test: and(says('Exploser'), atLeast(batteries, 2)), need: ['batteries'], act: 'tap' },
      { text: 'Blanc et indicateur CAR allumé → maintenir', test: and(is('blanc'), known(bomb.car)), need: ['car'], act: 'hold' },
      {
        text: 'Plus de deux piles et indicateur FRK allumé → appuyer-relâcher',
        test: and(atLeast(batteries, 3), known(bomb.frk)),
        need: [batteries === null ? 'batteries' : null, known(bomb.frk) === null ? 'frk' : null].filter(Boolean),
        act: 'tap',
      },
      { text: 'Bouton jaune → maintenir', test: is('jaune'), act: 'hold' },
      { text: 'Rouge marqué « Maintenir » → appuyer-relâcher', test: is('rouge') && says('Maintenir'), act: 'tap' },
      { text: 'Aucune règle ne correspond → maintenir', test: true, act: 'hold' },
    ];
    const result = firstRule(rules);
    if (result.status === 'answer') result.action = rules[result.rule].act;
    return result;
  }

  const releaseDigit = (strip) => ({ bleu: 4, blanc: 1, jaune: 5 })[strip] ?? 1;

  /* --------------------------------------------------------------- Clavier */
  function keypad(selected) {
    const columns = data.keypadColumns
      .map((col, i) => ({ i, col }))
      .filter(({ col }) => selected.every((g) => col.includes(g)));
    const order = selected.length === 4 && columns.length === 1
      ? columns[0].col.filter((g) => selected.includes(g))
      : null;
    return { columns: columns.map((c) => c.i), order };
  }

  /* ----------------------------------------------------------------- Simon */
  function simon(flashes, bomb) {
    const vowel = known(bomb.vowel);
    if (vowel === null) return { status: 'need', need: ['vowel'] };
    const table = data.simon[vowel ? 'voyelle' : 'sans'][Math.min(bomb.strikes || 0, 2)];
    return { status: flashes.length ? 'answer' : 'incomplete', presses: flashes.map((c) => table[c]), table };
  }

  /* ---------------------------------------------------------- Jeux de mots */
  function wordsToPress(label) {
    const full = data.wordsLists[label];
    if (!full) return null;
    // Le libellé lu est forcément sur le module : inutile d'aller plus loin dans la liste.
    return full.slice(0, full.indexOf(label) + 1);
  }

  /* ---------------------------------------------------------------- Memory */
  function memoryRule(stage, display, history) {
    const [type, value] = data.memory[stage][display - 1];
    if (type === 'pos') return { by: 'position', value, from: null };
    if (type === 'lab') return { by: 'chiffre', value, from: null };
    if (type === 'posDe') return { by: 'position', value: history[value - 1].position, from: value };
    return { by: 'chiffre', value: history[value - 1].label, from: value };
  }

  /* ----------------------------------------------------------------- Morse */
  const decodeMorse = (pattern) => Object.keys(data.morse).find((k) => data.morse[k] === pattern) || null;

  /* Le signal boucle : la saisie peut commencer à n'importe quelle lettre du mot. */
  function morseCandidates(letters, partial = '') {
    return data.morseWords.filter(([word]) => {
      const loop = word + word + word;
      for (let i = 0; i < word.length; i++) {
        if (loop.slice(i, i + letters.length) !== letters) continue;
        if (!partial || data.morse[loop[i + letters.length]].startsWith(partial)) return true;
      }
      return false;
    });
  }

  /* ------------------------------------------------------- Fils compliqués */
  function complicated(wire, bomb) {
    const key = [wire.red, wire.blue, wire.star, wire.led].map((v) => (v ? 1 : 0)).join('');
    const letter = data.venn[key];
    const need = { S: 'serialOdd', P: 'parallel', B: 'batteries' }[letter];
    let cut;
    if (letter === 'C') cut = true;
    else if (letter === 'N') cut = false;
    else if (letter === 'S') cut = known(bomb.serialOdd) === null ? null : !bomb.serialOdd;
    else if (letter === 'P') cut = known(bomb.parallel);
    else cut = atLeast(known(bomb.batteries), 2);
    return { key, letter, cut, need: cut === null ? [need] : [] };
  }

  /* ----------------------------------------------------- Séquences de fils */
  function sequence(history) {
    const counts = { rouge: 0, bleu: 0, noir: 0 };
    const steps = history.map(({ color, letter }) => {
      const nth = ++counts[color];
      const rule = data.sequences[color][nth - 1] || '';
      return { color, letter, nth, rule, cut: rule.includes(letter) };
    });
    return { counts, steps };
  }

  /* ------------------------------------------------------------ Labyrinthe */
  const mazeByCircle = (c, r) => data.mazes.findIndex((m) => m.circles.some(([x, y]) => x === c && y === r));

  const DIRS = [
    { name: 'haut', arrow: '↑', dc: 0, dr: -1 },
    { name: 'droite', arrow: '→', dc: 1, dr: 0 },
    { name: 'bas', arrow: '↓', dc: 0, dr: 1 },
    { name: 'gauche', arrow: '←', dc: -1, dr: 0 },
  ];

  function canMove(maze, c, r, dir) {
    const nc = c + dir.dc;
    const nr = r + dir.dr;
    if (nc < 0 || nc > 5 || nr < 0 || nr > 5) return false;
    return dir.dr === 0 ? maze.right[r][Math.min(c, nc)] === '0' : maze.down[Math.min(r, nr)][c] === '0';
  }

  function mazePath(mazeIndex, from, to) {
    const maze = data.mazes[mazeIndex];
    const id = (c, r) => r * 6 + c;
    const prev = new Map([[id(...from), null]]);
    const queue = [from];
    while (queue.length) {
      const [c, r] = queue.shift();
      if (c === to[0] && r === to[1]) break;
      for (const dir of DIRS) {
        if (!canMove(maze, c, r, dir)) continue;
        const next = [c + dir.dc, r + dir.dr];
        if (prev.has(id(...next))) continue;
        prev.set(id(...next), { cell: [c, r], dir });
        queue.push(next);
      }
    }
    const cells = [to];
    const moves = [];
    let step = prev.get(id(...to));
    while (step) {
      cells.unshift(step.cell);
      moves.unshift(step.dir);
      step = prev.get(id(...step.cell));
    }
    const groups = [];
    for (const dir of moves) {
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.name === dir.name) lastGroup.count++;
      else groups.push({ name: dir.name, arrow: dir.arrow, count: 1 });
    }
    return { cells, moves, groups };
  }

  /* ---------------------------------------------------------- Mot de passe */
  function passwordCandidates(columns) {
    return data.passwords.filter((word) =>
      columns.every((letters, i) => !letters || letters.toLowerCase().includes(word[i])));
  }

  /* Colonne encore vide qui départagera le mieux les mots restants. */
  function bestColumn(columns, candidates) {
    let best = null;
    let spread = 1;
    columns.forEach((letters, i) => {
      if (letters) return;
      const distinct = new Set(candidates.map((w) => w[i])).size;
      if (distinct > spread) { spread = distinct; best = i; }
    });
    return best;
  }

  /* --------------------------------------------------------------- Molette */
  const knobLights = data.knob.map((k) => k.rows.join('').split('').map((ch) => ch === 'x'));

  function knob(lights, complete = false) {
    const lit = lights.filter(Boolean).length;
    if (!lit) return { status: 'incomplete' };
    const supersets = data.knob
      .map((k, i) => ({ ...k, i, lights: knobLights[i] }))
      .filter((k) => lights.every((on, j) => !on || k.lights[j]));
    const exact = supersets.find((k) => k.lights.every((on, j) => on === lights[j]));
    const positions = [...new Set(supersets.map((k) => k.pos))];
    if (!supersets.length) return { status: 'unknown' };
    if (positions.length === 1) return { status: 'answer', pos: positions[0] };
    if (exact && complete) return { status: 'answer', pos: exact.pos };
    const check = lights
      .map((on, j) => (!on && supersets.some((k) => k.lights[j]) && !supersets.every((k) => k.lights[j]) ? j : null))
      .filter((j) => j !== null);
    return { status: 'more', positions, exact: exact ? exact.pos : null, check };
  }

  const solvers = {
    wires, button, releaseDigit, keypad, simon, wordsToPress, memoryRule, decodeMorse,
    morseCandidates, complicated, sequence, mazeByCircle, mazePath, canMove, DIRS,
    passwordCandidates, bestColumn, knob, knobLights,
  };
  (root.KT = root.KT || {}).solve = solvers;
  if (typeof module !== 'undefined') module.exports = solvers;
})(typeof window !== 'undefined' ? window : globalThis);
