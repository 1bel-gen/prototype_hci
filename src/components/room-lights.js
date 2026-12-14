// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): room-lights component (new file)
//
// room-lights — switches the room between "day" and "evening, lights off" (storyboard task 2-2-1,
// panel 1: "It's evening and the room is dark"). Press L to toggle. ?dark=0 / ?dark=1 sets the start.
//
// Concepts: a component on the <a-scene>, keyboard input, changing other entities' lights,
// emitting an event (`lighting-changed`) that other components (glasses-flashlight) react to.
//
// Use:  <a-scene room-lights="dark: true; ambient: #ambient-light; sun: #sun-light">
import { param } from '../utils/url-params.js';

AFRAME.registerComponent('room-lights', {
  schema: {
    dark: { default: true },
    ambient: { type: 'selector' },
    sun: { type: 'selector' },
    dayColor: { type: 'color', default: '#cfd8e3' }, // background (the "sky")
    nightColor: { type: 'color', default: '#0b1020' },
  },

  init() {
    const fromUrl = param('dark');
    if (fromUrl !== null) this.el.setAttribute('room-lights', 'dark', fromUrl !== '0');
    this.onKey = (evt) => {
      if (evt.key === 'l' || evt.key === 'L') this.el.setAttribute('room-lights', 'dark', !this.data.dark);
    };
    window.addEventListener('keydown', this.onKey);
  },

  update() {
    const { dark, ambient, sun } = this.data;
    ambient?.setAttribute('light', 'intensity', dark ? 0.06 : 1.0);
    sun?.setAttribute('light', 'intensity', dark ? 0 : 0.7);
    this.el.setAttribute('background', 'color', dark ? this.data.nightColor : this.data.dayColor);
    this.el.emit('lighting-changed', { dark });
  },

  remove() {
    window.removeEventListener('keydown', this.onKey);
  },
});
// End of AI-generated code
