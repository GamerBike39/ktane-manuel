// Coquille de l'application : état, navigation, fiche bombe, page module et démos.
(function () {
  const KT = window.KT;
  const STORE_KEY = 'ktane-notice-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  /* ---------------------------------------------------------------- État */
  const emptyBomb = () => ({
    serial: '', serialOdd: null, vowel: null, batteries: null, parallel: null, car: null, frk: null, strikes: 0,
  });
  const fresh = () => ({
    bomb: emptyBomb(),
    prefs: { mode: 'assist', motion: !matchMedia('(prefers-reduced-motion: reduce)').matches, sound: false },
    states: {},
    solved: {},
    stats: { defused: 0, exploded: 0 },
  });

  let store = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved) {
      store = { ...store, ...saved, bomb: { ...store.bomb, ...saved.bomb }, prefs: { ...store.prefs, ...saved.prefs } };
    }
  } catch { /* stockage indisponible : on repart à zéro */ }
  const save = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* ignoré */ }
  };
  KT.prefs = store.prefs;

  const view = $('#view');
  let mod = null; // module affiché
  let demo = null; // { index, playing, timer }
  let timers = [];
  let intervals = [];
  let stopChat = () => {};

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
    timers = [];
    intervals = [];
  };

  /* ------------------------------------------------------------ Contexte */
  const isManual = () => store.prefs.mode === 'manuel';

  function current() {
    if (demo) {
      const step = mod.demo[demo.index];
      return {
        state: { ...mod.initial(), ...structuredClone(step.state || {}) },
        bomb: { ...emptyBomb(), ...step.bomb },
      };
    }
    if (isManual()) return { state: mod.initial(), bomb: emptyBomb() };
    store.states[mod.id] = { ...mod.initial(), ...store.states[mod.id] };
    return { state: store.states[mod.id], bomb: store.bomb };
  }

  const context = (bomb) => ({
    bomb,
    demo: !!demo,
    manual: isManual(),
    motion: store.prefs.motion,
    after: (ms, fn) => timers.push(setTimeout(fn, ms)),
    every: (ms, fn) => intervals.push(setInterval(fn, ms)),
  });

  /* ---------------------------------------------------------- Fiche bombe */
  const BOMB_QUESTIONS = {
    serialOdd: ['Dernier chiffre du n° de série ?', [['Pair', false], ['Impair', true]]],
    vowel: ['Une voyelle dans le n° de série ?', [['Oui', true], ['Non', false]]],
    batteries: ['Combien de piles sur la bombe ?', [['0', 0], ['1', 1], ['2', 2], ['3 ou plus', 3]]],
    parallel: ['Un port parallèle ?', [['Oui', true], ['Non', false]]],
    car: ['Indicateur CAR allumé ?', [['Oui', true], ['Non', false]]],
    frk: ['Indicateur FRK allumé ?', [['Oui', true], ['Non', false]]],
  };

  function paintBomb() {
    const b = store.bomb;
    $$('.sheet [data-bomb]').forEach((el) => {
      el.setAttribute('aria-pressed', String(String(b[el.dataset.bomb]) === el.dataset.val));
    });
    $('#batteries').textContent = b.batteries === null ? '?' : b.batteries;
    if ($('#serial').value !== b.serial) $('#serial').value = b.serial;

    const yes = (v) => (v ? 'oui' : 'non');
    const facts = [
      b.serial && `Série ${b.serial}`,
      b.serialOdd !== null && (b.serialOdd ? 'impair' : 'pair'),
      b.vowel !== null && `voyelle ${yes(b.vowel)}`,
      b.batteries !== null && `${b.batteries} pile${b.batteries > 1 ? 's' : ''}`,
      b.parallel !== null && `parallèle ${yes(b.parallel)}`,
      b.car && 'CAR', b.frk && 'FRK',
      b.strikes > 0 && `${b.strikes} erreur${b.strikes > 1 ? 's' : ''}`,
    ].filter(Boolean);
    $('#sheet-summary').innerHTML = facts.length
      ? facts.map((f) => `<span>${KT.esc(f)}</span>`).join('')
      : '<em>à remplir au début de la partie</em>';
    document.body.classList.toggle('has-strikes', b.strikes > 0);
  }

  function setBomb(patch) {
    Object.assign(store.bomb, patch);
    save();
    paintBomb();
    if (mod) update();
  }

  $('#serial').addEventListener('input', (e) => {
    const serial = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    e.target.value = serial;
    const complete = serial.length === 6;
    const digits = serial.match(/\d/g);
    setBomb({
      serial,
      vowel: /[AEIOU]/.test(serial) ? true : complete ? false : null,
      serialOdd: complete && digits ? Number(digits.at(-1)) % 2 === 1 : null,
    });
  });

  /* --------------------------------------------------------- Page module */
  const moduleSkeleton = (m) => {
    const list = KT.modules;
    const i = list.indexOf(m);
    const prev = list[(i - 1 + list.length) % list.length];
    const next = list[(i + 1) % list.length];
    return `
    <article class="module-page" data-module="${m.id}">
      <header class="mod-head">
        <a class="back" href="#/">← La bombe</a>
        <h1 tabindex="-1">${m.title}</h1>
        <div class="head-actions">
          <button type="button" class="btn primary" data-demo="start">▶ Démo animée</button>
          <button type="button" class="btn ghost assist-only" data-reset-module>Effacer</button>
          ${m.kind === 'solve' ? `<button type="button" class="btn solved-btn assist-only" data-solve="${m.id}" aria-pressed="${!!store.solved[m.id]}">Désarmé</button>` : '<span class="needy-badge">Demandant</span>'}
        </div>
      </header>
      <ul class="ask" aria-label="À demander au désamorceur">${m.ask.map((q) => `<li>${q}</li>`).join('')}</ul>
      <div class="demo-bar" hidden role="region" aria-label="Démo animée">
        <span class="demo-badge">Démo</span>
        <p class="demo-say" aria-live="polite"></p>
        <div class="demo-controls">
          <button type="button" class="btn small" data-demo="prev" aria-label="Étape précédente">◀</button>
          <button type="button" class="btn small" data-demo="toggle">Pause</button>
          <button type="button" class="btn small" data-demo="next" aria-label="Étape suivante">▶</button>
          <button type="button" class="btn small ghost" data-demo="stop">Quitter</button>
        </div>
        <span class="demo-progress"><i></i></span>
      </div>
      <div class="mod-grid">
        <section class="zone-stage" aria-label="Réplique du module"></section>
        <section class="zone-controls" aria-label="Saisie"></section>
        <section class="zone-verdict" aria-label="Réponse" aria-live="polite"></section>
      </div>
      <section class="zone-extra"></section>
      <details class="rules" ${isManual() ? 'open' : ''}>
        <summary>La règle complète</summary>
        <div class="rules-body">${m.rules()}</div>
      </details>
      <nav class="prev-next" aria-label="Autres modules">
        <a href="#/module/${prev.id}">← ${prev.title}</a>
        <a href="#/module/${next.id}">${next.title} →</a>
      </nav>
    </article>`;
  };

  const needBlock = (key) => {
    const [question, options] = BOMB_QUESTIONS[key];
    return `<div class="need"><p>${question}</p><div class="row">${options.map(([label, value]) =>
      `<button type="button" class="btn big" data-bomb="${key}" data-val="${value}" data-key="need:${key}:${value}">${label}</button>`).join('')}</div></div>`;
  };

  const verdictHTML = (v) => `
    <div class="verdict tone-${v.tone}">
      ${v.kicker ? `<p class="kicker">${v.kicker}</p>` : ''}
      <p class="big-answer">${v.title}</p>
      ${v.body || ''}
      ${(v.need || []).map(needBlock).join('')}
    </div>
    ${v.trace?.length ? `<details class="trace" ${matchMedia('(min-width: 820px)').matches ? 'open' : ''}>
      <summary>Le raisonnement</summary>
      <ol>${v.trace.map((t) => `<li class="is-${t.state}">${t.text}</li>`).join('')}</ol></details>` : ''}`;

  function update(full = false) {
    const page = $('.module-page', view);
    if (!page) return;
    clearTimers();
    const focusKey = page.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const { state, bomb } = current();
    const ctx = context(bomb);

    $('.zone-stage', page).innerHTML = mod.stage(state, ctx);
    const controls = $('.zone-controls', page);
    if (full || !mod.staticControls || !controls.firstElementChild) controls.innerHTML = mod.controls(state, ctx);
    controls.inert = !!demo;
    $('.zone-verdict', page).innerHTML = verdictHTML(mod.verdict(state, ctx));
    const extra = $('.zone-extra', page);
    extra.innerHTML = mod.extra ? mod.extra(state, ctx) : '';
    extra.hidden = !extra.innerHTML;
    mod.mounted?.(page, state, ctx);

    if (focusKey && document.activeElement === document.body) {
      page.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
    }
  }

  function dispatch(act, arg, value) {
    if (demo) return;
    const handler = mod?.on[act];
    if (!handler) return;
    const { state, bomb } = current();
    handler(state, arg, context(bomb), value);
    save();
    update();
  }

  /* ---------------------------------------------------------------- Démos */
  function showDemo() {
    const page = $('.module-page', view);
    const bar = $('.demo-bar', page);
    clearTimeout(demo?.timer);
    page.classList.toggle('is-demo', !!demo);
    bar.hidden = !demo;
    update(true);
    if (!demo) return;
    const step = mod.demo[demo.index];
    const last = demo.index === mod.demo.length - 1;
    $('.demo-say', bar).textContent = step.say;
    $('[data-demo="toggle"]', bar).textContent = demo.playing && !last ? 'Pause' : last ? 'Rejouer' : 'Lecture';
    $('[data-demo="prev"]', bar).disabled = demo.index === 0;
    $('[data-demo="next"]', bar).disabled = last;
    $('.demo-progress i', bar).style.width = `${((demo.index + 1) / mod.demo.length) * 100}%`;
    if (demo.playing && !last) {
      demo.timer = setTimeout(() => { demo.index += 1; showDemo(); }, 2600 + step.say.length * 38);
    }
  }

  function demoAction(action) {
    if (action === 'start') {
      demo = { index: 0, playing: store.prefs.motion };
      showDemo();
      $('.demo-bar', view).scrollIntoView({ block: 'nearest', behavior: store.prefs.motion ? 'smooth' : 'auto' });
      return;
    }
    if (!demo) return;
    if (action === 'stop') {
      clearTimeout(demo.timer);
      demo = null;
    } else if (action === 'prev') {
      demo.index = Math.max(0, demo.index - 1);
      demo.playing = false;
    } else if (action === 'next') {
      demo.index = Math.min(mod.demo.length - 1, demo.index + 1);
      demo.playing = false;
    } else if (demo.index === mod.demo.length - 1) {
      demo = { index: 0, playing: true };
    } else {
      demo.playing = !demo.playing;
    }
    showDemo();
  }

  /* ------------------------------------------------------------ Navigation */
  let previousModule = null;

  function renderRoute() {
    clearTimers();
    clearTimeout(demo?.timer);
    stopChat();
    demo = null;
    const hash = location.hash.slice(1) || '/';
    const match = hash.match(/^\/module\/([\w-]+)/);
    const next = match ? KT.modules.find((m) => m.id === match[1]) : null;
    const leaving = mod?.id;
    mod = next || null;

    const name = mod ? 'module' : hash === '/annexes' ? 'annexes' : 'home';
    document.body.dataset.page = name;
    $$('[data-nav]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.nav === name));
    document.title = `${mod ? mod.title : name === 'annexes' ? 'Annexes' : 'Manuel de désamorçage'} · KTaNE`;

    if (mod) {
      view.innerHTML = moduleSkeleton(mod);
      update(true);
      previousModule = mod.id;
    } else if (name === 'annexes') {
      view.innerHTML = KT.pages.annexes();
    } else {
      view.innerHTML = KT.pages.home(store.solved);
      stopChat = KT.pages.chat(view, store.prefs.motion);
      const art = view.querySelector(`[data-tile="${leaving || previousModule}"] .tile-art`);
      if (art && leaving) art.style.viewTransitionName = 'module-art';
    }
  }

  function navigate() {
    const focusHeading = () => $('h1', view)?.focus({ preventScroll: true });
    const apply = () => {
      renderRoute();
      window.scrollTo(0, 0);
    };
    if (!store.prefs.motion || !document.startViewTransition) {
      apply();
      focusHeading();
      return;
    }
    const transition = document.startViewTransition(apply);
    // Une navigation rapide interrompt la transition précédente : ce n'est pas une erreur.
    transition.ready.catch(() => {});
    transition.finished.finally(focusHeading);
  }

  /* ------------------------------------------------------------ Préférences */
  function paintPrefs() {
    document.body.dataset.mode = store.prefs.mode;
    document.body.dataset.motion = store.prefs.motion ? 'on' : 'off';
    $$('[data-mode-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeSet === store.prefs.mode)));
    $$('[data-pref]').forEach((b) => b.setAttribute('aria-pressed', String(!!store.prefs[b.dataset.pref])));
  }

  /* ---------------------------------------------------------- Fin de partie */
  const dialog = $('#end');

  function endGame(outcome) {
    if (outcome === 'cancel') return dialog.close();
    if (outcome !== 'reset') store.stats[outcome] += 1;
    store.bomb = emptyBomb();
    store.states = {};
    store.solved = {};
    save();
    paintBomb();
    renderRoute();
    if (outcome === 'reset') return dialog.close();
    const result = $('.end-result', dialog);
    const won = outcome === 'defused';
    $('img', result).src = `assets/art/${won ? 'defused' : 'boom'}.webp`;
    $('h2', result).textContent = won ? 'Bombe désamorcée !' : 'Boum.';
    $('p', result).textContent = `Désamorcées : ${store.stats.defused} · Explosées : ${store.stats.exploded}`;
    $('.end-choose', dialog).hidden = true;
    result.hidden = false;
    $('button', result).focus();
  }

  /* ------------------------------------------------------------- Événements */
  const BOOLEAN = { true: true, false: false };

  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-act], [data-bomb], [data-battery], [data-solve], [data-demo], [data-reset-module], [data-mode-set], [data-pref], [data-open-end], [data-end], [data-scroll], [data-tile], [data-skip]');
    if (!target) return;
    const d = target.dataset;

    if (d.skip !== undefined) {
      e.preventDefault();
      view.focus();
    } else if (d.tile) {
      const art = $('.tile-art', target);
      if (art) art.style.viewTransitionName = 'module-art';
    } else if (d.act) {
      dispatch(d.act, d.arg);
    } else if (d.bomb) {
      if (demo && view.contains(target)) return;
      const value = d.val in BOOLEAN ? BOOLEAN[d.val] : Number(d.val);
      // Retoucher la valeur déjà choisie dans la fiche revient à « inconnu ».
      const undo = d.bomb !== 'strikes' && store.bomb[d.bomb] === value && !view.contains(target);
      setBomb({ [d.bomb]: undo ? null : value });
    } else if (d.battery) {
      const now = store.bomb.batteries;
      setBomb({ batteries: now === null ? (d.battery === '1' ? 1 : 0) : Math.min(8, Math.max(0, now + Number(d.battery))) });
    } else if (d.solve) {
      store.solved[d.solve] = !store.solved[d.solve];
      save();
      target.setAttribute('aria-pressed', String(store.solved[d.solve]));
      target.closest('.tile')?.classList.toggle('is-solved', store.solved[d.solve]);
    } else if (d.demo) {
      demoAction(d.demo);
    } else if (d.resetModule !== undefined) {
      delete store.states[mod.id];
      save();
      demo = null;
      showDemo();
    } else if (d.modeSet) {
      store.prefs.mode = d.modeSet;
      save();
      paintPrefs();
      renderRoute();
    } else if (d.pref) {
      store.prefs[d.pref] = !store.prefs[d.pref];
      save();
      paintPrefs();
      renderRoute();
    } else if (d.openEnd !== undefined) {
      $('.end-choose', dialog).hidden = false;
      $('.end-result', dialog).hidden = true;
      dialog.showModal();
    } else if (d.end) {
      endGame(d.end);
    } else if (d.scroll) {
      document.getElementById(d.scroll)?.scrollIntoView({ behavior: store.prefs.motion ? 'smooth' : 'auto', block: 'start' });
    }
  });

  view.addEventListener('input', (e) => {
    const input = e.target.closest('[data-input]');
    if (!input) return;
    const clean = input.value.toUpperCase().replace(/[^A-Z]/g, '');
    if (clean !== input.value) input.value = clean;
    dispatch(input.dataset.input, input.dataset.arg, clean);
    if (clean.length === input.maxLength) input.closest('label')?.nextElementSibling?.querySelector('input')?.focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || dialog.open) return;
    const el = e.target;

    // Les éléments SVG cliquables réagissent aussi à Entrée et Espace.
    if ((e.key === 'Enter' || e.key === ' ') && el instanceof SVGElement && el.dataset.act) {
      e.preventDefault();
      dispatch(el.dataset.act, el.dataset.arg);
      return;
    }
    if (el.matches('input, textarea, select')) return;
    if (e.key === 'Escape') {
      if (demo) demoAction('stop');
      else if (location.hash && location.hash !== '#/') location.hash = '#/';
      return;
    }
    if (!mod) return;
    if (el === document.body || el.tagName === 'H1') {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const links = $$('.prev-next a', view);
        links[e.key === 'ArrowLeft' ? 0 : 1]?.click();
        return;
      }
    }
    // Sur un bouton ou un lien, Entrée et Espace gardent leur comportement normal.
    if ((e.key === 'Enter' || e.key === ' ') && el.closest('button, a, summary, [role="button"]')) return;
    if (demo || isManual()) return;
    const { state } = current();
    const keyTarget = el.tagName === 'H1' || el === view ? { key: e.key, target: document.body } : e;
    const command = mod.key?.(keyTarget, state);
    if (command) {
      e.preventDefault();
      dispatch(command[0], command[1]);
    }
  });

  window.addEventListener('hashchange', navigate);

  /* -------------------------------------------------------------- Démarrage */
  // Large écran : fiche toujours dépliée (et non repliable). Écran étroit : repliée par défaut.
  const wide = matchMedia('(min-width: 1100px)');
  const syncSheet = () => {
    $('#sheet').open = wide.matches;
    $('#sheet summary').tabIndex = wide.matches ? -1 : 0;
  };
  wide.addEventListener('change', syncSheet);
  syncSheet();
  paintPrefs();
  paintBomb();
  renderRoute();
})();
