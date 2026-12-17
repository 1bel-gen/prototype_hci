# Changes: Kitchen example → BureaucracyLens prototype

This file records every change made to the tutorial repository
([HCI-TUB/hci-intro-a-frame](https://github.com/HCI-TUB/hci-intro-a-frame)) to turn it into the
prototype of our core interaction. Iteration 1 built the Stage 2 flow (sections 1–4). Iteration 2
(section 5) renamed the app, rebuilt Stage 1 as an overview of the items with a flashlight for the
dark, and added the calendar step to Stage 2. Its source is the **storyboard in task 2-2-1** (slide 3,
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
| 7    | On the Summary: answers _"Add the appointment to your calendar?"_ (only shown because the letter has a deadline) | **Yes** → head-locked notification _"Done! It's in your calendar."_ (calendar icon, date, "3 days before the deadline"); the Summary now reads _"✓ In your calendar: Mon 12 Oct 2026, 09:30"_. **No** → _"Not added to your calendar."_, not asked again | 5 · Outcome (added in iteration 2) |

Stage 1 shows storyboard panel 1 (dark room, the flashlight turns on). See section 5.
Panel 4 (voice question on a noisy train) is **not** in this prototype. The brief asks for one core
interaction done well.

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
repository but no longer loaded by Stage 2. (Stage 1 was unchanged in iteration 1; see section 5.)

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
Stage 1: L = room light, F = flashlight, `?dark=0` = start with the light on.

## 5. Iteration 2 (2026-12-14): name, Stage 1 items + flashlight, calendar

Requested by the group: rename the app, use Stage 1 to describe every item (including the ones
used in Stage 2), add a flashlight for the dark, and add the calendar step after the Summary.

### 5.1 Name

| File                                | Change                                                                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                        | Page title and heading "Kitchen Assistant" → **"BureaucracyLens"**. New intro sentence, Stage 1 link renamed "Stage 1 · The items" |
| `package.json`, `package-lock.json` | Package name `kitchen-assistant` → `bureaucracylens`, new description                                                                  |

### 5.2 Stage 1: the items, described with the three anchoring types

Stage 1 is still the "positioning" scene of the tutorial. It keeps the same three anchoring types,
now applied to our items. The kitchen objects are gone.

| Item / card                               | Anchoring                                | What it says                                                                                                                              |
| ----------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| German letter (`#letter`, `#letter-card`) | object-anchored, 0.45 m above the letter | What the letter is, and that in Stage 2 selecting it starts the translation and summary                                                   |
| Folder (`#folder`, `#folder-card`)        | object-anchored, beside the letter       | Props the letter up so the glasses' camera sees the whole page                                                                            |
| Desk (`#counter`, `#desk-card`)           | object-anchored, right of the desk       | Diego's desk; evening, the room light is off                                                                                              |
| All items (`#items-card`)                 | world-locked, on the wall                | List of everything on the desk, in the glasses, and **coming in Stage 2** (pop-up, summary, translation, calendar question, notification) |
| Flashlight status (`#flashlight-card`)    | head-locked, top right of the view       | "Flashlight ON - low light detected" / "OFF", plus the keys L and F                                                                       |

**Flashlight for the dark (storyboard panel 1 and improvement "built-in flashlight").**
The scene starts in the evening with the room light off. The glasses detect the low light and
switch their flashlight on by themselves: a spot light in the frame of the glasses, tilted 25°
down to the reading area like a headlamp, so it lights whatever the user looks at. In this
stage the paper hardly lights itself (`german-letter="glow: 0.03"`), so without the flashlight
the letter is nearly invisible.

- **L** toggles the room light. When the room is bright, the flashlight switches off by itself.
- **F** toggles the flashlight by hand (the "light toggle" from the storyboard). From then on the
  user's choice wins over the automatic mode.
- `?dark=0` starts with the room light on.

| File                                   | Change                                                                                                                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stage-1/index.html`                   | Kitchen objects (kettle, mug, recipe, plant and their cards) replaced by the desk, folder and letter with 5 description cards. Lights got ids; `room-lights` on the scene, `glasses-flashlight` on the camera |
| `src/stage-1.js`                       | Imports `german-letter`, `room-lights`, `glasses-flashlight`                                                                                                                                                  |
| `src/components/room-lights.js`        | **New.** Day / evening lighting, L key, `?dark=`, emits `lighting-changed`                                                                                                                                     |
| `src/components/glasses-flashlight.js` | **New.** Spot light in the glasses, automatic in low light, F key, updates the head-locked status card                                                                                                         |
| `src/components/german-letter.js`      | New property `glow` (how much the paper lights itself)                                                                                                                                                         |

### 5.3 Stage 2: calendar question and notification (storyboard panel 5)

After the analysis, the **Summary** shows a blue box _"Add the appointment to your calendar?
Suggested: Mon 12 Oct 2026, 09:30 · Bürgeramt (3 days before)"_ with the buttons **Yes, add it**
and **No, thanks**. The question only appears when the letter has a deadline
(`DOCUMENT.deadline` in `doc-assistant.js`; set it to `null` and the question disappears). It is
asked only once, and not on the Translation tab.

- **Yes** → the calendar entry is "created" (mocked), and a **head-locked notification** appears at
  the top of the view: _"Done! It's in your calendar."_ with a calendar icon (OCT 12), the appointment,
  and _"3 days before the deadline (15 Oct)"_. It hides itself after 5 s. The Summary keeps a green
  line _"✓ In your calendar: …"_ as a lasting record.
- **No** → the Summary shows _"Not added to your calendar."_

Design decisions:

- **The agent proposes, the user confirms.** The glasses never add an appointment on their own
  (journey row D: "agent and user", storyboard panel 5: "the AI offers to book …; the student
  approves"). A green "Yes" and a neutral "No" make the choice explicit.
- **The question sits in the Summary, right under the deadline.** That is where the user has just
  read the date. It only appears when there is a deadline, so letters without one don't ask useless questions.
- **The notification is head-locked, everything else stays on the letter.** The confirmation is
  about the user's calendar, not about the paper, so it follows the head. It sits at the top of the
  view so it doesn't cover the pop-up's buttons, and it auto-dismisses because it needs no action.
  The green line in the Summary stays as the permanent confirmation.
- **Suggested time is 3 days before the deadline,** so Diego still has a margin if the appointment
  falls through.

| File                              | Change                                                                                                                                                                                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/doc-assistant.js` | `DOCUMENT` data (deadline, suggested appointment), calendar texts in English and Spanish, `calendar` state (ask / added / declined), events `doc-cal-yes` / `doc-cal-no`, new schema property `toast`, the calendar box in the Summary. Canvas moved up to make room |
| `src/components/glasses-toast.js` | **New.** Head-locked notification on a canvas (calendar icon, title, two lines), auto-hide after 5 s                                                                                                                                                                 |
| `stage-2/index.html`              | Pop-up 0.1 m taller (0.7 m) and 0.05 m higher; new buttons `#doc-cal-yes` / `#doc-cal-no`; `#toast` inside the camera                                                                                                                                             |
| `src/stage-2.js`                  | Imports `glasses-toast`                                                                                                                                                                                                                                              |

### 5.4 Tests and screenshots

`tests/smoke.spec.js`: the Stage 1 test now checks the 5 item cards and their anchors, plus the
flashlight (on in the dark, off after L, on again after F). The Stage 2 test also covers the
calendar question (shown on the Summary, hidden after the answer and on the Translation tab) and
the notification. Screenshots in [docs/screenshots/](screenshots/) were refreshed:
`stage-1-dark.png`, `stage-1-light.png`, and Stage 2 steps 1–6.

## 6. Iteration 3 (2026-12-14): light switch on the wall (Stage 2)

Requested by the group: a light switch on the wall. When it is on, nothing changes. When it is
off, the room gets darker and the glasses ask whether to turn on their light. If the user says
yes, the same light as in Stage 1 turns on.

### What happens

| Step | User                                    | Scene / glasses                                                                                                                                            |
| ---- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Room light is on (start)                | Normal. The switch's rocker is up and its LED is green. No question, glasses light off                                                                      |
| 2    | Clicks the switch on the wall           | The room gets dark (ambient light 1.0 → 0.06, no sun). The paper stops glowing. Rocker down, LED red                                                        |
| 3    | (nothing)                               | Head-locked question: **"Low light detected. The room is dark. Turn on the light of the glasses?"** with **Yes** / **No**                                   |
| 4a   | Yes                                     | The glasses' light (spot light in the frame, tilted 25° down, same as Stage 1) turns on and lights where the user looks. The question disappears           |
| 4b   | No                                      | The question disappears, the room stays dark. (F still turns the light on by hand)                                                                         |
| 5    | Clicks the switch again                 | Room light back on; the glasses' light turns off by itself and an open question disappears                                                                  |

The letter's pop-up, the calendar question and the notification still work in the dark: they
are shown by the glasses, so they don't need room light.

### Design decisions

- **In Stage 2 the glasses ask; in Stage 1 they act on their own.** The same `glasses-flashlight`
  component has two modes. Stage 1 (`mode: auto`) shows the storyboard's automatic light. Stage 2
  (`mode: ask`) follows the rest of the Stage 2 flow: the agent proposes, the user decides.
  Turning on a light can also bother other people in the room, so asking first is the safer default.
- **The question is head-locked, right of the centre.** It is about the user's own device, not
  about the letter, so it follows the head. It sits beside the letter's pop-up rather than in
  front of it.
- **The switch is a real object.** It sits on the wall (world-locked), next to the desk, at 1.25 m.
  Its rocker and LED show the state, and its invisible hit box (0.18 × 0.22 m) is much bigger than
  the plate, so it is easy to hit with a ray. It gets the same hover feedback as the letter.
- **Turning the room light back on undoes everything.** The glasses' light switches off by itself;
  nobody needs a lamp in a bright room.

### Changed files

| File                                   | Change                                                                                                                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/light-switch.js`       | **New.** Wall switch (plate, rocker, LED, hit box). Click flips `room-lights`; the visuals follow `lighting-changed` (also when L is pressed)               |
| `src/components/glasses-flashlight.js` | New `mode: ask` and `prompt` properties: shows the question when it gets dark, listens for `flashlight-yes` / `flashlight-no`, and switches off when the light comes back |
| `src/components/german-letter.js`      | New `darkGlow`: the paper's self-light drops when the room is dark (both stages)                                                                            |
| `stage-2/index.html`                   | `room-lights` on the scene (starts with the light on), ids on the two lights, `glasses-flashlight="mode: ask"` on the camera, head-locked `#light-prompt` with Yes / No, `#light-switch` on the wall |
| `src/stage-2.js`                       | Imports `room-lights`, `glasses-flashlight`, `light-switch`                                                                                                 |
| `tests/smoke.spec.js`                  | New test: switch off → dark + question → Yes → light on → switch on → light off → switch off → No                                                         |
| `docs/screenshots/`                    | New `stage-2-7-dark-question.png`, `stage-2-8-glasses-light.png`                                                                                            |

## 7. Iteration 4 (2026-12-14): Stage 1 without description cards, with the letter's pop-up

Requested by the group: remove the description cards from Stage 1 and show there what the user
sees when they select the document. This replaces the cards listed in section 5.2.

- **Removed** from `stage-1/index.html`: the cards of the folder (`#folder-card`), the desk
  (`#desk-card`), the wall overview "All items" (`#items-card`), the head-locked "Flashlight ON"
  status (`#flashlight-card`) and the German letter (`#letter-card`).
- **Added**: the letter in Stage 1 is now clickable and opens **the same pop-up as in Stage 2**
  (copied block `#doc-hint` with its buttons, `doc-assistant`, `hover-highlight`, invisible hit box),
  plus the head-locked calendar notification `#toast`. The whole flow works: language choice →
  analysis → summary with the calendar question → translation.
- **Input** for that: the scene got `cursor="rayOrigin: mouse"` + `raycaster="objects: .interactive"`,
  and the Quest controllers changed from `meta-touch-controls` to `laser-controls` (trigger = click),
  the same as Stage 2.
- **Unchanged**: dark start; the flashlight still switches on by itself (L = room light,
  F = flashlight, `?dark=0`). Without the status card there is no on-screen hint for these keys;
  they are documented in the README. The letter now uses the default paper glow; in the dark its
  `darkGlow` (section 6) still makes the flashlight necessary.
- `src/stage-1.js` imports `hint-button`, `hover-highlight`, `doc-assistant`, `glasses-toast`.
- `tests/smoke.spec.js`: the Stage 1 test now checks that the five cards are gone, that clicking
  the letter opens the pop-up, and the flashlight. New screenshot `stage-1-popup.png`.

## 8. Iteration 5 (2026-12-14): Stage 1 as a static feature demo

Requested by the group: in Stage 1 every object should show a small note on what it does, with
its menu already open. Nothing has to work: Stage 1 is a pure demonstration of the features
(proof of concept). Stage 2 was not changed.

- **`stage-1/index.html`** rewritten as a still scene, with no cursor/raycaster, `meta-touch-controls`
  hands instead of `laser-controls`, no `room-lights` and no keyboard toggles:
  - the room is dim (fixed lights), and the glasses' light (`#glasses-light`, the same spot light
    as in Stage 2) is always on;
  - the **letter** shows the Stage 2 pop-up, already open on the Summary with the calendar
    question, and the highlights on the paper. Note `#letter-note`: "Select it: the glasses
    translate it and show a summary with the deadline.";
  - the **calendar notification** "Done! It's in your calendar." is always visible (world-locked
    left of the pop-up since iteration 6, see section 9);
  - the **light switch** is shown off, with the glasses' question "Low light detected… Yes / No"
    open above it. Note `#switch-note`: "Off: the room gets dark and the glasses offer their own light."
  - The buttons are visible but do nothing.
- **Components**: new options that are off by default, so Stage 2 behaves exactly as before:
  - `doc-assistant`: `demo: <state>` opens the pop-up in that state and does not react to clicks;
  - `glasses-toast`: `title` / `text` show a notification at start, and `duration: 0` keeps it visible;
  - `light-switch`: `off: true` draws the switch in the off position.
- `src/stage-1.js`: imports `hint-button`, `german-letter`, `doc-assistant`, `glasses-toast` and
  `light-switch`; it no longer imports `room-lights`, `glasses-flashlight` or `hover-highlight`.
- `tests/smoke.spec.js`: the Stage 1 test checks that every menu is open, that there is no raycaster,
  and that a click on the letter changes nothing. New screenshot `stage-1-demo.png`, which replaces
  `stage-1-dark/light/popup.png`. The Stage 2 letter test got a longer timeout (slow software
  rendering); its steps are unchanged. All 6 tests pass.

## 9. Iteration 6 (2026-12-15): nothing head-locked in Stage 1

Requested by the group: in Stage 1 nothing should be in view space (head-locked). All content must
be world-locked or object-anchored, as in the tutorial's example scene, so the user can walk
around (WASD / thumbstick) and look at the scene without anything stuck in front of their face.
Stage 2 was not changed.

- **`#toast`** ("Done! It's in your calendar.") was a child of the camera, so it stayed in front
  of the view. It drew on top of everything (`depthTest = false`). It now sits **world-locked** in
  the room at `-0.6 1.45 -1.15` (left of the letter's pop-up, above the letter note) with
  `face-camera`, so it stays readable. The suggested start position `0.6 1.45 -1.15` (on the right)
  covered the light question's Yes button and the switch in the screenshot, so we used the mirror
  position on the empty left side.
- **`glasses-toast`**: new option `onTop` (default `true` = drawn on top, as before in Stage 2).
  Stage 1 sets `onTop: false`, so the toast keeps the normal depth test and real objects in front
  of it hide it, like everything else in the room.
- **Kept head-locked on purpose:** `#glasses-light`. It is a physical light on the glasses, so it
  follows the head.
- **Checked:** every other element is world-locked (floor, wall, desk, light switch with
  `#light-prompt` and `#switch-note`) or object-anchored to the letter (`#doc-hint`, `#letter-note`).
  The hands are the tracked controllers.
- `stage-1/index.html` comments updated (they described the toast and the light question as head-locked).
- `tests/smoke.spec.js`: the Stage 1 test checks that `#glasses-light` is the only child of the
  camera and that the toast keeps the depth test. Screenshot `stage-1-demo.png` updated.

## 10. Iteration 7 (2026-12-17): fixes from the heuristic evaluation

A heuristic evaluation (Nielsen's 10 heuristics, severity 0–4) of Stage 2 is in
[HEURISTIC_EVALUATION.md](HEURISTIC_EVALUATION.md). It found 18 problems; this iteration fixes the
five with the highest priority. The numbers below are the finding numbers in that file.

| Finding | Heuristic | Severity | Problem | Change |
| ------- | --------- | -------- | ------- | ------ |
| #1 | H2 Match with the real world | 3 | The calendar entry ("Anmeldung · Bürgeramt · Mon 12 Oct, 09:30") looked like a booked appointment, but the letter says Diego still has to book one | The step is now a **reminder to book**: "Remind you to book the Bürgeramt appointment?" → **Yes, remind me** / No, thanks → notification "Reminder set. … Deadline: 15 Oct (not booked yet)". Same in Spanish and in Stage 1 |
| #2 | H3 User control and freedom | 3 | The language could not be changed after choosing it | A button next to X (**In Spanish** / **In English**, it names the other language) switches the summary and translation at once; the letter has already been read |
| #3 | H8 Aesthetic and minimalist design | 3 | Body text too small to read comfortably | Pop-up 0.62 × 0.7 m → 0.74 × 0.86 m and the canvas at 1400 instead of 1800 px per metre: body text is **29 % bigger** (22 mm instead of 17 mm). The text area now follows the card's size (`BODY_TOP` / `BODY_BOTTOM` in `doc-assistant.js`), so Stage 1's smaller copy still fits. The pop-up sits 0.68 m above the letter (was 0.6) so it doesn't cover the paper, and the head-locked notification moved up (y 0.3 → 0.37) so it doesn't cover the pop-up's title row |
| #4 | H5 Error prevention | 3 | In gaze mode (1.2 s dwell), looking at the paper while the pop-up was open closed it | Selecting the letter while the pop-up is open does nothing; only X closes it (all input modes, for consistency) |
| #11 | H9 Recover from errors | 2 | The letter could be read in a pitch-dark room; the light feature and the letter feature were not connected | New state **dark**: choosing a language in a dark room with the glasses' light off shows "Too dark to read the letter. Turn on the light of the glasses? I'll start reading as soon as there is light." with **Light on** / **Not now**. Light on → the glasses' light turns on and the analysis starts by itself. Not now → "Turn on a light, then choose a language again." with the language buttons. The head-locked low-light question hides meanwhile, so the two don't overlap |

### Changed files

| File | Change |
| ---- | ------ |
| `src/components/doc-assistant.js` | Reminder texts (en / es), language switch (`doc-lang-switch`), letter clicks ignored while open, text area derived from the card size + `px` option (default 1400), `flashlight` option, state `dark` with `doc-light-yes` / `doc-light-no`, starts the analysis on `lighting-changed` / `glasses-light-changed` |
| `src/components/glasses-flashlight.js` | Emits `glasses-light-changed`; `turnOn()`; hides its question on `light-needed` (the pop-up asks instead) |
| `stage-2/index.html` | Bigger pop-up, new buttons `#doc-lang-switch`, `#doc-light-yes`, `#doc-light-no`, "Yes, remind me", `flashlight: #head`, notification at y 0.37 |
| `stage-1/index.html` | Reminder wording on the button and the notification (layout unchanged) |
| `tests/smoke.spec.js` | New test "fixes from the heuristic evaluation (#1, #2, #4, #11)"; all 7 tests pass |
| `docs/screenshots/` | Refreshed; new `stage-2-9-too-dark.png`, `stage-2-10-reminder.png` |
| `README.md`, `docs/HEURISTIC_EVALUATION.md` | Describe the changes; findings marked as fixed |

### Still open

- **#4, second part:** in gaze mode, a dwell on "Yes, remind me" while reading the box above it
  still sets the reminder. A longer dwell or an undo (#10) would fix it.
- With the room dark and the summary open, the head-locked low-light question (#light-prompt)
  can still cover the right edge of the pop-up.
- Not yet tested on a headset (text size, reach of the new buttons).
- The other findings (#5–#10, #12–#18) are unchanged.
