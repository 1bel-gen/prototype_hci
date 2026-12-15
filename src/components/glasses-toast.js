// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): glasses-toast component (new file)
//
// glasses-toast — a short notification in the glasses ("Done! It's in your calendar.",
// storyboard task 2-2-1, panel 5). HEAD-LOCKED: put it inside the camera so it is seen wherever
// the user looks (or world-locked with onTop: false, as in Stage 1). It hides itself after
// `duration` ms (auto-dismiss: fine for a confirmation that needs no action).
//
// Concepts: canvas texture (umlauts + a drawn calendar icon), a public method, a timer.
//
// Use:  <a-entity camera><a-entity id="toast" glasses-toast position="0 -0.2 -0.75"></a-entity></a-entity>
// From JS: toastEl.components['glasses-toast'].show('Done!', 'Anmeldung · Mon 12 Oct, 09:30',
//                                                 { month: 'OCT', day: '12' })
import { canvasPlane, roundRectPath } from '../utils/canvas-text.js';

const FONT = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

AFRAME.registerComponent('glasses-toast', {
  schema: {
    width: { default: 0.5 },
    height: { default: 0.12 },
    duration: { default: 5000 }, // 0 = stays until hide() is called
    // Demo (Stage 1): show this notification from the start. Empty = hidden until show().
    title: { default: '' },
    text: { default: '' }, // "\n" = new line
    accent: { type: 'color', default: '#5fd38d' },
    // AI-generated (Claude Code, Claude Opus 5.5, 2026-12-15): onTop option (not adapted)
    // true = drawn on top of everything (head-locked, in the glasses; Stage 2).
    // false = normal depth test, so a world-locked toast is hidden behind real objects (Stage 1).
    onTop: { default: true },
    // End of AI-generated code
  },

  init() {
    this.panel = canvasPlane(this.data.width, this.data.height, { px: 2000 });
    // AI-generated (Claude Code, Claude Opus 5.5, 2026-12-15): depth test only when onTop (not adapted)
    if (this.data.onTop) {
      this.panel.mesh.material.depthTest = false; // always drawn on top: it is in the glasses
      this.panel.mesh.renderOrder = 10;
    }
    // End of AI-generated code
    this.el.setObject3D('mesh', this.panel.mesh);
    this.visibleNow = false;
    this.el.setAttribute('visible', false);
    if (this.data.title) this.show(this.data.title, this.data.text.replace(/\\n/g, '\n'));
  },

  show(title, text, icon = { month: 'OCT', day: '12' }) {
    this.title = title;
    this.text = text;
    this.icon = icon;
    this.draw();
    this.visibleNow = true;
    this.el.setAttribute('visible', true);
    this.el.emit('toast-show');
    clearTimeout(this.timer);
    if (this.data.duration > 0) this.timer = setTimeout(() => this.hide(), this.data.duration);
  },

  hide() {
    clearTimeout(this.timer);
    this.visibleNow = false;
    this.el.setAttribute('visible', false);
  },

  draw() {
    const { ctx, canvas } = this.panel;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(20, 24, 31, 0.92)';
    roundRectPath(ctx, 0, 0, W, H, 34);
    ctx.fill();
    ctx.fillStyle = this.data.accent;
    roundRectPath(ctx, 14, 18, 12, H - 36, 6);
    ctx.fill();

    // calendar icon
    const x = 56;
    const y = 46;
    const s = 140;
    ctx.fillStyle = '#e8ecf3';
    roundRectPath(ctx, x, y, s, s, 14);
    ctx.fill();
    ctx.fillStyle = '#e5484d';
    ctx.fillRect(x, y + 10, s, 34);
    ctx.fillStyle = '#e8ecf3';
    ctx.fillRect(x, y, s, 12);
    ctx.font = `700 22px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(this.icon.month, x + s / 2, y + 28);
    ctx.fillStyle = '#14181f';
    ctx.font = `700 74px ${FONT}`;
    ctx.fillText(this.icon.day, x + s / 2, y + 96);
    ctx.textAlign = 'left';

    // text
    ctx.textBaseline = 'top';
    ctx.fillStyle = this.data.accent;
    ctx.font = `700 50px ${FONT}`;
    ctx.fillText(this.title, x + s + 36, 52);
    ctx.fillStyle = '#d6dbe4';
    const maxW = W - (x + s + 36) - 30;
    String(this.text)
      .split('\n')
      .forEach((line, i) => {
        let size = 34;
        do ctx.font = `400 ${size--}px ${FONT}`; // shrink until the line fits
        while (ctx.measureText(line).width > maxW && size > 20);
        ctx.fillText(line, x + s + 36, 124 + i * 44);
      });
    this.panel.redraw();
  },

  remove() {
    clearTimeout(this.timer);
  },
});
// End of AI-generated code
