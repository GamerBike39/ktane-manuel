// node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../js/data.js');
const s = require('../js/solvers.js');
const glyphs = require('../js/glyphs.js');

const bomb = (extra = {}) => ({
  serialOdd: null, vowel: null, batteries: null, parallel: null, car: null, frk: null, strikes: 0, ...extra,
});
const w = (str) => str.split(' ');
const cut = (str, extra) => {
  const r = s.wires(w(str), bomb(extra));
  assert.equal(r.status, 'answer', str);
  return r.index + 1;
};

test('fils : chaque règle de la notice, une fois', () => {
  const odd = { serialOdd: true };
  const even = { serialOdd: false };
  // 3 fils
  assert.equal(cut('bleu bleu jaune'), 2);
  assert.equal(cut('rouge bleu blanc'), 3);
  assert.equal(cut('bleu bleu rouge'), 2);
  assert.equal(cut('rouge jaune noir'), 3);
  // 4 fils
  assert.equal(cut('rouge rouge bleu noir', odd), 2);
  assert.equal(cut('bleu noir noir jaune', odd), 1);
  assert.equal(cut('rouge bleu noir noir', even), 1);
  assert.equal(cut('jaune jaune noir noir', even), 4);
  assert.equal(cut('rouge noir noir noir', even), 2);
  // 5 fils
  assert.equal(cut('rouge rouge rouge rouge noir', odd), 4);
  assert.equal(cut('rouge jaune jaune bleu bleu', even), 1);
  assert.equal(cut('rouge rouge bleu bleu bleu', even), 2);
  assert.equal(cut('rouge rouge noir bleu bleu', even), 1);
  // 6 fils
  assert.equal(cut('rouge rouge bleu bleu bleu bleu', odd), 3);
  assert.equal(cut('jaune blanc blanc bleu bleu bleu', even), 4);
  assert.equal(cut('bleu bleu bleu bleu bleu bleu', even), 6);
  assert.equal(cut('rouge bleu bleu bleu bleu bleu', even), 4);
});

test('fils : le n° de série n’est demandé que s’il change la réponse', () => {
  assert.deepEqual(s.wires(w('rouge rouge bleu noir'), bomb()).need, ['serialOdd']);
  assert.equal(s.wires(w('rouge bleu noir noir'), bomb()).status, 'answer');
});

test('fils : toute combinaison de 3 à 6 fils désigne un fil existant', () => {
  const colors = ['rouge', 'blanc', 'bleu', 'jaune', 'noir'];
  const all = (n) => (n === 0 ? [[]] : all(n - 1).flatMap((p) => colors.map((c) => [...p, c])));
  for (let n = 3; n <= 6; n++) {
    for (const combo of all(n)) {
      for (const serialOdd of [true, false]) {
        const r = s.wires(combo, bomb({ serialOdd }));
        assert.ok(r.index >= 0 && r.index < n, `${combo.join(' ')} -> ${r.index}`);
      }
    }
  }
});

test('bouton : ordre des règles', () => {
  const act = (color, label, extra) => s.button({ color, label }, bomb(extra)).action;
  assert.equal(act('bleu', 'Annuler'), 'hold');
  assert.equal(act('rouge', 'Exploser', { batteries: 2 }), 'tap');
  assert.equal(act('blanc', 'Appuyer', { batteries: 0, car: true }), 'hold');
  assert.equal(act('rouge', 'Appuyer', { batteries: 3, frk: true }), 'tap');
  assert.equal(act('jaune', 'Appuyer', { batteries: 0, car: false, frk: false }), 'hold');
  assert.equal(act('rouge', 'Maintenir', { batteries: 0, frk: false }), 'tap');
  assert.equal(act('noir', 'Appuyer', { batteries: 0, frk: false }), 'hold');
  assert.deepEqual(s.button({ color: 'rouge', label: 'Maintenir' }, bomb()).need, ['batteries', 'frk']);
  assert.equal(s.button({ color: 'rouge', label: 'Maintenir' }, bomb({ batteries: 1 })).action, 'tap');
  assert.deepEqual(['bleu', 'blanc', 'jaune', 'rouge'].map(s.releaseDigit), [4, 1, 5, 1]);
});

test('clavier : 27 symboles, tous dessinés, et chaque quadruplet d’une colonne donne le bon ordre', () => {
  const used = new Set(data.keypadColumns.flat());
  assert.equal(used.size, 27);
  assert.deepEqual([...used].sort(), Object.keys(glyphs).sort());
  assert.deepEqual([...used].sort(), Object.keys(data.glyphNames).sort());
  for (const col of data.keypadColumns) {
    for (let mask = 0; mask < 128; mask++) {
      const picked = col.filter((_, i) => mask & (1 << i));
      if (picked.length !== 4) continue;
      const r = s.keypad([...picked].reverse());
      assert.equal(r.columns.length, 1, picked.join());
      assert.deepEqual(r.order, picked);
    }
  }
});

test('simon : traduction selon voyelle et erreurs', () => {
  assert.deepEqual(s.simon(['rouge', 'bleu'], bomb({ vowel: true })).presses, ['bleu', 'rouge']);
  assert.deepEqual(s.simon(['rouge', 'bleu'], bomb({ vowel: false, strikes: 2 })).presses, ['jaune', 'vert']);
  assert.equal(s.simon(['rouge'], bomb()).status, 'need');
});

test('jeux de mots : 28 écrans, 28 listes cohérentes', () => {
  assert.equal(Object.keys(data.wordsDisplay).length, 28);
  const keys = Object.keys(data.wordsLists);
  assert.equal(keys.length, 28);
  for (const [key, list] of Object.entries(data.wordsLists)) {
    assert.equal(list.length, 14, key);
    assert.equal(new Set(list).size, 14, key);
    assert.ok(list.every((word) => keys.includes(word)), `mot inconnu dans ${key}`);
    assert.equal(s.wordsToPress(key).at(-1), key);
  }
});

test('memory : références aux étapes précédentes', () => {
  const history = [{ position: 2, label: 3 }, { position: 4, label: 1 }, { position: 1, label: 2 }, { position: 3, label: 4 }];
  assert.deepEqual(s.memoryRule(1, 2, history), { by: 'position', value: 2, from: 1 });
  assert.deepEqual(s.memoryRule(2, 1, history), { by: 'chiffre', value: 1, from: 2 });
  assert.deepEqual(s.memoryRule(4, 3, history), { by: 'chiffre', value: 4, from: 4 });
  assert.deepEqual(s.memoryRule(0, 1, []), { by: 'position', value: 2, from: null });
});

test('morse : décodage, recherche circulaire et saisie partielle', () => {
  assert.equal(s.decodeMorse('...-'), 'v');
  for (const [word] of data.morseWords) {
    for (let i = 0; i < word.length; i++) {
      const rotated = word.slice(i) + word.slice(0, i);
      assert.deepEqual(s.morseCandidates(rotated).map((c) => c[0]), [word], rotated);
    }
  }
  assert.ok(s.morseCandidates('', '.--.').some((c) => c[0] === 'phase'));
});

test('fils compliqués : les 16 régions du diagramme', () => {
  assert.equal(Object.keys(data.venn).length, 16);
  const full = bomb({ serialOdd: false, parallel: false, batteries: 1 });
  const wire = (red, blue, star, led) => s.complicated({ red, blue, star, led }, full);
  assert.equal(wire(false, false, false, false).cut, true); // C
  assert.equal(wire(true, true, true, true).cut, false); // N
  assert.equal(wire(true, false, false, false).cut, true); // S, série paire
  assert.equal(wire(false, true, false, true).cut, false); // P sans port parallèle
  assert.equal(wire(false, false, true, true).cut, false); // B avec une seule pile
  assert.deepEqual(s.complicated({ red: true }, bomb()).need, ['serialOdd']);
});

test('séquences de fils : compteurs cumulés', () => {
  const r = s.sequence([{ color: 'rouge', letter: 'C' }, { color: 'rouge', letter: 'C' }, { color: 'noir', letter: 'A' }]);
  assert.deepEqual(r.steps.map((x) => x.cut), [true, false, true]);
  assert.deepEqual(r.counts, { rouge: 2, bleu: 0, noir: 1 });
});

test('labyrinthes : un cercle suffit, et le chemin ne traverse aucun mur', () => {
  const circles = data.mazes.flatMap((m) => m.circles.map(String));
  assert.equal(new Set(circles).size, 18);
  data.mazes.forEach((maze, m) => {
    assert.equal(s.mazeByCircle(...maze.circles[1]), m);
    for (let a = 0; a < 36; a++) {
      for (let b = 0; b < 36; b++) {
        const from = [a % 6, Math.floor(a / 6)];
        const to = [b % 6, Math.floor(b / 6)];
        const path = s.mazePath(m, from, to);
        assert.deepEqual(path.cells[0], from);
        assert.deepEqual(path.cells.at(-1), to);
        path.moves.forEach((dir, i) => assert.ok(s.canMove(maze, ...path.cells[i], dir)));
      }
    }
  });
});

test('mot de passe : 35 mots et filtrage par colonne', () => {
  assert.equal(data.passwords.length, 35);
  assert.deepEqual(s.passwordCandidates(['K', '', '', '', '']), ['kilos']);
  assert.deepEqual(s.passwordCandidates(['f', 'il', '', '', 'r']), ['fleur']);
  assert.equal(s.passwordCandidates(['', '', '', '', '']).length, 35);
});

test('molette : chaque configuration complète donne sa position', () => {
  data.knob.forEach((config, i) => {
    assert.equal(s.knob(s.knobLights[i], true).pos, config.pos, `configuration ${i}`);
  });
  // La 2ᵉ configuration « bas » est incluse dans la 2ᵉ « haut » : il faut vérifier avant de conclure.
  const ambiguous = s.knob(s.knobLights[3]);
  assert.equal(ambiguous.status, 'more');
  assert.ok(ambiguous.check.length > 0);
});
