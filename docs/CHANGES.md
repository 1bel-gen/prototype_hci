# Changes: Kitchen example → BureaucracyLens prototype

This file records every change made to the tutorial repository
([HCI-TUB/hci-intro-a-frame](https://github.com/HCI-TUB/hci-intro-a-frame)) to turn Stage 2 into
the prototype of our core interaction. Its source is the **storyboard in task 2-2-1** (slide 3,
_"A student receives an official letter in German"_), which builds on our persona Diego and the user journey.

## 1. What the prototype shows

Diego, an exchange student in Berlin who speaks no German, has an official letter on his table.
He selects it with the smart glasses. A pop-up anchored to the letter translates and summarises it.

| Step | What the user does                  | What the glasses do                                                                                                                                                                                                                                                         | Storyboard   |
| ---- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1    | Looks at / points at the letter     | Hover feedback: the letter is slightly enlarged and tinted                                                                                                                                                                                                                  | 1 · Context  |
| 2    | Selects the letter (click / trigger / gaze dwell) | Pop-up: _"German letter detected: Anmeldung. Translate into which language? I'll point out what's important."_ with **English** and **Spanish** buttons                                                                                                     | 2 · Trigger  |
| 3    | Picks a language                    | _"Reading the letter …"_ with a progress bar, and a blue scan line sweeps over the paper (mocked AI, 2.5 s)                                                                                                                                                                  | 3 · Agent response |
| 4    | Reads                               | **Summary** tab: what the letter is, a red **deadline** box (15 Oct 2026), the documents to bring (green), the consequence (orange), and _"Anything sketchy? No"_. The same parts are **highlighted on the paper** (yellow / red / green / orange). Badge: _"Saved on glasses · 1 / 20"_ | 3 · Agent response |
| 5    | Switches tab                        | **Translation** tab: the full letter in the chosen language, with the same colour coding                                                                                                                                                                                   | 3 · Agent response |
| 6    | Closes (X), selects the letter again later | The saved result comes back at once, with no second analysis                                                                                                                                                                                                         | 4 · offline copy |

Storyboard panels 1 (flashlight in a dark room), 4 (voice question on a noisy train) and 5 (calendar
booking) are **not** in this prototype. The brief asks for one core interaction done well.

Screenshots: [docs/screenshots/](screenshots/) (made by `npm test`).

## 2. Changed files

| File                                | Change                                                                                                                                                                                                                                    |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stage-2/index.html`                | **Removed** the kettle, mug, recipe card and plant (and their hints). **Added** the `#letter` entity: an invisible hit box, a folder that props the paper up, the A4 sheet (`german-letter`) and the pop-up `#doc-hint` (a `hint-card` with 5 `hint-button`s). Page title changed. Floor, wall, counter, rig, controllers and event log are unchanged. |
| `src/stage-2.js`                    | Removed the imports of `toggle-hint`, `kettle-assistant` and `recipe-steps` (no longer used in this scene). Added `german-letter` and `doc-assistant`.                                                                                     |
| `src/components/german-letter.js`   | **New.** Draws the German letter ("Anmeldung Ihrer Wohnung") on a canvas texture. Properties: `highlighted` (colour-coded boxes on the paper) and `scanning` (animated scan line).                                                    |
| `src/components/doc-assistant.js`   | **New.** State machine `idle → offer → processing → summary ⇄ translation`. Holds the mocked AI output in English and Spanish, draws the pop-up's body, enables or disables the buttons for each state, and controls the letter's highlights and scan line.      |
| `src/utils/canvas-text.js`          | **New.** Helpers: a plane with a canvas texture, word wrapping, rounded rectangles.                                                                                                                                                       |
| `tests/smoke.spec.js`               | Replaced the kettle/plant/recipe test with one for the new flow (offer → processing → summary → translation → close → re-open shows the saved result). It also saves the screenshots.                                                     |
| `index.html`                        | Stage 2 link renamed to "BureaucracyLens".                                                                                                                                                                                                |
| `.gitignore`                        | **New.** Ignores `node_modules/`, `dist/`, `test-results/`.                                                                                                                                                                               |
| `docs/screenshots/*.png`            | **New.** One screenshot per step.                                                                                                                                                                                                         |
| `docs/CHANGES.md`, `AI.md`, `README.md` | Documentation (this file, the AI declaration and how-to).                                                                                                                                                                             |

`src/components/kettle-assistant.js`, `recipe-steps.js` and `toggle-hint.js` are still in the
repository but no longer loaded by Stage 2. Stage 1 is unchanged.

## 3. Design decisions

- **Object-anchored pop-up.** The pop-up is a child of the letter (0.55 m above it) and turns towards
  the user (`face-camera`). The information belongs to _this_ document. If Diego has several letters
  on the table, each keeps its own result. A head-locked panel would cover his view while he reads the paper.
- **The agent proposes, the user decides.** The glasses don't translate on their own. They offer
  help and ask for the language (storyboard panel 2, journey row D: "agent and user"). This avoids the
  Midas-touch problem when gaze input is used (`?input=gaze`). Merely looking at a letter does nothing
  until a button is selected.
- **Summary first, translation second.** The persona's goals are "translation and key points" and "avoid
  missing deadlines", and his quote asks for "the most important details" and "anything sketchy".
  So the summary is the default tab, the deadline is the most prominent element (red box), and the
  "anything sketchy?" line answers the quote directly. The full translation is one click away.
- **Highlights on the paper as well as in the pop-up.** The same colour code (red = deadline,
  green = documents, orange = consequence, yellow = topic) is used in both places. The user can map
  the summary back to the original letter, which builds trust in the AI output (storyboard panel 3).
- **Visible system status.** A progress bar and a scan line show that the AI is working. The
  "Saved on glasses · 1 / 20" badge says that the result is stored offline (storyboard improvement
  "offline storage", persona constraint "No Wi-Fi").
- **The assistant reports back.** If the user closes the pop-up during the analysis, it re-opens when
  the result is ready (same pattern as the tutorial's kettle). Re-selecting the letter later shows the
  saved result.
- **Large targets.** Buttons are 0.25 × 0.07 m (close: 0.07 m) so they are easy to hit with a controller ray.
- **Canvas text instead of A-Frame `text`.** The bundled MSDF font only has ASCII glyphs, so
  ä, ö, ü, ß, €, § and the Spanish accents could not be shown. The letter and the pop-up body are
  drawn on `<canvas>` textures with system fonts. The pop-up's title and buttons still use the
  tutorial's `hint-card` / `hint-button`.
- **Mocked AI.** Translation and summary are fixed texts (allowed by the deliverable brief). The
  letter and all names and addresses in it are fictional.

## 4. How to try it

```bash
npm install
npm run dev          # open https://localhost:5173 → Stage 2 · BureaucracyLens
npm test             # smoke tests + screenshots in test-results/
```

Desktop: drag to look, click the letter, then click the buttons. WASD walks closer to read the
German paper. `?input=gaze` gives dwell selection, `?debug=1` the event log.
