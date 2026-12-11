// Pages hors module : le sommaire, « Avant de jouer » et les annexes.
(function () {
  const KT = window.KT;

  const SCRIPT = [
    ['d', 'J’ai un module avec quatre fils !'],
    ['e', 'Les couleurs, de haut en bas ?'],
    ['d', 'Rouge, bleu, rouge, jaune.'],
    ['e', 'Le numéro de série finit par quoi ?'],
    ['d', 'Par un 7.'],
    ['e', 'Coupe le troisième fil.'],
  ];

  const tile = (mod, solved) => `
    <li class="tile ${solved[mod.id] ? 'is-solved' : ''}">
      <a href="#/module/${mod.id}" data-tile="${mod.id}" title="${mod.hint}">
        <span class="tile-art">${mod.thumb()}</span>
        <span class="tile-name">${mod.title}</span>
      </a>
      ${mod.kind === 'solve' ? `<button type="button" class="tile-led" data-solve="${mod.id}" aria-pressed="${!!solved[mod.id]}" aria-label="${mod.title} désarmé" title="Marquer comme désarmé"></button>` : ''}
    </li>`;

  KT.pages = {
    // Le sommaire va droit au but : reconnaître le module à son dessin.
    home(solved) {
      const solve = KT.modules.filter((m) => m.kind === 'solve');
      const needy = KT.modules.filter((m) => m.kind === 'needy');
      return `
      <section class="toc">
        <h1 tabindex="-1">Qu’est-ce qu’il voit ?</h1>
        <ul class="tiles">${solve.map((m) => tile(m, solved)).join('')}</ul>
        <h2>Modules demandants <small>avec un compte à rebours, ils reviennent</small></h2>
        <ul class="tiles">${needy.map((m) => tile(m, solved)).join('')}</ul>
        <div class="toc-foot">
          <button type="button" class="btn" data-open-end>Nouvelle bombe</button>
          <a href="#/guide">Première partie ? Avant de jouer</a>
        </div>
      </section>`;
    },

    guide() {
      return `
      <section class="page">
        <h1 tabindex="-1">Avant de jouer</h1>
        <p>Ton partenaire voit la bombe, toi seul as la notice. Demande, écoute, réponds.</p>

        <h2>Le jeu en une minute</h2>
        <ol>
          <li>Mettez le jeu <b>en français</b> : les mots de passe, le morse et les jeux de mots de cette notice ne valent que pour la version française (code de vérification 750).</li>
          <li>Séparez-vous les rôles. Le désamorceur regarde l’écran, les experts ne le voient jamais.</li>
          <li>Relevez la fiche bombe dès le départ : numéro de série, piles, ports, indicateurs. Ils sont sur les côtés.</li>
          <li>Désarmez les modules dans l’ordre que vous voulez. Voyant vert en haut à droite : c’est fait.</li>
          <li>Surveillez les erreurs. La 3e fait tout sauter et chaque erreur accélère le chrono. Sans compteur d’erreurs sur la bombe, la première suffit.</li>
        </ol>

        <h2>Pour bien vous comprendre</h2>
        <ul>
          <li>Toujours le même sens : de haut en bas, de gauche à droite.</li>
          <li>Faites épeler les homophones : ton, tons, thon ; ver, vers, vert, verre.</li>
          <li>Répétez l’ordre reçu avant d’agir : « je coupe le troisième, le rouge ? »</li>
          <li>Annoncez chaque erreur : elle change les réponses du Simon.</li>
        </ul>

        <h2>À quoi ça ressemble</h2>
        <ol class="script">${SCRIPT.map(([who, text]) => `<li class="${who === 'd' ? 'from-defuser' : 'from-expert'}"><b>${who === 'd' ? 'Lui' : 'Toi'}</b>${text}</li>`).join('')}</ol>

        <h2>S’entraîner : un exemple joué par module</h2>
        <ul class="examples">${KT.modules.map((m) => `<li><a class="btn" href="#/module/${m.id}/exemple">${m.title}</a></li>`).join('')}</ul>
      </section>`;
    },

    annexes() {
      const screwHole = (x) => `<circle cx="${x}" cy="30" r="5"/>`;
      const pins = (x, y, count, gap, shape) => Array.from({ length: count }, (_, i) => shape(x + i * gap, y)).join('');
      const round = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" class="pin"/>`;
      const square = (x, y) => `<rect x="${x - 2.4}" y="${y - 2.4}" width="4.8" height="4.8" class="pin"/>`;
      const slot = (x, y) => `<rect x="${x - 4}" y="${y - 3}" width="8" height="6" rx="2" class="pin"/>`;
      const ports = [
        ['DVI-D', 'Large, une grille de petits carrés et un trait isolé.', `${screwHole(12)}<path d="M24 12H136L130 48H30Z"/>${pins(45, 22, 8, 7.5, square)}${pins(45, 30, 8, 7.5, square)}${pins(45, 38, 8, 7.5, square)}<path d="M109 20v20M116 30h14"/>${screwHole(148)}`],
        ['Parallèle', 'Le plus long : deux rangées d’une douzaine de broches.', `${screwHole(8)}<path d="M18 14H142L132 46H28Z"/>${pins(32, 24, 13, 8, round)}${pins(36, 36, 12, 8, round)}${screwHole(152)}`],
        ['PS/2', 'Rond, six broches et un détrompeur.', `<circle cx="80" cy="30" r="25"/><circle cx="80" cy="30" r="18"/>${round(70, 28)}${round(90, 28)}${round(72, 38)}${round(88, 38)}${round(74, 19)}${round(86, 19)}<rect x="76" y="27" width="8" height="9" class="pin"/>`],
        ['RJ-45', 'La prise réseau : carrée avec une encoche.', '<path d="M60 8H100V52H60Z"/><path d="M66 14H94V42H86V36H74V42H66Z" class="pin"/>'],
        ['Série', 'Comme le parallèle en court : 5 broches sur 4.', `${screwHole(32)}<path d="M44 14H116L108 46H52Z"/>${pins(56, 24, 5, 12, slot)}${pins(62, 36, 4, 12, slot)}${screwHole(128)}`],
        ['Stéréo RCA', 'Deux prises rondes superposées.', '<circle cx="80" cy="16" r="13" class="rca-a"/><circle cx="80" cy="16" r="5" class="pin"/><circle cx="80" cy="44" r="13" class="rca-b"/><circle cx="80" cy="44" r="5" class="pin"/>'],
      ];
      const battery = (x, w, h) => `<g fill="#ffffff" stroke="#17171a" stroke-width="2"><rect x="${x + w / 2 - 6}" y="${96 - h - 6}" width="12" height="7"/><rect x="${x}" y="${96 - h}" width="${w}" height="${h}" rx="5"/></g><rect x="${x}" y="${96 - h + h * 0.22}" width="${w}" height="${h * 0.56}" fill="#17171a"/>`;
      return `
      <section class="page">
        <h1 tabindex="-1">Annexes : les côtés de la bombe</h1>

        <h2>A. Indicateurs</h2>
        <p>Un libellé et une petite lampe. Seuls <b>CAR</b> et <b>FRK</b> allumés comptent (Bouton).</p>
        <ul class="indicators">${KT.data.indicators.map((name) => `<li class="${name === 'CAR' || name === 'FRK' ? 'is-key' : ''}"><i></i><b>${name}</b></li>`).join('')}</ul>

        <h2>B. Piles</h2>
        <p>Comptez les piles, pas les supports : un support de petites piles en contient deux (Bouton, Fils compliqués).</p>
        <div class="cards annex-cards">
          <figure class="card"><svg viewBox="0 0 160 100" aria-hidden="true">${battery(48, 24, 78)}${battery(88, 24, 78)}</svg><figcaption><b>AA</b> fines et longues (2 piles ici)</figcaption></figure>
          <figure class="card"><svg viewBox="0 0 160 100" aria-hidden="true">${battery(52, 56, 70)}</svg><figcaption><b>D</b> grosse et trapue (1 pile)</figcaption></figure>
        </div>

        <h2>C. Ports</h2>
        <p>Seul le port <b>parallèle</b> change une réponse (Fils compliqués).</p>
        <div class="cards annex-cards">${ports.map(([name, text, art]) => `<figure class="card port ${name === 'Parallèle' ? 'is-key' : ''}"><svg viewBox="0 0 160 60" aria-hidden="true">${art}</svg><figcaption><b>${name}</b> ${text}</figcaption></figure>`).join('')}</div>
      </section>`;
    },
  };
})();
