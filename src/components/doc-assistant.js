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
//
// Concepts: same pattern as kettle-assistant (custom events from hint-buttons, timers cleaned up
// in remove(), the assistant reports back even if the card was closed) + a canvas for rich text.
//
// Use (see stage-2/index.html):
//   <a-entity id="letter" doc-assistant="hint: #doc-hint; letter: #letter-sheet; delay: 2500">
//     <a-entity id="doc-hint" hint-card="..." visible="false"> …buttons with the ids below… </a-entity>
//   </a-entity>
import { canvasPlane, drawWrapped, roundRectPath } from '../utils/canvas-text.js';

const FONT = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
const BODY = { width: 0.56, height: 0.42, y: 0.01 }; // canvas area inside the card, metres

// ---- Mocked AI output -------------------------------------------------------------------------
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
  },

  init() {
    this.state = 'idle';
    this.lang = 'en';
    this.card = () => this.data.hint.components['hint-card'];
    this.btn = (id) => this.data.hint.querySelector(id).components['hint-button'];

    // Rich-text area inside the hint-card (the card's own text is ASCII-only).
    this.body = canvasPlane(BODY.width, BODY.height, { px: 1800 });
    this.body.mesh.position.set(0, BODY.y, 0.002);
    this.data.hint.object3D.add(this.body.mesh);

    this.onClick = (evt) => {
      if (evt.target.closest('[hint-card]')) return; // clicks on hint buttons are not for us
      if (this.card().visibleNow) return this.card().hide();
      if (this.state === 'idle') this.setState('offer');
      this.card().show();
    };
    this.onLangEn = () => this.choose('en');
    this.onLangEs = () => this.choose('es');
    this.onSummary = () => this.setState('summary');
    this.onTranslation = () => this.setState('translation');
    this.el.addEventListener('click', this.onClick);
    this.el.addEventListener('doc-lang-en', this.onLangEn);
    this.el.addEventListener('doc-lang-es', this.onLangEs);
    this.el.addEventListener('doc-view-summary', this.onSummary);
    this.el.addEventListener('doc-view-translation', this.onTranslation);
    this.setState('idle');
  },

  choose(lang) {
    this.lang = lang;
    this.setState('processing');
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
      summary: 'Summary',
      translation: 'Translation',
    };
    this.data.hint.setAttribute('hint-card', { title: titles[state], text: '', tag: '' });

    // Which buttons exist in which state.
    this.btn('#doc-lang-en').setEnabled(state === 'offer' || state === 'idle');
    this.btn('#doc-lang-es').setEnabled(state === 'offer' || state === 'idle');
    this.btn('#doc-view-summary').setEnabled(done);
    this.btn('#doc-view-translation').setEnabled(done);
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
    return y;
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
    this.el.removeEventListener('doc-view-summary', this.onSummary);
    this.el.removeEventListener('doc-view-translation', this.onTranslation);
  },
});
// End of AI-generated code
