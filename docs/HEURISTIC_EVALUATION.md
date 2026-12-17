# Heuristic evaluation: BureaucracyLens prototype

> AI-generated (Claude Code, Claude Opus 5.5, 2026-12-17): first draft of this evaluation, made by
> running the prototype and reading its code. To be reviewed and extended by the group.

## Method

- **Heuristics:** Nielsen's 10 usability heuristics.
- **Severity scale (Nielsen):** 0 = not a problem · 1 = cosmetic · 2 = minor · 3 = major (fix
  before the next version) · 4 = catastrophe (must fix).
- **What was tested:** Stage 2 (the prototype) end to end on desktop with a mouse: selecting the
  letter, English and Spanish, closing during the analysis, Summary and Translation tabs, the calendar
  question, reopening the saved result, the wall switch and the glasses' light. Stage 1 (static demo)
  was looked at as a whole. Gaze input (`?input=gaze`) was checked in the code only, not live.
- **Not tested:** a real headset (Meta Quest). Text size and button reach may feel different there.
- **Evaluators:** one so far. Nielsen recommends 3–5 evaluators, because each one finds a different
  part of the problems; group members should add their own findings to the table.

## What works well

- **The pop-up is anchored to the letter.** The information stays with the paper it describes and
  doesn't block the view while reading.
- **Highlights on the paper match the summary** (red = deadline, green = documents, orange =
  consequence). The user can check the AI's output against the original, which builds trust.
- **The agent proposes, the user decides:** translation, calendar and the glasses' light all ask first.
- **The deadline is the most visible thing** in the summary, which matches the persona's main goal.
- **Feedback on the calendar step:** a notification that hides itself, plus a lasting
  "✓ In your calendar" line in the summary.
- **Reopening is instant:** the saved result comes back without a second analysis.

## Findings

| #   | Heuristic                                           | Where                              | Problem                                                                                                                                                                                                                                                                                                                       | Sev. | Suggested fix                                                                                                                                                                     |
| --- | --------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | H2 Match with the real world                        | Summary → calendar question, toast | The letter says *"Book an appointment at the Bürgeramt before this date"*. The calendar entry reads *"Anmeldung · Bürgeramt · Mon 12 Oct 2026, 09:30"*, which looks like a real, booked Bürgeramt appointment. In fact it is only a reminder. Diego could believe he has an appointment and miss the real deadline. | 3    | Call it what it is: *"Add a reminder to book your Bürgeramt appointment?"*, with the toast saying *"Reminder set for Mon 12 Oct"*. Or, if booking is meant, show a booking step. |
| 2   | H3 User control and freedom                         | Pop-up after choosing a language   | The language can't be changed once chosen: the English / Spanish buttons disappear and there is no "back". Picking the wrong language means reloading the page.                                                                                                                                                          | 3    | Make the small "German → English" label a button that reopens the language choice (the result is mocked, so it can switch at once).                                               |
| 3   | H8 Aesthetic and minimalist design                  | Summary and Translation body text  | At the default distance the body text is very small compared with the buttons, and hard to read; the offer and analysis states leave half of the panel empty. Reading is the core task of this product.                                                                                                              | 3    | Larger body text with fewer words per line (or a larger panel placed closer); size the panel to its content in each state. Check on a headset.                                    |
| 4   | H5 Error prevention                                 | Gaze input (`?input=gaze`)         | *Found in the code, not seen live.* Gaze clicks after 1.2 s of looking. While the pop-up is open, a click on the letter **closes** it. Looking at the paper to compare the highlights, which is the intended behaviour, closes the pop-up after 1.2 s. Looking at "Yes, add it" while reading the box above it can also add the reminder by accident (Midas touch). | 3    | Ignore letter clicks while the pop-up is open (close only with X); use a longer dwell time, or a confirm step, for actions with consequences such as the calendar.               |
| 5   | H4 Consistency and standards                        | Spanish mode                       | The body is in Spanish, but the title ("Summary") and every button ("Yes, add it", "No, thanks", "Translation", X) and the low-light question stay in English. (Cause: the bundled font has no accented characters.)                                                                                                     | 2    | Draw the title and button labels on canvas, like the body, so they can be translated with accents.                                                                               |
| 6   | H4 Consistency and standards                        | Pop-up buttons                     | The Summary / Translation tabs sit at the bottom, below the Yes / No buttons, and look exactly like them. Tabs and actions can't be told apart. When Yes / No disappear, the layout jumps.                                                                                                                                | 2    | Put the tabs at the top under the title, styled as tabs; keep the calendar Yes / No inside the blue calendar box.                                                                |
| 7   | H1 Visibility of system status / H3 Control         | X during the analysis              | X during the analysis only hides the pop-up: the analysis continues and the pop-up comes back on its own a few seconds later. Nothing shows that work continues, and there is no way to cancel.                                                                                                                         | 2    | Show a small "Analysing…" badge on the letter while hidden; offer "Cancel" in the analysis state.                                                                                 |
| 8   | H6 Recognition rather than recall                   | Start of Stage 2                   | Nothing in the scene tells a first-time user to select the letter, and the hover feedback is hard to notice. Smart glasses would detect the letter themselves.                                                                                                                                                         | 2    | A small object-anchored hint at the letter: *"German letter detected – select to translate"*, which also shows the storyboard's "context" step.                                  |
| 9   | H3 User control / H6 Recognition                    | Light switch, glasses' light       | After answering "No" to the light question, the only way to turn the glasses' light on is the F key, which is not shown anywhere. Once on, nothing shows it is on or how to turn it off.                                                                                                                                | 2    | A small status icon for the light, which can be selected to toggle it.                                                                                                            |
| 10  | H3 User control and freedom                         | Calendar question                  | Both answers are final: "Yes" can't be undone and "No" is never asked again.                                                                                                                                                                                                                                              | 2    | "Undo" in the notification; keep a small "Add reminder" link after "No".                                                                                                          |
| 11  | H9 Recognise, diagnose and recover from errors      | Whole flow                         | Only the happy path exists. There is no state for a letter that can't be read (too dark, blurry, not German, no deadline). The letter can be analysed in a pitch-dark room as if nothing were wrong, so the light feature and the letter feature don't connect.                                                     | 2    | Connect them: selecting the letter in the dark shows *"Too dark to read the letter – turn on the glasses' light?"*. Add one error state for an unreadable letter.             |
| 12  | H5 Error prevention / H2 Match with the real world  | Summary ("Anything sketchy? No")   | The AI states its conclusions with full certainty and gives no hint that a machine translation of a legal letter can be wrong. Diego may act on a mistake.                                                                                                                                                              | 2    | A short note such as *"AI summary – check the highlighted parts on the letter"*, which also points the user to the existing highlights.                                         |
| 13  | H2 Match with the real world                        | Badge "Saved on glasses · 1 / 20"  | "1 / 20" is unexplained: 1 of 20 what? Is there a limit, and what happens at 20?                                                                                                                                                                                                                                         | 1    | *"Saved offline (1 of 20 slots)"*, or drop the counter.                                                                                                                           |
| 14  | H7 Flexibility and efficiency of use                | Language choice                    | The language is asked for every letter; there is no remembered preference.                                                                                                                                                                                                                                              | 1    | Remember the last language and start straight away, with the option to change it (see #2).                                                                                        |
| 15  | H10 Help and documentation                          | Landing page                       | The Stage 1 link still says *"The items … and the flashlight for the dark"*, but Stage 1 is now a static feature demo.                                                                                                                                                                                                  | 1    | Update the text, e.g. *"Stage 1 · Feature overview (not interactive)"*.                                                                                                           |

### Stage 1 (static feature demo)

| #   | Heuristic                         | Problem                                                                                                                                                                               | Sev. | Suggested fix                                                                                       |
| --- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------- |
| 16  | H4 Consistency and standards      | Buttons look clickable but do nothing, and the scene itself doesn't say it is a demo.                                                                                                  | 2    | A world-locked title *"Feature overview – not interactive. Try Stage 2."*; grey out the buttons.    |
| 17  | H1 Visibility of system status    | *"Done! It's in your calendar."* is shown next to the still-open *"Add the appointment to your calendar?"* question, so two states that can't exist together appear at once. | 2    | Show the summary in its "after Yes" state (with the ✓ line), next to the notification.              |
| 18  | H6 Recognition rather than recall | The notes don't show an order, so the scene shows features but not the flow between them.                                                                                              | 1    | Number the notes 1 → 4 in the order of the user journey.                                            |

## Priorities for the next iteration

1. ✓ **#1** Make the calendar entry clearly a reminder to book, not a booked appointment.
2. ✓ **#2** Let the user change the language.
3. ✓ **#3** Make the summary and translation readable.
4. ✓ **#4** Fix gaze input so that reading the letter doesn't close the pop-up (first part).
5. ✓ **#11** Connect the dark room to reading the letter.

Each fix should be recorded in `docs/CHANGES.md` with a reference to the finding number, as
evidence of iteration based on this evaluation.

## Iteration 7: what was fixed (2026-12-17)

The five priorities (✓ above) were fixed in iteration 7. What changed, the new screenshots and
what is still open are in [CHANGES.md, section 10](CHANGES.md#10-iteration-7-2026-12-17-fixes-from-the-heuristic-evaluation).
In short:

- **#1** The calendar step is now a reminder to book ("Remind you to book the Bürgeramt appointment?",
  "Reminder set. … not booked yet").
- **#2** An "In Spanish / In English" button next to X switches the result's language at once.
- **#3** Bigger pop-up and 29 % bigger body text.
- **#4** Selecting the letter while the pop-up is open no longer closes it. Still open: a gaze dwell
  on "Yes, remind me" can set the reminder by accident.
- **#11** In a dark room the pop-up asks to turn on the glasses' light and starts reading once
  there is light.

