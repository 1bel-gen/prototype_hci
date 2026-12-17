# Use of AI tools

## Tools

| Tool                                        | Version / model                       | Date       | Used for                                                                                                                                     |
| ------------------------------------------- | ------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code (agentic coding tool in VS Code) | Claude Opus 5.5 (`claude-opus-5-5`)   | 2026-12-14 | Turning the tutorial repo into the BureaucracyLens prototype: Stage 2 flow (iteration 1); renaming, Stage 1 items + flashlight, calendar step (iteration 2); wall light switch (iteration 3); Stage 1 without description cards, with the letter's pop-up (iteration 4). Code, the German letter and translation texts, tests, documentation |
| Claude Code (desktop app) | Claude Opus 5.5 (`claude-opus-5-5`) | 2026-12-17 | Heuristic evaluation draft (`docs/HEURISTIC_EVALUATION.md`), iteration 7 fixes of its top findings, GitHub Pages workflow, merging the prototype branch into `main` |

The starting point is the course repository
[HCI-TUB/hci-intro-a-frame](https://github.com/HCI-TUB/hci-intro-a-frame), written by the tutors (not by us or by AI).

## AI declaration (which parts were made with AI)

Most of the code of this deliverable was written by an agentic tool. In the source, every
AI-generated block starts with `AI-generated (Claude Code, Claude Opus 5.5, 2026-12-14): …` and ends with
`End of AI-generated code` (JS `//` comments, HTML `<!-- -->` comments).

| File / part                                                         | Created or modified by AI                                       |
| ------------------------------------------------------------------- | --------------------------------------------------------------- |
| `src/components/doc-assistant.js`                                   | created (whole file)                                            |
| `src/components/german-letter.js`                                   | created (whole file)                                            |
| `src/utils/canvas-text.js`                                          | created (whole file)                                            |
| `src/components/room-lights.js` (iteration 2)                       | created (whole file)                                            |
| `src/components/glasses-flashlight.js` (iteration 2)                | created (whole file)                                            |
| `src/components/glasses-toast.js` (iteration 2)                     | created (whole file)                                            |
| `src/components/doc-assistant.js`: calendar question (iteration 2)  | modified                                                        |
| `src/components/german-letter.js`: `glow` property (iteration 2)    | modified                                                        |
| `stage-1/index.html`: whole scene below the header (iteration 2)    | rebuilt: kitchen objects replaced by desk, folder, letter, 5 description cards, dark room + flashlight |
| `src/stage-1.js`: component imports (iteration 2)                   | modified                                                        |
| `stage-2/index.html`: calendar buttons, `#toast`, bigger pop-up (iteration 2) | modified                                              |
| `tests/smoke.spec.js`: Stage 1 test (iteration 2)                   | created (replaces the kitchen test)                             |
| `package.json`, `package-lock.json`: name (iteration 2)             | modified                                                        |
| `src/components/light-switch.js` (iteration 3)                      | created (whole file)                                            |
| `src/components/glasses-flashlight.js`: ask mode (iteration 3)      | modified                                                        |
| `src/components/german-letter.js`: `darkGlow` (iteration 3)         | modified                                                        |
| `stage-2/index.html`: switch, light question, lighting (iteration 3) | modified                                                       |
| `tests/smoke.spec.js`: wall switch test (iteration 3)               | created                                                         |
| `stage-1/index.html`: cards removed, pop-up + pointer input added (iteration 4) | modified                                            |
| `src/stage-1.js`: imports (iteration 4)                             | modified                                                        |
| `tests/smoke.spec.js`: Stage 1 test (iteration 4)                   | rewritten                                                       |
| `stage-1/index.html`: static demo scene with open menus + notes (iteration 5) | rewritten                                          |
| `src/components/doc-assistant.js`, `glasses-toast.js`, `light-switch.js`: `demo`, `title`/`text`/`duration: 0`, `off` options (iteration 5) | modified |
| `src/stage-1.js`, `tests/smoke.spec.js`: imports, Stage 1 test (iteration 5) | modified / rewritten                              |
| `stage-1/index.html`: `#toast` moved out of the camera, world-locked + `face-camera`, comments (iteration 6) | modified                     |
| `src/components/glasses-toast.js`: `onTop` option (iteration 6)     | modified                                                        |
| `tests/smoke.spec.js`: Stage 1 check "nothing head-locked except the light" (iteration 6) | modified                             |
| `stage-2/index.html`: the `#letter` block (letter, folder, pop-up, buttons) | created; also removed the kettle, mug, recipe and plant  |
| `src/stage-2.js`: component imports                                 | modified                                                        |
| `tests/smoke.spec.js`: test "German letter → offer → …"             | created (replaces the kettle/plant/recipe test)                 |
| `index.html`: title, heading, Stage 1 + Stage 2 link texts          | modified                                                        |
| `.gitignore`, `docs/CHANGES.md`, `docs/screenshots/`, this file      | created                                                         |
| Text content: the German letter, its English and Spanish translation and summary | generated by AI (fictional letter, mocked AI output) |
| `docs/HEURISTIC_EVALUATION.md`                                      | first draft generated by AI (Nielsen's 10 heuristics, 18 findings), reviewed by us |
| `.github/workflows/pages.yml`                                       | created (GitHub Pages deploy)                                   |
| `src/components/doc-assistant.js`: iteration 7 fixes (reminder wording, language switch, bigger text, letter click while open, dark-room state) | modified |
| `src/components/glasses-flashlight.js`: `glasses-light-changed`, `turnOn()`, `light-needed` (iteration 7) | modified |
| `stage-2/index.html`: bigger pop-up, buttons `#doc-lang-switch`, `#doc-light-yes`, `#doc-light-no`, notification position (iteration 7) | modified |
| `stage-1/index.html`: reminder wording (iteration 7)                | modified                                                        |
| `tests/smoke.spec.js`: test "fixes from the heuristic evaluation" (iteration 7) | created                                             |
| `docs/screenshots/` (refreshed, 2 new), `docs/CHANGES.md` section 10, `README.md` (iteration 7) | modified / created                  |

**Not AI:** the concept, persona, user journey and storyboard (task 2-2-1) are our own work. The
remaining components (`hint-card`, `hint-button`, `hover-highlight`, `face-camera`, input handling …)
come unchanged from the course repo.

**Checked by us:**

- **Code review:** Rodrigo Guerra reviewed the code.
- **Testing:** all group members tested the prototype on a computer running Ubuntu.
- **Content:** we checked the German letter and its translations.
- **Review of AI output:** we reviewed every AI-generated piece of code and every AI-generated
  document, and made changes where needed.

## How we used the agent (strategy)

1. **Context first.** The agent got three documents: the grading sheet, our task 2-2-1 (journey,
   persona, storyboard) and the tutorial slides (Session 3). It then read the existing repo (scenes,
   components, tests) before changing anything, so it could reuse the tutorial's patterns
   (`hint-card`, `hint-button`, the `kettle-assistant` state machine, invisible hit boxes, `.interactive`).
2. **One scoped request.** Instead of "build the whole storyboard", we asked for one core interaction
   (as the brief says): remove the kitchen objects, put a German letter on the table, and show a pop-up
   with the translation and summary. Storyboard panels 1, 4 and 5 (flashlight, voice on the train,
   calendar) were deliberately left out.
3. **Run and look after each change.** The agent built the app (`npm run build`) and ran the Playwright
   smoke tests, which take screenshots. It inspected the screenshots and then adjusted layout and readability.
4. **Git as a safety net.** The working tree was clean (one commit) before the agent started, so
   every change can be reviewed with `git diff` and undone with `git restore .`.

### Prompts (verbatim)

**Iteration 1:**

> we are going to try to follow the third slide of task2-2-1 pdf
> first delete all the object and there will be a document writing in german on the table, have a
> pop-up come out of this document showcasing the translation and summarization features in the
> glasses and dcoument all the changes that you do it

(+ attached: `Grading_Sheet_Clickable_Prototype_AI.pdf`, `task_2-2-1.pdf`, `Session_3.pdf`)

> yes commit and push it

**Iteration 2:**

> first change the title of kitchen asssistant and write BureaucracyLens
> in the stage 1 add the descritption of the all items and the items that we are going to use in
> the stage 2 , add flaslight that it is ued when it is darked.
> And when the user click on Summary add a button who ask to the user if he want to add an
> appointment in his calendar (if the document have a deadlines). And if the user said yes show a
> notification who said it s done.

> yes commit and push it

**Iteration 3:**

> now add an interuptor on the wall, when it s turn on nothing change and if it s turn off the room
> become darker and a message appeare to ask to the user if he want to turn on the ligths of the
> glasses, and if he said yes an light like you do in stage 1 appeare.

**Iteration 4:**

> Delete the description of thr¡e folder, desk all items, flashlightOn and German letter and add
> what you show us when the user click on the document

**Iteration 5:**

> in stage one make every object show a little note with its functionality basically just have its
> menu open. it shouldnt work - its puerely a demonstration of features. a proof of concept almost.
> dont make any changes to stage 2.

**Iteration 6** (a structured prompt written by us, shortened here; full text in the conversation log):

> Task: change ONLY Stage 1 (stage-1/index.html) so that nothing is in view space (head-locked).
> Every piece of content must be world-locked or object-anchored, like in the tutorial's example
> scene, so the user can walk around (WASD / thumbstick) and look at the scene without anything
> stuck in front of their face. […] 1. Move #toast out of #head and out of #rig. Make it
> world-locked next to the letter (start around position="0.6 1.45 -1.15") and add face-camera […]
> 2. […] add an option to glasses-toast (e.g. a schema property `onTop`, default true) and set it
> to false in Stage 1 […] 3. Leave #glasses-light inside #head […] 4. Check that every other
> element in Stage 1 is world-locked or object-anchored. […] 5. Update the comments […],
> docs/CHANGES.md, and AI.md […] Do NOT: change Stage 2 or its flow, add new features or rename
> things, commit dist/ or test-results/ […] Don't commit — I'll review first.

### Problems the agent ran into and how they were solved

| Problem                                                                                                       | Solution                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| The bundled MSDF font has only 95 ASCII glyphs: no ä ö ü ß € §, so a German letter cannot be shown with A-Frame `text` | Letter and pop-up body are drawn on `<canvas>` textures (system fonts). Title and buttons still use the tutorial components     |
| No browser available for Playwright                                                                           | Installed Playwright's Chromium (`npx playwright install chromium`)                                                               |
| New test timed out (software WebGL + 5 screenshots is slow)                                                   | Longer timeout for that test only, and a longer mocked delay in the test so the "processing" screenshot shows the processing state |
| First screenshots: paper looked grey, summary text small with empty space                                     | Slight self-illumination for the paper (`emissiveMap`). Text starts 20 % larger and shrinks automatically until it fits            |
| The old Stage 2 test referenced removed objects                                                               | Replaced it with a test of the new flow                                                                                           |
| Iteration 2: Stage 1 is a scene without pointing/clicking, so the flashlight needs another input              | Automatic switch on low light (as in the storyboard), plus keyboard toggles L (room light) and F (flashlight)                     |
| Iteration 2: first screenshot of Stage 1: the items overview overflowed its card, the head-locked flashlight card covered the letter's card, and the beam lit the wall instead of the desk | Shorter overview text; status card moved to the top right of the view; spot light tilted 25° down like a headlamp |
| Iteration 2: the calendar notification was cut off and covered the pop-up's buttons                           | Text shrinks to fit; notification moved to the top of the view                                                                     |
| Iteration 3: Stage 1's flashlight turns on by itself, but here the user should be asked                       | Same component, new `mode: ask` that shows a Yes/No question instead (Stage 1 keeps `auto`)                                        |
| Iteration 3: the paper's self-light (added so it reads well in daylight) made it glow in the dark             | `darkGlow`: the self-light drops while the room is dark                                                                             |
| Iteration 3: first screenshot: question title collided with its tag, "Yes, light on" overflowed the button    | Tag removed, labels shortened to Yes / No                                                                                          |
| Iteration 5: Stage 1 should show the menus without Stage 2 changing                                           | Opt-in component options (`demo`, `off`, `duration: 0`) with defaults that keep Stage 2's behaviour; all Stage 2 tests still pass |
| Iteration 6: at the suggested position `0.6 1.45 -1.15` the world-locked toast covered the light question and the switch | Mirror position `-0.6 1.45 -1.15` on the empty left side; checked in the screenshot |

Note: in the headless test screenshots the MSDF titles look garbled. That is a rendering artefact of
the software renderer (the unchanged event log looks the same) and does not happen in a normal browser.

## Group notes on the strategy (from the main branch, unchanged)

Main strategy: Is to ask to the agent to do on precise task. After we look what he do and decide to correct if it make wrong, keep if it's good for us and ask for another task. 

First we ask to the agent to add a document in the scene, and to add the possibility for the user to summarize it and translate it.

After we see the result and decide to add some interaction of our app.  
Like if the user is in a dark environement use the flashlight of our Idea.
When the user decide to summary the document and it have a deadlines in this document, the agent will ask to the user if he want to add this deadlines on his calendar.

We see that the agent don't understand our demend about the light, so we decide to add an interuptor on the wall to bellow to the user to turn on or off the light. Like this the agent can detect when the environement become darker and can ask to the user if he want to use the flashlight of glasses. 
And to delete things in the Stage 1 because he add lot of elements we don't need to have.

