// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): german-letter component (new file)
//
// german-letter — a sheet of A4 paper with an official German letter ("Anmeldung") printed on it.
// After the assistant has analysed it, the important parts are highlighted ON the paper,
// as in storyboard panel 2/3 (task 2-2-1): yellow = what it is, red = deadline,
// green = documents to bring, orange = consequence.
//
// Concepts: drawing on a <canvas> and using it as a texture (see utils/canvas-text.js),
// redrawing a texture when the state changes, a small animation in tick().
//
// Use:  <a-entity german-letter="highlighted: false"></a-entity>
// From JS: el.setAttribute('german-letter', 'highlighted', true)
//          el.setAttribute('german-letter', 'scanning', true)   (scan line while "AI is reading")
//          german-letter="glow: 0.03"   (paper does not light itself: needs the flashlight in the dark)
import { canvasPlane, wrapLines } from '../utils/canvas-text.js';

const A4 = { width: 0.21, height: 0.297 }; // metres
const FONT = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

// The letter, top to bottom. size in px on a 714 px wide canvas. hl = highlight group.
const BLOCKS = [
  { text: 'Bürgeramt · Meldebehörde\nMusterstraße 1 · 10115 Berlin', size: 12, color: '#6b7280', gap: 22 },
  { text: 'Herrn\nDiego Muster\nMusterstraße 12\n10115 Berlin', size: 15, gap: 14 },
  { text: 'Berlin, 05.10.2026', size: 15, align: 'right', gap: 22 },
  { text: 'Anmeldung Ihrer Wohnung', size: 23, bold: true, gap: 16, hl: 'title' },
  { text: 'Sehr geehrter Herr Muster,', size: 15, gap: 10 },
  {
    text:
      'laut unseren Unterlagen sind Sie am 01.10.2026 in die oben genannte Wohnung ' +
      'eingezogen. Nach § 17 Bundesmeldegesetz (BMG) sind Sie verpflichtet, sich innerhalb ' +
      'von zwei Wochen nach dem Einzug bei der Meldebehörde anzumelden.',
    size: 15,
    gap: 10,
  },
  { text: 'Bitte vereinbaren Sie rechtzeitig einen Termin im Bürgeramt.', size: 15, gap: 8 },
  { text: 'Frist: 15.10.2026', size: 18, bold: true, gap: 14, hl: 'deadline' },
  {
    text:
      'Bitte bringen Sie folgende Unterlagen mit:\n' +
      '•  Personalausweis oder Reisepass\n' +
      '•  Wohnungsgeberbestätigung\n' +
      '•  ausgefülltes Anmeldeformular',
    size: 15,
    gap: 14,
    hl: 'docs',
  },
  {
    text:
      'Wird die Anmeldung versäumt, kann ein Bußgeld von bis zu 1.000 € verhängt werden ' +
      '(§ 54 BMG).',
    size: 15,
    gap: 18,
    hl: 'warn',
  },
  { text: 'Mit freundlichen Grüßen\nIhr Bürgeramt', size: 15, gap: 0 },
];

const HIGHLIGHT = {
  title: { fill: 'rgba(255, 214, 0, 0.55)', stroke: null }, // highlighter pen
  deadline: { fill: 'rgba(229, 57, 53, 0.12)', stroke: '#e53935' },
  docs: { fill: 'rgba(46, 160, 67, 0.10)', stroke: '#2ea043' },
  warn: { fill: 'rgba(245, 124, 0, 0.10)', stroke: '#f57c00' },
};

AFRAME.registerComponent('german-letter', {
  schema: {
    highlighted: { default: false },
    scanning: { default: false },
    glow: { default: 0.35 }, // self-light of the paper; low = needs a lamp / the flashlight
    darkGlow: { default: 0.02 }, // self-light while the room is dark (room-lights): paper is paper
  },

  init() {
    this.paper = canvasPlane(A4.width, A4.height, { px: 3400, lit: true });
    this.el.setObject3D('mesh', this.paper.mesh);

    // Scan line: a thin glowing bar that sweeps over the page while the AI "reads" it.
    this.scan = document.createElement('a-plane');
    this.scan.setAttribute('width', A4.width * 0.96);
    this.scan.setAttribute('height', 0.006);
    this.scan.setAttribute('material', 'shader: flat; color: #4da3ff; opacity: 0.8; transparent: true');
    this.scan.setAttribute('position', '0 0 0.002');
    this.scan.setAttribute('visible', false);
    this.el.appendChild(this.scan);

    // Real paper does not glow: when the room light goes off, only a lamp makes it readable.
    this.dark = false;
    this.onLighting = (evt) => {
      this.dark = evt.detail.dark;
      this.applyGlow();
    };
    this.el.sceneEl.addEventListener('lighting-changed', this.onLighting);
  },

  applyGlow() {
    this.paper.mesh.material.emissiveIntensity = this.dark
      ? Math.min(this.data.glow, this.data.darkGlow)
      : this.data.glow;
  },

  remove() {
    this.el.sceneEl.removeEventListener('lighting-changed', this.onLighting);
  },

  update() {
    this.applyGlow();
    this.draw();
    this.scan.setAttribute('visible', this.data.scanning);
  },

  draw() {
    const { ctx, canvas } = this.paper;
    const W = canvas.width;
    const margin = 52;
    const maxWidth = W - 2 * margin;

    ctx.fillStyle = '#fbfaf6'; // paper
    ctx.fillRect(0, 0, W, canvas.height);
    ctx.textBaseline = 'top';

    let y = 46;
    for (const b of BLOCKS) {
      ctx.font = `${b.bold ? '700' : '400'} ${b.size}px ${FONT}`;
      const lines = wrapLines(ctx, b.text, maxWidth);
      const lineHeight = Math.round(b.size * 1.38);
      const blockHeight = lines.length * lineHeight;

      if (this.data.highlighted && b.hl) {
        const style = HIGHLIGHT[b.hl];
        // The title gets a highlighter stroke just behind the words, the others a box.
        const w =
          b.hl === 'title' ? Math.max(...lines.map((l) => ctx.measureText(l).width)) + 12 : maxWidth + 16;
        ctx.fillStyle = style.fill;
        ctx.fillRect(margin - 8, y - 5, w, blockHeight + 6);
        if (style.stroke) {
          ctx.strokeStyle = style.stroke;
          ctx.lineWidth = 3;
          ctx.strokeRect(margin - 8, y - 5, w, blockHeight + 6);
        }
      }

      ctx.fillStyle = b.color || '#1f2328';
      lines.forEach((line, i) => {
        const x = b.align === 'right' ? W - margin - ctx.measureText(line).width : margin;
        ctx.fillText(line, x, y + i * lineHeight);
      });
      y += blockHeight + b.gap;
    }

    // Footer
    ctx.font = `400 11px ${FONT}`;
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('Aktenzeichen: MB-2026-10417 · Seite 1 von 1', margin, canvas.height - 34);
    this.paper.redraw();
  },

  tick(time) {
    if (!this.data.scanning) return;
    const t = (time / 1200) % 1; // top -> bottom, loops
    this.scan.object3D.position.y = A4.height / 2 - 0.01 - t * (A4.height - 0.02);
  },
});
// End of AI-generated code
