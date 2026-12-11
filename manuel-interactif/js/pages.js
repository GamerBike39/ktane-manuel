// Pages « Accueil » (la bombe et le briefing) et « Annexes ».
(function () {
  const KT = window.KT;

  const CHAT = [
    ['d', 'J’ai un module avec quatre fils !'],
    ['e', 'Les couleurs, de haut en bas ?'],
    ['d', 'Rouge, bleu, rouge, jaune.'],
    ['e', 'Le numéro de série finit par quoi ?'],
    ['d', 'Par un 7.'],
    ['e', 'Coupe le troisième fil.'],
    ['d', '…Voyant vert ! On respire.'],
  ];

  const tile = (mod, solved) => `
    <li class="tile ${solved[mod.id] ? 'is-solved' : ''}">
      <a href="#/module/${mod.id}" data-tile="${mod.id}">
        <span class="tile-art">${mod.thumb()}</span>
        <span class="tile-name">${mod.title}</span>
        <span class="tile-hint">${mod.hint}</span>
      </a>
      ${mod.kind === 'solve' ? `<button type="button" class="tile-led" data-solve="${mod.id}" aria-pressed="${!!solved[mod.id]}" aria-label="${mod.title} désarmé" title="Marquer comme désarmé"></button>` : ''}
    </li>`;

  KT.pages = {
    home(solved) {
      const solve = KT.modules.filter((m) => m.kind === 'solve');
      const needy = KT.modules.filter((m) => m.kind === 'needy');
      return `
      <section class="hero">
        <img src="assets/art/hero.webp" alt="" width="1536" height="1024" fetchpriority="high">
        <div class="hero-text">
          <h1>C’est toi <em>l’expert</em>.</h1>
          <p>Ton partenaire voit la bombe, toi seul as le manuel. Demande, écoute, réponds.</p>
          <div class="row">
            <button type="button" class="btn big primary" data-scroll="bombe">Choisir un module</button>
            <button type="button" class="btn big" data-scroll="briefing">Comment on joue ?</button>
          </div>
        </div>
      </section>

      <section class="case" id="bombe">
        <h2>Qu’est-ce qu’il voit ?</h2>
        <ul class="tiles">${solve.map((m) => tile(m, solved)).join('')}</ul>
        <h2 class="needy-title">Modules demandants <small>un compte à rebours en haut ; ils reviennent</small></h2>
        <ul class="tiles">${needy.map((m) => tile(m, solved)).join('')}</ul>
      </section>

      <section class="briefing" id="briefing">
        <div class="briefing-art">
          <img src="assets/art/roles.webp" alt="Deux joueurs séparés par une cloison : l’un manipule la bombe, l’autre consulte le manuel." width="1200" height="800" loading="lazy">
          <div class="chat" aria-label="Exemple de dialogue">
            <ol>${CHAT.map(([who, text]) => `<li class="${who === 'd' ? 'from-defuser' : 'from-expert'}"><b>${who === 'd' ? 'Lui' : 'Toi'}</b>${text}</li>`).join('')}</ol>
            <button type="button" class="btn small ghost" data-chat>Pause</button>
          </div>
        </div>
        <h2>Le jeu en une minute</h2>
        <ol class="brief-steps">
          <li><b>Mettez le jeu en français.</b> Les mots de passe, le morse et les jeux de mots de ce manuel ne valent que pour la version française (code de vérification 750).</li>
          <li><b>Séparez-vous les rôles.</b> Le désamorceur regarde l’écran. Les experts ne le voient jamais.</li>
          <li><b>Relevez la fiche bombe dès le départ :</b> numéro de série, piles, ports, indicateurs. Ils sont sur les côtés.</li>
          <li><b>Désarmez chaque module</b> dans l’ordre que vous voulez. Voyant vert en haut à droite : c’est fait.</li>
          <li><b>Surveillez les erreurs.</b> La 3ᵉ fait tout sauter, et chaque erreur accélère le chrono. Sans compteur d’erreurs sur la bombe, la première suffit.</li>
        </ol>
        <h2>Pour bien vous comprendre</h2>
        <ul class="talk-tips">
          <li><b>Toujours le même sens :</b> de haut en bas, de gauche à droite.</li>
          <li><b>Faites épeler</b> les homophones : ton, tons, thon ; ver, vers, vert, verre.</li>
          <li><b>Répétez l’ordre reçu</b> avant d’agir : « je coupe le troisième, le rouge ? »</li>
          <li><b>Annoncez chaque erreur :</b> elle change les réponses du Simon.</li>
        </ul>
      </section>`;
    },

    // Fait défiler le dialogue du briefing, une réplique à la fois.
    chat(root, motion) {
      const items = [...root.querySelectorAll('.chat li')];
      const button = root.querySelector('[data-chat]');
      if (!items.length) return () => {};
      if (!motion) {
        button.hidden = true;
        return () => {};
      }
      let shown = 1;
      let paused = false;
      const paint = () => items.forEach((li, i) => li.classList.toggle('is-hidden', i >= shown));
      paint();
      const timer = setInterval(() => {
        if (paused) return;
        shown = shown > items.length + 1 ? 1 : shown + 1;
        paint();
      }, 1700);
      button.addEventListener('click', () => {
        paused = !paused;
        button.textContent = paused ? 'Lecture' : 'Pause';
      });
      return () => clearInterval(timer);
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
      const battery = (x, w, h) => `<rect x="${x + w / 2 - 6}" y="${96 - h - 6}" width="12" height="7" rx="2" fill="#c9ccd1"/><rect x="${x}" y="${96 - h}" width="${w}" height="${h}" rx="6" fill="#d9a441"/><rect x="${x}" y="${96 - h + h * 0.22}" width="${w}" height="${h * 0.56}" fill="#23262b"/>`;
      return `
      <section class="annex">
        <h1 tabindex="-1">Annexes : lire les côtés de la bombe</h1>
        <p>Trois choses à relever. Seules quelques-unes changent vos réponses : elles sont dans la fiche bombe.</p>

        <h2>A · Indicateurs</h2>
        <p>Un libellé et une petite lampe. Seuls <b>CAR</b> et <b>FRK</b> <em>allumés</em> comptent (module Bouton).</p>
        <ul class="indicators">${KT.data.indicators.map((name) => `<li class="${name === 'CAR' || name === 'FRK' ? 'is-key' : ''}"><i></i><b>${name}</b></li>`).join('')}</ul>

        <h2>B · Piles</h2>
        <p>Comptez les <b>piles</b>, pas les supports : un support de petites piles en contient deux. Utile au Bouton et aux Fils compliqués.</p>
        <div class="cards annex-cards">
          <figure class="card"><svg viewBox="0 0 160 100" aria-hidden="true">${battery(48, 24, 78)}${battery(88, 24, 78)}</svg><figcaption><b>AA</b> fines et longues (2 piles ici)</figcaption></figure>
          <figure class="card"><svg viewBox="0 0 160 100" aria-hidden="true">${battery(52, 56, 70)}</svg><figcaption><b>D</b> grosse et trapue (1 pile)</figcaption></figure>
        </div>

        <h2>C · Ports</h2>
        <p>Seul le port <b>parallèle</b> change une réponse (Fils compliqués).</p>
        <div class="cards annex-cards">${ports.map(([name, text, art]) => `<figure class="card port ${name === 'Parallèle' ? 'is-key' : ''}"><svg viewBox="0 0 160 60" aria-hidden="true">${art}</svg><figcaption><b>${name}</b> ${text}</figcaption></figure>`).join('')}</div>
      </section>`;
    },
  };
})();
