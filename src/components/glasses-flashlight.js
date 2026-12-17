// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): glasses-flashlight component (new file)
//
// glasses-flashlight — the small light built into the glasses (storyboard task 2-2-1, improvement
// "built-in flashlight (light toggle)"). When the room gets dark ("low light detected") it switches
// on by itself, so the glasses can still read the letter. F toggles it by hand.
// Because it sits on the camera, the beam points wherever the user looks (head-locked).
//
// Concepts: a spot light as a child of the camera (it points along -Z = where you look),
// listening to a scene event (`lighting-changed` from room-lights), updating a head-locked hint-card.
//
// Two modes:
//   mode: auto (Stage 1) — dark -> the light switches on by itself.
//   mode: ask  (Stage 2) — dark -> the glasses ASK first (head-locked `prompt` card with buttons that
//               emit `flashlight-yes` / `flashlight-no`). Yes -> light on. Light back on -> lamp off.
//               Iteration 7 (heuristic evaluation #11): when the letter's pop-up asks for light
//               itself (scene event `light-needed`), this head-locked question hides so the two
//               don't overlap. turnOn() lets the pop-up switch the light on.
// Emits `glasses-light-changed` { on } on the scene whenever the lamp turns on or off.
//
// Use:  <a-entity camera look-controls glasses-flashlight="status: #flashlight-card"> … </a-entity>
//       <a-entity camera look-controls glasses-flashlight="mode: ask; prompt: #light-prompt"> … </a-entity>
AFRAME.registerComponent('glasses-flashlight', {
  schema: {
    status: { type: 'selector' }, // optional hint-card that shows the state
    intensity: { default: 4 },
    mode: { default: 'auto', oneOf: ['auto', 'ask'] },
    prompt: { type: 'selector' }, // ask mode: the hint-card asking to turn on the glasses' light
  },

  init() {
    this.on = false;
    this.manual = false; // true once the user pressed F: then "auto" stops switching for them
    this.dark = this.el.sceneEl.getAttribute('room-lights')?.dark ?? false;

    this.lamp = document.createElement('a-entity');
    this.lamp.setAttribute('position', '0 0.03 0'); // in the frame of the glasses, above the eyes
    this.lamp.setAttribute('rotation', '-25 0 0'); // tilted down to the reading area, like a headlamp
    this.lamp.setAttribute(
      'light',
      `type: spot; intensity: 0; angle: 32; penumbra: 0.45; distance: 6; decay: 1.2; color: #fff4dc`,
    );
    this.el.appendChild(this.lamp);

    this.onLighting = (evt) => {
      this.dark = evt.detail.dark;
      if (this.data.mode === 'ask') return this.ask();
      if (!this.manual) this.set(this.dark); // auto: on when dark, off when light
      else this.render();
    };
    // ask mode: answers from the prompt's buttons (events bubble up from the card to the camera)
    this.onYes = () => {
      this.promptCard()?.hide();
      this.set(true);
    };
    this.onNo = () => this.promptCard()?.hide();
    this.onNeeded = () => this.promptCard()?.hide(); // the letter's pop-up asks instead
    this.el.sceneEl.addEventListener('light-needed', this.onNeeded);
    this.el.addEventListener('flashlight-yes', this.onYes);
    this.el.addEventListener('flashlight-no', this.onNo);
    this.onKey = (evt) => {
      if (evt.key !== 'f' && evt.key !== 'F') return;
      this.manual = true;
      this.set(!this.on);
    };
    this.el.sceneEl.addEventListener('lighting-changed', this.onLighting);
    window.addEventListener('keydown', this.onKey);
    if (this.data.mode === 'ask') this.ask();
    else this.set(this.dark);
  },

  // Light on, from another component's question (the letter's pop-up).
  turnOn() {
    this.onYes();
  },

  promptCard() {
    return this.data.prompt?.components['hint-card'];
  },

  // ask mode: dark and lamp off -> ask; room light back on -> lamp off, question gone.
  ask() {
    if (this.dark && !this.on) this.promptCard()?.show();
    if (!this.dark) {
      this.promptCard()?.hide();
      this.set(false);
    }
  },

  set(on) {
    this.on = on;
    this.lamp.setAttribute('light', 'intensity', on ? this.data.intensity : 0);
    this.el.sceneEl.emit('glasses-light-changed', { on });
    this.render();
  },

  render() {
    const card = this.data.status;
    if (!card) return;
    const keys = 'L = room light   F = flashlight';
    let title, text;
    if (this.on && this.dark) {
      title = 'Flashlight ON';
      text = `Low light detected - the glasses light up the page.\n${keys}`;
    } else if (this.on) {
      title = 'Flashlight ON (manual)';
      text = `The room is bright, the light is not needed.\n${keys}`;
    } else if (this.dark) {
      title = 'Flashlight OFF';
      text = `Too dark to read the letter!\n${keys}`;
    } else {
      title = 'Flashlight OFF';
      text = `Enough light in the room.\n${keys}`;
    }
    card.setAttribute('hint-card', { title, text, accent: this.on ? '#ffb347' : '#6b7685' });
  },

  remove() {
    this.el.sceneEl.removeEventListener('lighting-changed', this.onLighting);
    this.el.sceneEl.removeEventListener('light-needed', this.onNeeded);
    this.el.removeEventListener('flashlight-yes', this.onYes);
    this.el.removeEventListener('flashlight-no', this.onNo);
    window.removeEventListener('keydown', this.onKey);
  },
});
// End of AI-generated code
