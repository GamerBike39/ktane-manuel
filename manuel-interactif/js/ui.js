// Petits utilitaires d'affichage partagés par les modules.
(function () {
  const KT = window.KT;

  KT.modules = [];
  KT.register = (mod) => KT.modules.push(mod);

  KT.esc = (value) => String(value).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  KT.ordinal = (n) => (n === 1 ? '1er' : `${n}e`);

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

  /* Dessin d'un module à la façon de la notice : un carré tracé à la main (viewBox 300 × 300). */
  KT.face = (inner, { led = 'off', label = 'Dessin du module', needy = false } = {}) => `
    <svg class="face" viewBox="0 0 300 300" role="group" aria-label="${KT.esc(label)}">
      <g filter="url(#sketch)">
        <path class="frame" d="M8 7C80 4 188 9 293 6C296 74 291 196 295 293C214 297 104 291 6 295C3 214 9 96 8 7Z"/>
        ${needy ? '' : `<circle class="led led-${led}" cx="272" cy="28" r="11"/>`}
        ${inner}
      </g>
    </svg>`;

  /* Vignette 100 × 100 pour le sommaire. */
  KT.thumb = (inner, { needy = false } = {}) => `
    <svg class="thumb" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g filter="url(#sketch-sm)">
        <path class="frame" d="M3 3C30 2 66 4 97 2.5C98 30 96 70 98 97C70 98.5 34 96 2.5 98C1.5 70 3.5 30 3 3Z"/>
        ${needy
    ? '<rect x="38" y="6" width="24" height="14" fill="#ffffff"/><text x="50" y="17" font-size="11" text-anchor="middle">45</text>'
    : '<circle cx="89" cy="11" r="4.5" fill="#ffffff"/>'}
        ${inner}
      </g>
    </svg>`;

  /* Annotations au crayon rouge, posées directement sur le dessin. */
  const dec = (v) => Math.round(v * 10) / 10;
  const line = (d, delay = 0) => `<path class="pencil" pathLength="1" style="--d:${delay}s" d="${d}"/>`;

  KT.pencil = {
    line,
    // Un peu plus d'un tour, comme une boucle faite à main levée.
    ring(cx, cy, rx, ry = rx, delay = 0) {
      const points = [];
      for (let i = 0; i <= 44; i++) {
        const t = i / 40;
        const angle = -2.5 + t * Math.PI * 2;
        const r = 1 + 0.04 * Math.sin(t * 9) + 0.09 * (t - 0.55);
        points.push(`${dec(cx + Math.cos(angle) * rx * r)} ${dec(cy + Math.sin(angle) * ry * r)}`);
      }
      return line(`M${points.join('L')}`, delay);
    },
    // Un liseré blanc détache la croix d'un fil de la même couleur.
    cross(x, y, r, delay = 0) {
      const a = `M${x - r} ${y - r}C${x - r / 3} ${y - r / 5} ${x + r / 5} ${y + r / 3} ${x + r} ${y + r}`;
      const b = `M${x + r} ${y - r}C${x + r / 4} ${y - r / 3} ${x - r / 3} ${y + r / 4} ${x - r} ${y + r}`;
      const halo = (d) => `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" pointer-events="none"/>`;
      return halo(a) + halo(b) + line(a, delay) + line(b, delay + 0.15);
    },
    arrow(x1, y1, x2, y2, bend = 0, delay = 0) {
      const mx = (x1 + x2) / 2 - ((y2 - y1) * bend);
      const my = (y1 + y2) / 2 + ((x2 - x1) * bend);
      const angle = Math.atan2(y2 - my, x2 - mx);
      const barb = (side) => `${dec(x2 - 13 * Math.cos(angle + side))} ${dec(y2 - 13 * Math.sin(angle + side))}`;
      return line(`M${x1} ${y1}Q${dec(mx)} ${dec(my)} ${x2} ${y2}`, delay)
        + line(`M${barb(0.5)}L${x2} ${y2}L${barb(-0.5)}`, delay + 0.25);
    },
    text: (x, y, content, { size = 24, angle = -5, anchor = 'middle' } = {}) =>
      `<text class="pencil-text" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" transform="rotate(${angle} ${x} ${y})">${KT.esc(content)}</text>`,
  };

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
