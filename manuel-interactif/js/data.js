// Données de la notice « Manuel de désamorçage de bombe », version 1-fr (code de vérification 750).
(function (root) {
  const COLORS = {
    rouge: { label: 'Rouge', hex: '#e5383b' },
    blanc: { label: 'Blanc', hex: '#f4f3ec' },
    bleu: { label: 'Bleu', hex: '#2f6fed' },
    jaune: { label: 'Jaune', hex: '#f7c600' },
    noir: { label: 'Noir', hex: '#17191c' },
    vert: { label: 'Vert', hex: '#1fae5b' },
  };

  const keypadColumns = [
    ['qtail', 'at', 'lambda', 'zigzag', 'squid', 'curlyh', 'revc'],
    ['euro', 'qtail', 'revc', 'loop', 'staro', 'curlyh', 'question'],
    ['copyright', 'pumpkin', 'loop', 'doublek', 'half3', 'lambda', 'staro'],
    ['six', 'pilcrow', 'bt', 'squid', 'doublek', 'question', 'smiley'],
    ['psi', 'smiley', 'bt', 'cdot', 'pilcrow', 'three', 'starf'],
    ['six', 'euro', 'hash', 'ae', 'psi', 'nhat', 'omega'],
  ];

  // Surnoms pratiques pour se comprendre à l'oral (ajout de cette version web).
  const glyphNames = {
    qtail: 'sucette', at: 'A à pied', lambda: 'lambda barré', zigzag: 'éclair', squid: 'H à triangle',
    curlyh: 'H bouclé', revc: 'C inversé à point', euro: 'E inversé à tréma', loop: 'double boucle',
    staro: 'étoile vide', question: '¿ à l’envers', copyright: 'copyright', pumpkin: 'W à apostrophe',
    doublek: 'X à queue', half3: '3 à queue', six: 'six', pilcrow: 'paragraphe ¶', bt: 'b barré',
    smiley: 'smiley', psi: 'trident', cdot: 'C à point', three: '3 à cornes', starf: 'étoile pleine',
    hash: 'dièse penché', ae: 'a-e collés', nhat: 'N à chapeau', omega: 'oméga',
  };

  // Positions : 0 haut-gauche, 1 haut-droite, 2 milieu-gauche, 3 milieu-droite, 4 bas-gauche, 5 bas-droite.
  const wordsDisplay = {
    'OUI': 2, 'PREMIER': 1, 'VERRE': 5, 'OK': 1, 'MOTS': 5, 'RIEN': 2,
    '': 4, 'VIDE': 3, 'NON': 5, 'MOT': 2, 'MAUX': 5, 'BOUGE': 3,
    'ROUGE': 3, 'AU': 4, 'EAU': 4, 'ATTENDS': 5, 'TES': 3, "T'ES": 5,
    'TON': 3, 'TONS': 3, 'THON': 0, 'TU ES': 5, 'HAUT': 4, 'VERS': 3,
    'VERT': 2, "C'EST": 5, 'C': 1, 'VER': 5,
  };

  const list = (s) => s.split(', ');
  const wordsLists = {
    'PRÊT': list('OUI, E, EUX, MILIEU, GAUCHE, APPUIE, DROITE, VIDE, PRÊT, NON, PREMIER, EUHHH, RIEN, ATTENDS'),
    'PREMIER': list('GAUCHE, E, OUI, MILIEU, NON, DROITE, RIEN, EUHHH, ATTENDS, PRÊT, VIDE, EUX, APPUIE, PREMIER'),
    'NON': list('VIDE, EUHHH, ATTENDS, PREMIER, EUX, PRÊT, DROITE, OUI, RIEN, GAUCHE, APPUIE, E, NON, MILIEU'),
    'VIDE': list('ATTENDS, DROITE, E, MILIEU, VIDE, APPUIE, PRÊT, RIEN, NON, EUX, GAUCHE, EUHHH, OUI, PREMIER'),
    'RIEN': list('EUHHH, DROITE, E, MILIEU, OUI, VIDE, NON, APPUIE, GAUCHE, EUX, ATTENDS, PREMIER, RIEN, PRÊT'),
    'OUI': list('E, DROITE, EUHHH, MILIEU, PREMIER, EUX, APPUIE, PRÊT, RIEN, OUI, GAUCHE, VIDE, NON, ATTENDS'),
    'EUX': list('EUHHH, EUX, GAUCHE, RIEN, PRÊT, VIDE, MILIEU, NON, E, PREMIER, ATTENDS, OUI, APPUIE, DROITE'),
    'EUHHH': list('PRÊT, RIEN, GAUCHE, EUX, E, OUI, DROITE, NON, APPUIE, VIDE, EUHHH, MILIEU, ATTENDS, PREMIER'),
    'GAUCHE': list('DROITE, GAUCHE, PREMIER, NON, MILIEU, OUI, VIDE, EUX, EUHHH, ATTENDS, APPUIE, PRÊT, E, RIEN'),
    'DROITE': list('OUI, RIEN, PRÊT, APPUIE, NON, ATTENDS, EUX, DROITE, MILIEU, GAUCHE, EUHHH, VIDE, E, PREMIER'),
    'MILIEU': list('VIDE, PRÊT, E, EUX, RIEN, APPUIE, NON, ATTENDS, GAUCHE, MILIEU, DROITE, PREMIER, EUHHH, OUI'),
    'E': list('MILIEU, NON, PREMIER, OUI, EUHHH, RIEN, ATTENDS, E, GAUCHE, PRÊT, VIDE, APPUIE, EUX, DROITE'),
    'ATTENDS': list('EUHHH, NON, VIDE, E, OUI, GAUCHE, PREMIER, APPUIE, EUX, ATTENDS, RIEN, PRÊT, DROITE, MILIEU'),
    'APPUIE': list('DROITE, MILIEU, OUI, PRÊT, APPUIE, E, RIEN, EUHHH, VIDE, GAUCHE, PREMIER, EUX, NON, ATTENDS'),
    'TOI': list('OK, THON, TON, TONS, SUIVANT, AVANT, T\'ES, MAINTIENS, QUOI ?, TOI, QUOI, COMME, FAIT, TES'),
    'THON': list('TON, SUIVANT, COMME, AVANT, QUOI ?, FAIT, QUOI, MAINTIENS, TOI, TES, TONS, OK, T\'ES, THON'),
    'TON': list('QUOI, THON, AVANT, TON, SUIVANT, T\'ES, OK, TES, TONS, TOI, QUOI ?, MAINTIENS, COMME, FAIT'),
    'TONS': list('TOI, TONS, T\'ES, SUIVANT, QUOI, THON, TES, TON, QUOI ?, AVANT, OK, FAIT, COMME, MAINTIENS'),
    "T'ES": list('FAIT, TES, T\'ES, AVANT, QUOI ?, OK, TON, MAINTIENS, TONS, COMME, SUIVANT, QUOI, THON, TOI'),
    'TES': list('AVANT, OK, SUIVANT, QUOI ?, TONS, T\'ES, QUOI, FAIT, TES, TOI, COMME, MAINTIENS, THON, TON'),
    'AVANT': list('AVANT, TON, THON, TOI, FAIT, MAINTIENS, QUOI, SUIVANT, OK, COMME, TONS, T\'ES, TES, QUOI ?'),
    'QUOI': list('T\'ES, TES, THON, TONS, SUIVANT, QUOI, FAIT, TOI, AVANT, COMME, TON, OK, MAINTIENS, QUOI ?'),
    'QUOI ?': list('TOI, MAINTIENS, TONS, TON, TES, FAIT, QUOI, COMME, THON, AVANT, T\'ES, SUIVANT, QUOI ?, OK'),
    'FAIT': list('OK, AVANT, SUIVANT, QUOI ?, TON, T\'ES, TONS, MAINTIENS, COMME, TOI, TES, THON, QUOI, FAIT'),
    'SUIVANT': list('QUOI ?, AVANT, QUOI, TON, MAINTIENS, OK, SUIVANT, COMME, FAIT, THON, T\'ES, TONS, TES, TOI'),
    'MAINTIENS': list('THON, TES, FAIT, QUOI, TOI, T\'ES, OK, QUOI ?, TONS, SUIVANT, MAINTIENS, AVANT, TON, COMME'),
    'OK': list('THON, FAIT, COMME, TONS, TOI, MAINTIENS, AVANT, T\'ES, OK, TES, QUOI ?, SUIVANT, TON, QUOI'),
    'COMME': list('TONS, SUIVANT, TES, T\'ES, MAINTIENS, FAIT, QUOI, QUOI ?, AVANT, TOI, COMME, OK, THON, TON'),
  };

  const morse = {
    a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---',
    k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-',
    u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
  };

  const morseWords = [
    ['vitre', '3.505'], ['ville', '3.515'], ['chose', '3.522'], ['signe', '3.532'],
    ['linge', '3.535'], ['ligne', '3.542'], ['champ', '3.545'], ['litre', '3.552'],
    ['phase', '3.555'], ['chaud', '3.565'], ['bille', '3.572'], ['balle', '3.575'],
    ['singe', '3.582'], ['plume', '3.592'], ['pluie', '3.595'], ['salle', '3.600'],
  ];

  const passwords = (
    'abats abime abois adieu delta dense devin divin drame droit envol envie envoi erres essai ' +
    'fleur finit fiole kilos litre livre masse match matin mauve poser ports poule salir taire ' +
    'tarif tasse valve vanne vente'
  ).split(' ');

  // Fils compliqués : clé = rouge, bleu, étoile, lumière (1/0).
  const venn = {
    '0000': 'C', '0001': 'N', '0010': 'C', '0011': 'B',
    '0100': 'S', '0101': 'P', '0110': 'N', '0111': 'P',
    '1000': 'S', '1001': 'B', '1010': 'C', '1011': 'B',
    '1100': 'S', '1101': 'S', '1110': 'P', '1111': 'N',
  };

  // Séquences de fils : lettres à couper à la n-ième apparition de chaque couleur.
  const sequences = {
    rouge: ['C', 'B', 'A', 'AC', 'B', 'AC', 'ABC', 'AB', 'B'],
    bleu: ['B', 'AC', 'B', 'A', 'B', 'BC', 'C', 'AC', 'A'],
    noir: ['ABC', 'AC', 'B', 'AC', 'B', 'BC', 'AB', 'C', 'C'],
  };

  const simon = {
    voyelle: [
      { rouge: 'bleu', bleu: 'rouge', vert: 'jaune', jaune: 'vert' },
      { rouge: 'jaune', bleu: 'vert', vert: 'bleu', jaune: 'rouge' },
      { rouge: 'vert', bleu: 'rouge', vert: 'jaune', jaune: 'bleu' },
    ],
    sans: [
      { rouge: 'bleu', bleu: 'jaune', vert: 'vert', jaune: 'rouge' },
      { rouge: 'rouge', bleu: 'bleu', vert: 'jaune', jaune: 'vert' },
      { rouge: 'jaune', bleu: 'vert', vert: 'bleu', jaune: 'rouge' },
    ],
  };

  // Memory : [type, valeur]. pos = position, lab = chiffre affiché, posDe / labDe = comme à l'étape n.
  const memory = [
    [['pos', 2], ['pos', 2], ['pos', 3], ['pos', 4]],
    [['lab', 4], ['posDe', 1], ['pos', 1], ['posDe', 1]],
    [['labDe', 2], ['labDe', 1], ['pos', 3], ['lab', 4]],
    [['posDe', 1], ['pos', 1], ['posDe', 2], ['posDe', 2]],
    [['labDe', 1], ['labDe', 2], ['labDe', 4], ['labDe', 3]],
  ];

  // Molette : deux rangées de six lumières (x = allumée).
  const knob = [
    { pos: 'haut', rows: ['..x.xx', 'xxxx.x'] },
    { pos: 'haut', rows: ['x.x.x.', '.xx.xx'] },
    { pos: 'bas', rows: ['.xx..x', 'xxxx.x'] },
    { pos: 'bas', rows: ['x.x.x.', '.x...x'] },
    { pos: 'gauche', rows: ['....x.', 'x..xxx'] },
    { pos: 'gauche', rows: ['....x.', '...xx.'] },
    { pos: 'droite', rows: ['x.xxxx', 'xxx.x.'] },
    { pos: 'droite', rows: ['x.xx..', 'xxx.x.'] },
  ];

  // Labyrinthes (lus pixel par pixel sur la page 15). right[l][c] = mur entre la case c et c+1 de la ligne l ;
  // down[l][c] = mur entre la ligne l et l+1 à la colonne c. Cercles au format [colonne, ligne].
  const mazes = [
    { circles: [[0, 1], [5, 2]], right: ['00100', '10100', '10100', '10010', '00101', '01010'], down: ['010011', '001110', '010010', '011110', '010010'] },
    { circles: [[4, 1], [1, 3]], right: ['00100', '01010', '10100', '01011', '11101', '10100'], down: ['101001', '010110', '001010', '010100', '000010'] },
    { circles: [[3, 3], [5, 3]], right: ['00110', '11101', '01101', '11111', '10111', '00010'], down: ['010000', '100110', '000000', '000000', '011000'] },
    { circles: [[0, 0], [0, 3]], right: ['01000', '11000', '10101', '10000', '00001', '00101'], down: ['001110', '000110', '011010', '011110', '011100'] },
    { circles: [[4, 2], [3, 5]], right: ['00000', '00001', '01010', '10011', '10001', '10000'], down: ['111100', '011011', '001100', '011010', '001110'] },
    { circles: [[4, 0], [2, 4]], right: ['10100', '11101', '01110', '01011', '01110', '00010'], down: ['000100', '000010', '011001', '100000', '011010'] },
    { circles: [[1, 0], [1, 5]], right: ['00010', '10101', '01010', '01001', '11001', '00000'], down: ['011000', '001110', '110101', '000110', '011100'] },
    { circles: [[3, 0], [2, 3]], right: ['10010', '00101', '10001', '10100', '11000', '00000'], down: ['001000', '011110', '001100', '010111', '001111'] },
    { circles: [[2, 1], [0, 4]], right: ['10000', '11011', '00101', '11010', '11101', '01010'], down: ['001100', '000100', '011010', '000110', '000001'] },
  ];

  const indicators = ['SND', 'CLR', 'CAR', 'IND', 'FRQ', 'SIG', 'NSA', 'MSA', 'TRN', 'BOB', 'FRK'];

  const data = {
    COLORS, keypadColumns, glyphNames, wordsDisplay, wordsLists, morse, morseWords,
    passwords, venn, sequences, simon, memory, knob, mazes, indicators,
  };
  (root.KT = root.KT || {}).data = data;
  if (typeof module !== 'undefined') module.exports = data;
})(typeof window !== 'undefined' ? window : globalThis);
