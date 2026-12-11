(function () {
  const KT = window.KT;
  const NUMS = [1, 2, 3, 4];

  const instruction = (rule) => (rule.by === 'position'
    ? `Appuie sur le bouton en ${KT.ordinal(rule.value).replace('ᵉʳ', 'ʳᵉ')} position`
    : `Appuie sur le bouton marqué « ${rule.value} »`);

  const current = (s) => (s.display && s.stage < 5 ? KT.solve.memoryRule(s.stage, s.display, s.history) : null);

  function stage(s) {
    const rule = current(s);
    const buttons = NUMS.map((p) => {
      const x = 30 + (p - 1) * 52;
      const hit = rule && rule.by === 'position' && rule.value === p;
      const label = hit ? '?' : '';
      return `<g class="mem-key ${hit ? 'is-hit' : ''}">
        <rect x="${x}" y="170" width="46" height="76" rx="6" fill="#ece5cf" stroke="#5d5a4c" stroke-width="2"/>
        <text x="${x + 23}" y="220" text-anchor="middle" class="mem-label">${label}</text>
        <text x="${x + 23}" y="268" text-anchor="middle" class="face-num">${p}</text></g>`;
    }).join('');
    const tag = rule && rule.by === 'chiffre'
      ? `<g class="mem-wanted"><rect x="88" y="138" width="92" height="26" rx="13" fill="#17191c"/><text x="134" y="156" text-anchor="middle" class="face-tag">chercher « ${rule.value} »</text></g>` : '';
    const leds = [0, 1, 2, 3, 4].map((i) => `<rect x="250" y="${226 - i * 40}" width="18" height="30" rx="3" fill="${i < s.stage ? '#35d07f' : i === s.stage ? '#ffb000' : '#575b52'}"/>`).join('');
    return KT.face(`
      <rect x="44" y="30" width="180" height="104" rx="8" fill="#14100e"/>
      <text x="134" y="104" text-anchor="middle" class="led-digits" font-size="70">${s.display || '–'}</text>
      ${buttons}${tag}${leds}`, { label: 'Memory : un écran et quatre boutons numérotés', led: s.stage >= 5 ? 'on' : 'off' });
  }

  const pad = (act, selected, kbd = true) => `<div class="row numpad">${NUMS.map((n) =>
    KT.btn(act, n, String(n), { cls: 'big num-btn', pressed: selected === n, key: `${act}:${n}`, kbd: kbd ? n : undefined })).join('')}</div>`;

  KT.register({
    id: 'memory',
    title: 'Memory',
    kind: 'solve',
    hint: 'Un grand chiffre et quatre boutons numérotés',
    ask: ['Le chiffre à l’écran', 'Après chaque appui : position et chiffre du bouton'],
    thumb: () => KT.thumb(
      '<rect x="14" y="14" width="60" height="38" rx="3" fill="#14100e"/><text x="44" y="43" text-anchor="middle" class="led-digits" font-size="30">3</text>'
      + [0, 1, 2, 3].map((i) => `<rect x="${14 + i * 16}" y="62" width="13" height="24" rx="2" fill="#ece5cf" stroke="#5d5a4c"/>`).join('')
      + '<rect x="82" y="22" width="8" height="64" fill="#2b2e28"/>',
    ),
    initial: () => ({ stage: 0, display: null, history: [] }),
    stage,
    controls(s) {
      if (s.stage >= 5) return `<h2>Module désarmé 🎉</h2><div class="row">${KT.btn('restart', null, 'Recommencer', { cls: 'ghost' })}</div>`;
      const rule = current(s);
      let follow = '';
      if (rule && s.stage < 4) {
        const question = rule.by === 'position' ? 'Quel <em>chiffre</em> est écrit sur ce bouton ?' : 'À quelle <em>position</em> était ce bouton ? (1 = à gauche)';
        follow = `<div class="step follow"><h2><span class="num">B</span>${question}</h2>${pad('answer', null)}</div>`;
      } else if (rule) {
        follow = `<div class="row">${KT.btn('finish', null, 'C’est fait, module désarmé', { cls: 'primary', kbd: '⏎' })}</div>`;
      }
      return `<h2><span class="num">A</span>Étape ${s.stage + 1} : que montre l’écran ?</h2>${pad('display', s.display, !rule || s.stage === 4)}${follow}
        <div class="row">${KT.btn('restart', null, 'Erreur ! Retour à l’étape 1', { cls: 'ghost danger' })}</div>`;
    },
    verdict(s) {
      if (s.stage >= 5) return { tone: 'go', kicker: '5 / 5', title: 'La lumière doit être verte' };
      const rule = current(s);
      if (!rule) return { tone: 'idle', kicker: `Étape ${s.stage + 1} / 5`, title: 'Quel chiffre à l’écran ?' };
      const memo = rule.from ? `<p>Comme à l’étape ${rule.from} (${rule.by === 'position' ? 'même position' : 'même chiffre'}).</p>` : '';
      return {
        tone: 'go',
        kicker: `Étape ${s.stage + 1} / 5`,
        title: instruction(rule),
        body: `${memo}${s.stage < 4 ? '<p class="hint">Avant qu’il appuie, fais-lui lire la position <strong>et</strong> le chiffre.</p>' : ''}`,
      };
    },
    extra: (s) => `<h2>Ta mémoire à ta place</h2>
      <table class="history"><thead><tr><th scope="col">Étape</th>${[1, 2, 3, 4, 5].map((i) => `<th scope="col">${i}</th>`).join('')}</tr></thead>
      <tbody><tr><th scope="row">Position</th>${[0, 1, 2, 3, 4].map((i) => `<td>${s.history[i]?.position ?? ''}</td>`).join('')}</tr>
      <tr><th scope="row">Chiffre</th>${[0, 1, 2, 3, 4].map((i) => `<td>${s.history[i]?.label ?? ''}</td>`).join('')}</tr></tbody></table>`,
    on: {
      display(s, n) { s.display = Number(n); },
      answer(s, n) {
        const rule = current(s);
        if (!rule) return;
        const value = Number(n);
        s.history[s.stage] = rule.by === 'position' ? { position: rule.value, label: value } : { position: value, label: rule.value };
        s.stage += 1;
        s.display = null;
      },
      finish(s) { s.stage = 5; s.display = null; },
      restart(s) { s.stage = 0; s.display = null; s.history = []; },
    },
    // Les chiffres répondent à la question en cours : l'écran, puis le bouton appuyé.
    key(e, s) {
      if (e.key === 'Enter' && s.stage === 4 && s.display && e.target === document.body) return ['finish'];
      const n = Number(e.key);
      if (!NUMS.includes(n) || s.stage >= 5) return null;
      return s.display && s.stage < 4 ? ['answer', n] : ['display', n];
    },
    rules() {
      const say = ([type, v]) => ({
        pos: `${KT.ordinal(v).replace('ᵉʳ', 'ʳᵉ')} position`, lab: `chiffre « ${v} »`,
        posDe: `même position qu’à l’étape ${v}`, labDe: `même chiffre qu’à l’étape ${v}`,
      })[type];
      return `<p>Cinq étapes. Une erreur ramène à l’étape 1. Les positions se comptent <strong>de gauche à droite</strong>.</p>
        <div class="cards">${KT.data.memory.map((stageRules, i) => `<div class="card"><h3>Étape ${i + 1}</h3><dl class="compact">${stageRules.map((r, d) => `<div><dt>écran ${d + 1}</dt><dd>${say(r)}</dd></div>`).join('')}</dl></div>`).join('')}</div>`;
    },
    demo: [
      { say: 'L’écran affiche un chiffre. « Je vois un 3. »', state: { stage: 0, display: 3 } },
      { say: 'Étape 1, écran 3 : 3ᵉ position. On note le chiffre qui s’y trouve : disons 1.', state: { stage: 0, display: 3 } },
      { say: 'Étape 2 : « un 2 ». Même position qu’à l’étape 1, retrouvée automatiquement.', state: { stage: 1, display: 2, history: [{ position: 3, label: 1 }] } },
      { say: 'Étape 3 : « un 2 ». Même chiffre qu’à l’étape 1 : on cherche le bouton « 1 ».', state: { stage: 2, display: 2, history: [{ position: 3, label: 1 }, { position: 3, label: 4 }] } },
    ],
  });
})();
