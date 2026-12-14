// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): light-switch component (new file)
//
// light-switch — a light switch on the wall. Click it to turn the room light off or on.
// It does not change the lights itself: it flips `room-lights` on the scene, and everything
// else (the glasses asking about their light, the paper getting dark) reacts to that.
// The rocker tilts and a small LED shows the state (green = room light on).
//
// Concepts: an interactive object built from boxes, toggling another component's property,
// reacting to a scene event to keep the visuals in sync (also when L is pressed).
//
// Use:  <a-entity id="light-switch" light-switch hover-highlight position="0.9 1.25 -1.585"></a-entity>
//       (needs <a-scene room-lights="…">; the hit box gets class="interactive" automatically)
AFRAME.registerComponent('light-switch', {
  schema: {
    off: { default: false }, // how it looks at the start (Stage 1 demo shows it switched off)
  },

  init() {
    const add = (tag, attrs) => {
      const el = document.createElement(tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      this.el.appendChild(el);
      return el;
    };
    // wall plate, rocker, LED, label
    add('a-box', { width: 0.1, height: 0.14, depth: 0.012, color: '#f4f4f0' });
    this.rocker = add('a-box', {
      width: 0.05,
      height: 0.08,
      depth: 0.02,
      position: '0 0 0.012',
      color: '#e2e2dc',
    });
    this.led = add('a-circle', {
      radius: 0.006,
      position: '0 -0.055 0.0065',
      material: 'shader: flat; color: #3fdc6e',
    });
    // invisible hit box: bigger than the switch, so it is easy to hit with a ray
    add('a-box', {
      class: 'interactive',
      width: 0.18,
      height: 0.22,
      depth: 0.06,
      material: 'opacity: 0; transparent: true; depthWrite: false',
    });

    this.onClick = () => {
      const lights = this.el.sceneEl.getAttribute('room-lights');
      this.el.sceneEl.setAttribute('room-lights', 'dark', !lights.dark);
    };
    this.onLighting = (evt) => this.render(evt.detail.dark);
    this.el.addEventListener('click', this.onClick);
    this.el.sceneEl.addEventListener('lighting-changed', this.onLighting);
    this.render(this.data.off);
  },

  render(dark) {
    // up = on, down = off (as on most European switches)
    this.rocker.setAttribute('rotation', dark ? '-14 0 0' : '14 0 0');
    this.led.setAttribute('material', 'color', dark ? '#5a2a2a' : '#3fdc6e');
  },

  remove() {
    this.el.removeEventListener('click', this.onClick);
    this.el.sceneEl.removeEventListener('lighting-changed', this.onLighting);
  },
});
// End of AI-generated code
