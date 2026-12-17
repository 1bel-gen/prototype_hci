// AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): doc-assistant component (new file)
//
// doc-assistant — the core interaction of BureaucracyLens (storyboard panels 2 + 3, task 2-2-1):
// the user looks at a German letter and selects it, the glasses offer help, the user picks a
// language, the "AI" reads the page and shows a SUMMARY (key points, deadline, documents to bring,
// "anything sketchy?") and the full TRANSLATION. The result is "saved on the glasses".
// AI output is MOCKED: fixed texts below (allowed by the deliverable brief).
//
// State machine:
//   idle --click letter--> offer --English/Spanish--> processing --(delay)--> summary <--> translation
//   Clicking the letter again later re-opens the saved result (no second analysis).
// Calendar (storyboard panel 5), only if the letter HAS a deadline: the Summary offers a
//   REMINDER to book the appointment (not a booked appointment).  Yes -> head-locked notification
//   "Reminder set."  No -> not asked again.   calendar: ask -> added | declined
// Iteration 7 (heuristic evaluation, docs/HEURISTIC_EVALUATION.md):
//   - the language can be switched at any time after the analysis (#doc-lang-switch, finding #2);
//   - the body area follows the card size and the text is bigger (finding #3);
//   - clicking / gazing at the letter while the pop-up is open does nothing; only X closes it,
//     so reading the paper in gaze mode no longer closes the pop-up (finding #4);
//   - in a dark room the glasses can't read the letter: the pop-up asks to turn on the glasses'
//     light (Light on / Not now) and starts the analysis once there is light (state "dark", #11).
//
// Concepts: same pattern as kettle-assistant (custom events from hint-buttons, timers cleaned up
// in remove(), the assistant reports back even if the card was closed) + a canvas for rich text.
//
// Use (see stage-2/index.html):
//   <a-entity id="letter" doc-assistant="hint: #doc-hint; letter: #letter-sheet; toast: #toast">
//     <a-entity id="doc-hint" hint-card="..." visible="false"> …buttons with the ids below… </a-entity>
//   </a-entity>
import { canvasPlane, drawWrapped, roundRectPath } from '../utils/canvas-text.js';

const FONT = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
// The canvas area inside the card follows the card's size (metres): below the title row, above
// the two button rows at the bottom (calendar Yes / No, then tabs or languages).
const BODY_TOP = 0.075; // gap from the card's top edge
const BODY_BOTTOM = 0.19; // gap from the card's bottom edge

// ---- Mocked AI output -------------------------------------------------------------------------
// What the "AI" found in the letter. deadline: null would mean "no deadline" -> no calendar question.
const DOCUMENT = {
  deadline: '2026-10-15',
  appointment: { date: '2026-10-12', time: '09:30', icon: { month: 'OCT', day: '12' } },
};

const CONTENT = {
  en: {
    name: 'English',
    langLine: 'German → English',
    what: 'What is it?',
    whatText: 'An official request to register your new address (“Anmeldung”) at the Bürgeramt.',
    deadlineLabel: 'DEADLINE',
    deadline: '15 October 2026',
    deadlineText: 'Book an appointment at the Bürgeramt before this date.',
    bring: 'Bring with you:',
    docs: ['Passport or ID card', 'Landlord confirmation (Wohnungsgeberbestätigung)', 'Registration form, filled in'],
    warn: 'If you miss it: fine of up to €1,000.',
    sketchy: 'Anything sketchy? No — this is a standard legal requirement (§ 17 BMG).',
    translation: [
      { t: 'Registration of your apartment', s: 'h' },
      { t: 'Dear Mr Muster,' },
      {
        t:
          'According to our records, you moved into the above apartment on 01.10.2026. Under ' +
          '§ 17 of the Federal Registration Act (BMG) you are required to register with the ' +
          'registration office within two weeks of moving in.',
      },
      { t: 'Please book an appointment at the Bürgeramt in good time.' },
      { t: 'Deadline: 15.10.2026', s: 'deadline' },
      {
        t:
          'Please bring the following documents:\n•  ID card or passport\n•  Landlord ' +
          'confirmation (Wohnungsgeberbestätigung)\n•  Completed registration form',
        s: 'docs',
      },
      { t: 'If you fail to register, a fine of up to €1,000 may be imposed (§ 54 BMG).', s: 'warn' },
      { t: 'Kind regards, your Bürgeramt' },
    ],
    offer1: 'German letter detected: “Anmeldung” (address registration).',
    offer2: 'Translate into which language? I’ll point out what’s important.',
    // Iteration 7 (heuristic evaluation #1): a REMINDER to book, not a booked appointment.
    calAsk: 'Remind you to book the Bürgeramt appointment?',
    calSuggest: 'Reminder: Mon 12 Oct 2026, 09:30 (3 days before the deadline)',
    calAdded: '✓ Reminder set: Mon 12 Oct 2026, 09:30 · book your Bürgeramt appointment',
    calDeclined: 'No reminder set.',
    toastTitle: 'Reminder set.',
    toastText: 'Book your Bürgeramt appointment · Mon 12 Oct 2026, 09:30\nDeadline: 15 Oct (not booked yet)',
    tooDark: 'Too dark to read the letter.',
    tooDarkAsk: 'Turn on the light of the glasses? I’ll start reading as soon as there is light.',
    tooDark2: 'Turn on a light (glasses or room), then choose a language again.',
    working: 'Reading the letter …',
    working2: 'Translating into English · finding deadlines and documents',
  },
  es: {
    name: 'Español',
    langLine: 'Alemán → Español',
    what: '¿Qué es?',
    whatText: 'Una solicitud oficial para registrar tu nueva dirección («Anmeldung») en el Bürgeramt.',
    deadlineLabel: 'FECHA LÍMITE',
    deadline: '15 de octubre de 2026',
    deadlineText: 'Pide cita en el Bürgeramt antes de esta fecha.',
    bring: 'Lleva contigo:',
    docs: ['Pasaporte o DNI', 'Confirmación del casero (Wohnungsgeberbestätigung)', 'Formulario de registro rellenado'],
    warn: 'Si no lo haces: multa de hasta 1.000 €.',
    sketchy: '¿Algo sospechoso? No — es un requisito legal normal (§ 17 BMG).',
    translation: [
      { t: 'Registro de su vivienda', s: 'h' },
      { t: 'Estimado Sr. Muster:' },
      {
        t:
          'Según nuestros registros, se mudó a la vivienda arriba indicada el 01.10.2026. Según ' +
          'el § 17 de la Ley Federal de Registro (BMG), está obligado a empadronarse en la ' +
          'oficina de registro en un plazo de dos semanas desde la mudanza.',
      },
      { t: 'Por favor, pida cita en el Bürgeramt con antelación.' },
      { t: 'Fecha límite: 15.10.2026', s: 'deadline' },
      {
        t:
          'Traiga los siguientes documentos:\n•  DNI o pasaporte\n•  Confirmación del casero ' +
          '(Wohnungsgeberbestätigung)\n•  Formulario de registro rellenado',
        s: 'docs',
      },
      { t: 'Si no se registra, se le puede imponer una multa de hasta 1.000 € (§ 54 BMG).', s: 'warn' },
      { t: 'Atentamente, su Bürgeramt' },
    ],
    offer1: 'German letter detected: “Anmeldung” (address registration).',
    offer2: 'Translate into which language? I’ll point out what’s important.',
    calAsk: '¿Te recuerdo pedir cita en el Bürgeramt?',
    calSuggest: 'Recordatorio: lun 12 oct 2026, 09:30 (3 días antes de la fecha límite)',
    calAdded: '✓ Recordatorio: lun 12 oct 2026, 09:30 · pide tu cita en el Bürgeramt',
    calDeclined: 'Sin recordatorio.',
    toastTitle: 'Recordatorio guardado.',
    toastText: 'Pide cita en el Bürgeramt · lun 12 oct 2026, 09:30\nFecha límite: 15 oct (aún sin cita)',
    tooDark: 'Demasiado oscuro para leer la carta.',
    tooDarkAsk: '¿Enciendo la luz de las gafas? Empiezo a leer en cuanto haya luz.',
    tooDark2: 'Enciende una luz (gafas o habitación) y vuelve a elegir el idioma.',
    working: 'Leyendo la carta …',
    working2: 'Traduciendo al español · buscando plazos y documentos',
  },
};

const COLORS = {
  text: '#e8ecf3',
  dim: '#9aa6b8',
  red: '#ff6b6b',
  green: '#5fd38d',
  orange: '#ffb347',
  blue: '#4da3ff',
  tabOn: '#2f6fb5',
  tabOff: '#3b4658',
};

AFRAME.registerComponent('doc-assistant', {
  schema: {
    hint: { type: 'selector' }, // the hint-card that pops up
    letter: { type: 'selector' }, // the entity with german-letter (gets highlights + scan line)
    delay: { default: 2500 }, // ms the mocked "AI" needs
    toast: { type: 'selector' }, // head-locked glasses-toast for "Reminder set."
    flashlight: { type: 'selector' }, // optional: entity with glasses-flashlight (dark-room check)
    px: { default: 1400 }, // canvas pixels per metre: lower = bigger text
    // Demo (Stage 1): open the pop-up at once in this state (e.g. summary) and ignore clicks
    // on the letter. Empty = normal interactive behaviour (Stage 2).
    demo: { default: '' },
  },

  init() {
    this.state = 'idle';
    this.lang = 'en';
    this.calendar = 'ask'; // ask | added | declined
    this.card = () => this.data.hint.components['hint-card'];
    // Buttons that are not in the markup (e.g. Stage 1's demo copy) are simply skipped.
    this.btn = (id) =>
      this.data.hint.querySelector(id)?.components['hint-button'] ?? { setEnabled() {} };

    // Rich-text area inside the hint-card (the card's own text is ASCII-only).
    const { width: cw, height: ch } = this.data.hint.getAttribute('hint-card');
    const bodyH = ch - BODY_TOP - BODY_BOTTOM;
    this.body = canvasPlane(cw - 0.06, bodyH, { px: this.data.px });
    this.body.mesh.position.set(0, ch / 2 - BODY_TOP - bodyH / 2, 0.002);
    this.data.hint.object3D.add(this.body.mesh);

    this.onClick = (evt) => {
      if (evt.target.closest('[hint-card]')) return; // clicks on hint buttons are not for us
      // Open: selecting the letter again does nothing (only X closes). In gaze mode, looking at
      // the paper to compare it with the summary would otherwise close the pop-up (finding #4).
      if (this.card().visibleNow) return;
      if (this.state === 'idle') this.setState('offer');
      this.card().show();
    };
    this.onLangEn = () => this.choose('en');
    this.onLangEs = () => this.choose('es');
    // Switch the language of a finished result at once (it is already read, finding #2).
    this.onLangSwitch = () => {
      this.lang = this.lang === 'en' ? 'es' : 'en';
      this.setState(this.state);
    };
    // Light came on (glasses or room) while waiting in the dark: start the analysis.
    this.onLightYes = () => this.data.flashlight?.components['glasses-flashlight']?.turnOn();
    this.onLightNo = () => {
      this.lightAsk = false;
      this.pendingLang = null; // the user chooses again once there is light
      this.setState('dark');
    };
    this.onLight = () => {
      if (this.state === 'dark' && this.pendingLang && !this.tooDark()) this.choose(this.pendingLang);
    };
    this.onSummary = () => this.setState('summary');
    this.onTranslation = () => this.setState('translation');
    this.onCalYes = () => this.answerCalendar(true);
    this.onCalNo = () => this.answerCalendar(false);
    if (!this.data.demo) this.el.addEventListener('click', this.onClick);
    this.el.addEventListener('doc-lang-en', this.onLangEn);
    this.el.addEventListener('doc-lang-es', this.onLangEs);
    this.el.addEventListener('doc-lang-switch', this.onLangSwitch);
    this.el.addEventListener('doc-light-yes', this.onLightYes);
    this.el.addEventListener('doc-light-no', this.onLightNo);
    this.el.sceneEl.addEventListener('lighting-changed', this.onLight);
    this.el.sceneEl.addEventListener('glasses-light-changed', this.onLight);
    this.el.addEventListener('doc-view-summary', this.onSummary);
    this.el.addEventListener('doc-view-translation', this.onTranslation);
    this.el.addEventListener('doc-cal-yes', this.onCalYes);
    this.el.addEventListener('doc-cal-no', this.onCalNo);
    this.setState('idle');
    if (this.data.demo) {
      this.setState(this.data.demo);
      this.card().show();
    }
  },

  // The user answered the calendar question (Yes / No buttons under the Summary).
  answerCalendar(yes) {
    this.calendar = yes ? 'added' : 'declined';
    if (yes) {
      // Mocked: a real app would write to the user's calendar here.
      const c = CONTENT[this.lang];
      this.data.toast?.components['glasses-toast'].show(
        c.toastTitle,
        c.toastText,
        DOCUMENT.appointment.icon,
      );
    }
    this.setState(this.state); // redraw + hide the Yes / No buttons
  },

  choose(lang) {
    this.lang = lang;
    if (this.tooDark()) {
      // The glasses' camera can't read the page: ask for light first (finding #11).
      this.pendingLang = lang;
      this.lightAsk = true;
      this.setState('dark');
      this.el.sceneEl.emit('light-needed', { reason: 'letter' });
      return;
    }
    this.pendingLang = null;
    this.setState('processing');
  },

  // Dark room and the glasses' light is off (only checked when the scene has both components).
  tooDark() {
    const room = this.el.sceneEl.components['room-lights'];
    const lamp = this.data.flashlight?.components['glasses-flashlight'];
    return !!(room && lamp && room.data.dark && !lamp.on);
  },

  setState(state) {
    this.state = state;
    this.stateSince = performance.now();
    clearTimeout(this.timer);
    const done = state === 'summary' || state === 'translation';

    const titles = {
      idle: 'BureaucracyLens',
      offer: 'BureaucracyLens',
      processing: 'Analysing...',
      dark: 'Too dark',
      summary: 'Summary',
      translation: 'Translation',
    };
    this.data.hint.setAttribute('hint-card', { title: titles[state], text: '', tag: '' });

    // Which buttons exist in which state.
    const choosing = state === 'offer' || state === 'idle' || (state === 'dark' && !this.lightAsk);
    this.btn('#doc-light-yes').setEnabled(state === 'dark' && this.lightAsk);
    this.btn('#doc-light-no').setEnabled(state === 'dark' && this.lightAsk);
    this.btn('#doc-lang-en').setEnabled(choosing);
    this.btn('#doc-lang-es').setEnabled(choosing);
    // Language switch next to X, once there is a result. The label names the OTHER language.
    this.btn('#doc-lang-switch').setEnabled(done);
    this.data.hint
      .querySelector('#doc-lang-switch')
      ?.setAttribute('hint-button', 'label', this.lang === 'en' ? 'In Spanish' : 'In English');
    this.btn('#doc-view-summary').setEnabled(done);
    this.btn('#doc-view-translation').setEnabled(done);
    // Calendar question: only on the Summary, only if there is a deadline, only until answered.
    const ask = state === 'summary' && !!DOCUMENT.deadline && this.calendar === 'ask';
    this.btn('#doc-cal-yes').setEnabled(ask);
    this.btn('#doc-cal-no').setEnabled(ask);
    // Active tab = blue.
    this.data.hint
      .querySelector('#doc-view-summary')
      .setAttribute('hint-button', 'color', state === 'summary' ? COLORS.tabOn : COLORS.tabOff);
    this.data.hint
      .querySelector('#doc-view-translation')
      .setAttribute('hint-button', 'color', state === 'translation' ? COLORS.tabOn : COLORS.tabOff);

    // The physical letter: scan line while reading, highlights once analysed.
    this.data.letter.setAttribute('german-letter', {
      scanning: state === 'processing',
      highlighted: done,
    });

    if (state === 'processing') {
      this.timer = setTimeout(() => {
        this.setState('summary');
        this.card().show(); // the assistant reports back, even if the card was closed meanwhile
      }, this.data.delay);
    }
    this.draw();
  },

  // ---- Drawing the card body ------------------------------------------------------------------
  draw() {
    const { ctx, canvas } = this.body;
    // Shrink everything until it fits (different languages have different lengths).
    for (let s = 1.2; s > 0.5; s *= 0.93) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const bottom = this[`draw_${this.state}`](ctx, canvas.width, s);
      if (bottom <= canvas.height) break;
    }
    this.body.redraw();
  },

  draw_idle(ctx, W, s) {
    return this.draw_offer(ctx, W, s);
  },

  draw_offer(ctx, W, s) {
    const c = CONTENT[this.lang];
    let y = 30;
    // "glasses" icon
    ctx.strokeStyle = COLORS.blue;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(70, y + 40, 26, 0, Math.PI * 2);
    ctx.arc(150, y + 40, 26, Math.PI, Math.PI * 3);
    ctx.stroke();
    ctx.fillStyle = COLORS.text;
    ctx.font = `600 ${44 * s}px ${FONT}`;
    y = drawWrapped(ctx, c.offer1, 200, y, W - 230, 54 * s) + 40 * s;
    ctx.font = `400 ${42 * s}px ${FONT}`;
    ctx.fillStyle = COLORS.dim;
    y = drawWrapped(ctx, c.offer2, 30, Math.max(y, 140), W - 60, 54 * s);
    return y;
  },

  draw_dark(ctx, W, s) {
    const c = CONTENT[this.lang];
    let y = 40;
    ctx.fillStyle = COLORS.orange;
    ctx.font = `600 ${46 * s}px ${FONT}`;
    y = drawWrapped(ctx, c.tooDark, 30, y, W - 60, 58 * s) + 24 * s;
    ctx.fillStyle = COLORS.text;
    ctx.font = `400 ${40 * s}px ${FONT}`;
    return drawWrapped(ctx, this.lightAsk ? c.tooDarkAsk : c.tooDark2, 30, y, W - 60, 52 * s);
  },

  draw_processing(ctx, W, s) {
    const c = CONTENT[this.lang];
    let y = 60;
    ctx.fillStyle = COLORS.text;
    ctx.font = `600 ${52 * s}px ${FONT}`;
    y = drawWrapped(ctx, c.working, 30, y, W - 60, 64 * s) + 20;
    ctx.fillStyle = COLORS.dim;
    ctx.font = `400 ${38 * s}px ${FONT}`;
    y = drawWrapped(ctx, c.working2, 30, y, W - 60, 50 * s) + 50;
    // progress bar (redrawn from tick)
    const p = Math.min(1, (performance.now() - this.stateSince) / this.data.delay);
    ctx.fillStyle = '#2a3342';
    roundRectPath(ctx, 30, y, W - 60, 22, 11);
    ctx.fill();
    ctx.fillStyle = COLORS.blue;
    roundRectPath(ctx, 30, y, Math.max(22, (W - 60) * p), 22, 11);
    ctx.fill();
    return y + 40;
  },

  draw_summary(ctx, W, s) {
    const c = CONTENT[this.lang];
    const x = 24;
    const maxW = W - 2 * x;
    let y = this.drawSavedPill(ctx, W, s, c);

    // What is it?
    ctx.fillStyle = COLORS.text;
    ctx.font = `700 ${34 * s}px ${FONT}`;
    ctx.fillText(c.what, x, y);
    y += 42 * s;
    ctx.font = `400 ${32 * s}px ${FONT}`;
    ctx.fillStyle = COLORS.dim;
    y = drawWrapped(ctx, c.whatText, x, y, maxW, 40 * s) + 14 * s;

    // Deadline (red box, as in storyboard panel 3)
    const boxH = 128 * s;
    ctx.fillStyle = 'rgba(255, 107, 107, 0.15)';
    roundRectPath(ctx, x, y, maxW, boxH, 14);
    ctx.fill();
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = COLORS.red;
    ctx.font = `700 ${26 * s}px ${FONT}`;
    ctx.fillText(c.deadlineLabel, x + 20, y + 14 * s);
    ctx.font = `700 ${44 * s}px ${FONT}`;
    ctx.fillText(c.deadline, x + 20, y + 44 * s);
    ctx.fillStyle = COLORS.text;
    ctx.font = `400 ${28 * s}px ${FONT}`;
    ctx.fillText(c.deadlineText, x + 20, y + 94 * s);
    y += boxH + 18 * s;

    // Documents to bring (green)
    ctx.fillStyle = COLORS.text;
    ctx.font = `700 ${32 * s}px ${FONT}`;
    ctx.fillText(c.bring, x, y);
    y += 42 * s;
    ctx.font = `400 ${30 * s}px ${FONT}`;
    for (const d of c.docs) {
      ctx.fillStyle = COLORS.green;
      ctx.fillText('✓', x + 6, y);
      ctx.fillStyle = COLORS.text;
      y = drawWrapped(ctx, d, x + 46, y, maxW - 46, 38 * s);
    }
    y += 10 * s;

    // Consequence + "anything sketchy?" (persona quote, task 2-2-1)
    ctx.font = `600 ${30 * s}px ${FONT}`;
    ctx.fillStyle = COLORS.orange;
    y = drawWrapped(ctx, `⚠  ${c.warn}`, x, y, maxW, 38 * s) + 6 * s;
    ctx.font = `400 ${28 * s}px ${FONT}`;
    ctx.fillStyle = COLORS.green;
    y = drawWrapped(ctx, c.sketchy, x, y, maxW, 36 * s);
    if (DOCUMENT.deadline) y = this.drawCalendar(ctx, x, y + 16 * s, maxW, s, c);
    return y;
  },

  // Calendar question (blue box; the Yes / No hint-buttons sit right below the canvas),
  // or the answer once given.
  drawCalendar(ctx, x, y, maxW, s, c) {
    if (this.calendar === 'added') {
      ctx.font = `700 ${30 * s}px ${FONT}`;
      ctx.fillStyle = COLORS.green;
      return drawWrapped(ctx, c.calAdded, x, y, maxW, 38 * s);
    }
    if (this.calendar === 'declined') {
      ctx.font = `400 ${26 * s}px ${FONT}`;
      ctx.fillStyle = COLORS.dim;
      return drawWrapped(ctx, c.calDeclined, x, y, maxW, 34 * s);
    }
    const boxH = 96 * s;
    ctx.fillStyle = 'rgba(77, 163, 255, 0.15)';
    roundRectPath(ctx, x, y, maxW, boxH, 14);
    ctx.fill();
    ctx.strokeStyle = COLORS.blue;
    ctx.lineWidth = 3;
    ctx.stroke();
    // small calendar icon
    const iy = y + 18 * s;
    const is = 60 * s;
    ctx.fillStyle = COLORS.text;
    roundRectPath(ctx, x + 16, iy, is, is, 8);
    ctx.fill();
    ctx.fillStyle = '#e5484d';
    ctx.fillRect(x + 16, iy + 6, is, 16 * s);
    ctx.fillStyle = COLORS.text;
    ctx.font = `700 ${30 * s}px ${FONT}`;
    ctx.fillText(c.calAsk, x + 30 + is, y + 14 * s);
    ctx.fillStyle = COLORS.dim;
    ctx.font = `400 ${24 * s}px ${FONT}`;
    ctx.fillText(c.calSuggest, x + 30 + is, y + 56 * s);
    return y + boxH;
  },

  draw_translation(ctx, W, s) {
    const c = CONTENT[this.lang];
    const x = 24;
    const maxW = W - 2 * x;
    let y = this.drawSavedPill(ctx, W, s, c);
    const styles = {
      h: { font: `700 ${34 * s}px`, color: COLORS.text },
      deadline: { font: `700 ${30 * s}px`, color: COLORS.red },
      docs: { font: `400 ${28 * s}px`, color: COLORS.green },
      warn: { font: `400 ${28 * s}px`, color: COLORS.orange },
      p: { font: `400 ${28 * s}px`, color: COLORS.text },
    };
    for (const para of c.translation) {
      const st = styles[para.s || 'p'];
      ctx.font = `${st.font} ${FONT}`;
      ctx.fillStyle = st.color;
      y = drawWrapped(ctx, para.t, x, y, maxW, 36 * s) + 12 * s;
    }
    return y;
  },

  // "Saved on glasses · 1 / 20" (offline storage, storyboard panel 3) + language line.
  drawSavedPill(ctx, W, s, c) {
    const label = 'Saved on glasses · 1 / 20';
    ctx.font = `600 ${26 * s}px ${FONT}`;
    const w = ctx.measureText(label).width + 70;
    const h = 46 * s;
    ctx.fillStyle = 'rgba(255, 179, 71, 0.18)';
    roundRectPath(ctx, 24, 8, w, h, h / 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.orange;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = COLORS.orange;
    ctx.textBaseline = 'middle';
    ctx.fillText('⤓', 44, 8 + h / 2);
    ctx.fillText(label, 80, 8 + h / 2);
    ctx.fillStyle = COLORS.dim;
    ctx.font = `400 ${26 * s}px ${FONT}`;
    ctx.fillText(c.langLine, W - 24 - ctx.measureText(c.langLine).width, 8 + h / 2);
    ctx.textBaseline = 'top';
    return 8 + h + 22 * s;
  },

  tick(time) {
    // Animate the progress bar ~10 times per second while "the AI is working".
    if (this.state !== 'processing' || time - (this.lastDraw || 0) < 100) return;
    this.lastDraw = time;
    this.draw();
  },

  remove() {
    clearTimeout(this.timer);
    this.el.removeEventListener('click', this.onClick);
    this.el.removeEventListener('doc-lang-en', this.onLangEn);
    this.el.removeEventListener('doc-lang-es', this.onLangEs);
    this.el.removeEventListener('doc-lang-switch', this.onLangSwitch);
    this.el.removeEventListener('doc-light-yes', this.onLightYes);
    this.el.removeEventListener('doc-light-no', this.onLightNo);
    this.el.sceneEl.removeEventListener('lighting-changed', this.onLight);
    this.el.sceneEl.removeEventListener('glasses-light-changed', this.onLight);
    this.el.removeEventListener('doc-view-summary', this.onSummary);
    this.el.removeEventListener('doc-view-translation', this.onTranslation);
    this.el.removeEventListener('doc-cal-yes', this.onCalYes);
    this.el.removeEventListener('doc-cal-no', this.onCalNo);
  },
});
// End of AI-generated code
