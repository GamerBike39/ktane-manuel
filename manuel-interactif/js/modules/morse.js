(function () {
  const KT = window.KT;
  const { morse, morseWords } = KT.data;
  const UNIT = 230; // ms ; au plus ~2 clignotements par seconde

  const bars = (pattern) => `<span class="morse-bars">${[...pattern].map((c) => `<i class="${c === '.' ? 'dot' : 'dash'}"></i>`).join('')}</span>`;

  const analyse = (s) => {
    const letters = s.letters.join('');
    const known = !letters.includes('?');
    const candidates = known ? KT.solve.morseCandidates(letters, s.partial) : [];
    const started = letters.length > 0 || s.partial.length > 0;
    return { candidates, started, answer: started && candidates.length === 1 ? candidates[0] : null };
  };

  function stage(s, ctx) {
    const { answer, started } = analyse(s);
    // Au crayon : la lampe à regarder, puis la fréquence à régler et le bouton TX.
    let marks = '';
    if (!ctx.manual && answer) marks = KT.pencil.ring(150, 204, 90, 30) + KT.pencil.ring(150, 272, 46, 19, 0.45);
    else if (!ctx.manual && !started) marks = KT.pencil.ring(130, 66, 52, 46);
    const freq = answer ? Number(answer[1]) : null;
    const needle = freq ? 52 + ((freq - 3.5) / 0.1) * 196 : 52;
    const ticks = Array.from({ length: 11 }, (_, i) => `<path d="M${52 + i * 19.6} 138v${i % 5 ? 8 : 14}" stroke="#161616" stroke-width="2"/>`).join('');
    return KT.face(`
      <circle class="lamp" data-lamp cx="130" cy="66" r="30"/>
      <circle cx="130" cy="66" r="34" fill="none" stroke="#161616" stroke-width="7"/>
      <rect x="30" y="116" width="240" height="132" rx="8" fill="#ffffff" stroke="#161616" stroke-width="2"/>
      <path d="M52 138H248" stroke="#161616" stroke-width="2"/>${ticks}
      <rect class="needle" x="${needle - 3}" y="128" width="6" height="34" fill="#e5383b" style="transform-origin:${needle}px 145px"/>
      <rect x="72" y="180" width="156" height="48" rx="4" fill="#ffffff"/>
      <text x="150" y="213" text-anchor="middle" class="led-digits" font-size="27">${answer ? answer[1] : '3.---'} <tspan font-size="14">MHz</tspan></text>
      <path d="M62 188L40 204L62 220Z M238 188L260 204L238 220Z" fill="#161616"/>
      <rect x="116" y="258" width="68" height="28" rx="4" fill="#ffffff" stroke="#161616" stroke-width="2"/>
      <text x="150" y="278" text-anchor="middle" class="word-label">TX</text>${marks}`, { label: 'Code Morse : lampe clignotante et réglage de fréquence' });
  }

  KT.register({
    id: 'morse',
    title: 'Code Morse',
    kind: 'solve',
    hint: 'Une lampe qui clignote et une fréquence radio',
    thumb: () => KT.thumb(
      '<circle cx="42" cy="28" r="12" fill="#f7c600"/><rect x="12" y="48" width="76" height="30" rx="3" fill="#ffffff" stroke="#161616"/>'
      + '<path d="M18 55H82" stroke="#161616"/><rect x="40" y="50" width="3" height="11" fill="#e5383b"/><rect x="28" y="63" width="44" height="12" fill="#ffffff"/>',
    ),
    initial: () => ({ letters: [], partial: '', preview: null }),
    stage,
    controls(s) {
      const { candidates, started } = analyse(s);
      const names = candidates.map((c) => c[0]);
      return `
        <h2>Tape ce qu’il dicte</h2>
        <div class="row morse-pad">
          ${KT.btn('tap', '.', '<i class="dot"></i>Court', { cls: 'big', kbd: 'P' })}
          ${KT.btn('tap', '-', '<i class="dash"></i>Long', { cls: 'big', kbd: 'T' })}
          ${KT.btn('undo', null, '⌫', { cls: 'ghost', label: 'Effacer le dernier signe', disabled: !started })}
          ${KT.btn('commit', null, 'Pause (lettre finie)', { cls: 'big primary', disabled: !s.partial, kbd: '␣' })}
        </div>
        <div class="tape" aria-live="polite">
          ${s.letters.map((l, i) => `<span class="tape-letter"><b>${l}</b>${bars(s.partials?.[i] || morse[l] || '')}</span>`).join('')}
          ${s.partial ? `<span class="tape-letter is-current"><b>${KT.solve.decodeMorse(s.partial) || '?'}</b>${bars(s.partial)}</span>` : ''}
          ${started ? '' : '<span class="hint">Commencez à n’importe quelle lettre.</span>'}
        </div>
        <h2>Mots possibles <small>touche un mot pour le voir clignoter</small></h2>
        <div class="morse-words">${morseWords.map(([w, f]) => KT.btn('preview', w, `<b>${w}</b><span>${f}</span>`, {
    cls: `morse-word ${started && !names.includes(w) ? 'is-dim' : ''}`, pressed: s.preview === w,
  })).join('')}</div>`;
    },
    verdict(s) {
      const { candidates, started, answer } = analyse(s);
      if (answer) {
        return { tone: 'go', kicker: `Mot : ${answer[0]}`, title: `Règle sur <span class="digit">${answer[1]}</span> MHz`, body: '<p>Puis appuie sur <strong>TX</strong>.</p>' };
      }
      if (started && !candidates.length) return { tone: 'stop', kicker: 'Aucun mot', title: 'Une lettre est fausse', body: '<p>Efface et reprends après la prochaine longue pause.</p>' };
      return { tone: 'idle', kicker: 'En écoute', title: started ? `${candidates.length} mots possibles` : 'Court ou long ?' };
    },
    extra: () => `<h2>Alphabet morse</h2><div class="alphabet">${Object.entries(morse).map(([l, p]) => `<span><b>${l.toUpperCase()}</b>${bars(p)}</span>`).join('')}</div>`,
    on: {
      tap(s, sign) { s.partial += sign; s.preview = null; KT.beep(640, sign === '.' ? 90 : 260); },
      commit(s) {
        if (!s.partial) return;
        s.letters.push(KT.solve.decodeMorse(s.partial) || '?');
        s.partials = [...(s.partials || []).slice(0, s.letters.length - 1), s.partial];
        s.partial = '';
      },
      undo(s) {
        if (s.partial) s.partial = s.partial.slice(0, -1);
        else { s.letters.pop(); s.partials?.pop(); }
      },
      preview(s, w) { s.preview = s.preview === w ? null : w; },
    },
    key(e) {
      const k = e.key.toLowerCase();
      if (k === 'p' || k === '.') return ['tap', '.'];
      if (k === 't' || k === '-') return ['tap', '-'];
      if (k === ' ' && e.target === document.body) return ['commit'];
      if (k === 'backspace') return ['undo'];
      return null;
    },
    // La lampe émet le mot trouvé (ou le mot touché) pour vérifier à l'oreille et à l'œil.
    mounted(root, s, ctx) {
      const word = s.preview || analyse(s).answer?.[0];
      if (!word || !ctx.motion) return;
      const lamp = root.querySelector('[data-lamp]');
      const loop = () => {
        let t = UNIT * 2;
        for (const letter of word) {
          for (const sign of morse[letter]) {
            const length = sign === '.' ? UNIT : UNIT * 3;
            ctx.after(t, () => { lamp.classList.add('is-on'); if (s.preview) KT.beep(640, length); });
            ctx.after(t + length, () => lamp.classList.remove('is-on'));
            t += length + UNIT;
          }
          t += UNIT * 2;
        }
        ctx.after(t + UNIT * 5, loop);
      };
      loop();
    },
    rules: () => `<p>La lampe épelle un mot. <strong>Clignotement court = point, long = tiret.</strong> Une pause sépare les lettres, une longue pause précède la répétition. Réglez la fréquence du mot puis appuyez sur TX.</p>
      <div class="scroll"><table><thead><tr><th scope="col">Mot</th><th scope="col">Fréquence</th></tr></thead><tbody>${morseWords.map(([w, f]) => `<tr><td>${w}</td><td>${f} MHz</td></tr>`).join('')}</tbody></table></div>`,
    demo: [
      { say: 'Une lampe clignote. Il dicte : « long, court, long, court… pause. » C’est un C.', state: { letters: ['c'], partials: ['-.-.'], partial: '' } },
      { say: '« Quatre courts… pause. » H. Plusieurs mots commencent par CH.', state: { letters: ['c', 'h'], partials: ['-.-.', '....'], partial: '' } },
      { say: '« Court, long. » A. Il reste champ et chaud.', state: { letters: ['c', 'h', 'a'], partials: ['-.-.', '....', '.-'], partial: '' } },
      { say: '« Long, long… » M ! Un seul mot : champ, 3.545 MHz.', state: { letters: ['c', 'h', 'a', 'm'], partials: ['-.-.', '....', '.-', '--'], partial: '' } },
    ],
  });
})();
