// Petits utilitaires d'affichage partagés par les modules.
(function () {
  const KT = window.KT;

  KT.modules = [];
  KT.register = (mod) => KT.modules.push(mod);

  KT.esc = (value) => String(value).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  KT.ordinal = (n) => (n === 1 ? '1ᵉʳ' : `${n}ᵉ`);

  KT.cap = (word) => word.charAt(0).toUpperCase() + word.slice(1);

  /* Bouton d'action : data-act appelle module.on[act](état, data-arg). */
  KT.btn = (act, arg, content, opts = {}) => {
    const { cls = '', pressed, label, disabled, kbd, key } = opts;
    const argAttr = arg === undefined || arg === null ? '' : KT.esc(arg);
    return `<button type="button" class="btn ${cls}" data-act="${act}" data-arg="${argAttr}"`
      + ` data-key="${key || `${act}:${argAttr}`}"`
      + (pressed === undefined ? '' : ` aria-pressed="${pressed}"`)
      + (label ? ` aria-label="${KT.esc(label)}"` : '')
      + (disabled ? ' disabled' : '')
      + `>${content}${kbd ? `<kbd>${kbd}</kbd>` : ''}</button>`;
  };

  KT.swatch = (color) => `<i class="swatch" style="--c:${KT.data.COLORS[color]?.hex || '#888'}"></i>`;

  KT.chip = (color, extra = '') =>
    `<span class="chip">${KT.swatch(color)}${KT.data.COLORS[color].label}${extra}</span>`;

  KT.glyph = (name, cls = '') =>
    `<svg class="glyph ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">`
    + `<path d="${KT.glyphs[name]}" fill-rule="evenodd"/></svg>`;

  const screw = (x, y) =>
    `<g class="screw"><circle cx="${x}" cy="${y}" r="6" fill="url(#g-screw)"/>`
    + `<path d="M${x - 4} ${y - 2}L${x + 4} ${y + 2}" stroke="#4a4d46" stroke-width="1.6"/></g>`;

  /* Face d'un module telle qu'on la voit sur la bombe (viewBox 300 × 300). */
  KT.face = (inner, { led = 'off', label = 'Réplique du module', needy = false } = {}) => `
    <svg class="face" viewBox="0 0 300 300" role="group" aria-label="${KT.esc(label)}">
      <rect x="2" y="2" width="296" height="296" rx="16" fill="url(#g-face)" stroke="#54584f" stroke-width="2"/>
      <rect x="9" y="9" width="282" height="282" rx="11" fill="none" stroke="#ffffff" stroke-opacity=".25"/>
      ${screw(18, 282)}${screw(282, 282)}${needy ? screw(282, 18) + screw(18, 18) : screw(18, 18)}
      ${needy ? '' : `<circle cx="272" cy="28" r="13" fill="#3c3f39"/>
      <circle class="led led-${led}" cx="272" cy="28" r="8.5"/>`}
      ${inner}
    </svg>`;

  /* Vignette 100 × 100 pour l'accueil. */
  KT.thumb = (inner, { needy = false } = {}) => `
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="98" height="98" rx="8" fill="url(#g-face)" stroke="#54584f"/>
      ${needy
    ? '<rect x="38" y="6" width="24" height="14" rx="2" fill="#14100e"/><text x="50" y="17" class="led-digits" font-size="11" text-anchor="middle">45</text>'
    : '<circle cx="89" cy="11" r="4.5" fill="#3c3f39"/>'}
      ${inner}
    </svg>`;

  /* Sons très courts, générés à la volée (aucun fichier audio). */
  let audio;
  KT.beep = (freq = 600, ms = 120, volume = 0.06) => {
    if (!KT.prefs?.sound) return;
    audio = audio || new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + ms / 1000);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + ms / 1000);
  };
})();
