# BureaucracyLens: smart-glasses prototype (based on the A-Frame Example App for HCI Intro)

**Our prototype is Stage 2.** A German official letter lies on the table. Select it, and a pop-up
in the glasses offers help, translates the letter (English or Spanish) and summarises it: deadline,
documents to bring, consequences, and "anything sketchy?". The same points are highlighted on the paper.
After the summary, it offers a calendar reminder to book the Bürgeramt appointment and confirms with a notification.
The language can be switched at any time, and in a dark room the pop-up asks for the glasses' light before reading.
A light switch on the wall turns the room light off: the room gets dark, and the glasses ask
whether to turn on their own light.
It follows the storyboard of task 2-2-1 (panels 2, 3 and 5). The AI output is mocked.

**Stage 1** is a static feature demo (proof of concept): nothing in it can be clicked. Every
object already shows its menu open, with a short note on what it does: the letter's pop-up on the
Summary with the reminder question, the "Reminder set." notification, and the light switch (off)
with the glasses' "Low light detected" question, while the glasses' light shines on the desk.

- What changed, and why: [docs/CHANGES.md](docs/CHANGES.md)
- Heuristic evaluation and the fixes it led to: [docs/HEURISTIC_EVALUATION.md](docs/HEURISTIC_EVALUATION.md)
- Screenshots: [docs/screenshots/](docs/screenshots/)
- **AI declaration** (tools, AI-generated files, strategy, prompt): [AI.md](AI.md). Most of the
  prototype code was written with Claude Code (Claude Opus 5.5, 2026-12-14). AI-generated blocks
  are marked in the source with `AI-generated (…)` / `End of AI-generated code` comments.

The original tutorial README follows.

---

# A-Frame Example App for HCI Intro

This small A-Frame app has two scenes: one demonstrates the fundamentals of 3D positioning, and the other introduces basic interactions.
It uses JavaScript, [A-Frame](https://aframe.io) 1.8, and [Vite](https://vite.dev).

Vite provides a development server with HTTPS for WebXR.

## Run it

Clone the repository:

```bash
git clone https://github.com/HCI-TUB/hci-intro-a-frame.git
cd hci-intro-a-frame
```

Alternatively, clone it with your preferred Git GUI. From a terminal in the repository folder, run:

```bash
npm install
npm run dev
```

Open the printed `https://localhost:5173` URL and accept the certificate warning. The landing page links to both scenes.

**Desktop controls:** WASD to walk, drag the mouse to look, click to interact (Stage 2).

## URL parameters

| Parameter      | Effect                                                                              |
| -------------- | ----------------------------------------------------------------------------------- |
| `?debug=1`/`0` | Debug helpers on/off (grid, axes, position labels in Stage 1; event log in Stage 2) |
| `?input=gaze`  | Stage 2: head-gaze ring with 1.2 s dwell selection instead of mouse / controllers   |

## Try it on a Meta Quest

1. **Same Wi-Fi:** `npm run dev`, open the printed `https://<laptop-ip>:5173` in Quest Browser, then _Advanced → Proceed_. (University Wi-Fi often blocks this.)
2. **USB:** enable developer mode on the Quest, install `adb`, plug in, run `npm run quest:usb`, then open `https://localhost:5173` on the Quest.
3. **Static deploy:** `npm run build` creates `dist/`, which works on any static host. `.github/workflows/pages.yml` publishes it to GitHub Pages: enable _Settings → Pages → Source: GitHub Actions_, push to `main`, open the URL it prints. HTTPS comes for free.

In the headset use the **VR** or **AR** (passthrough, Quest 3) button at the bottom right. Controllers: trigger = click, **left thumbstick = walk**. The AR button only appears on devices that support passthrough AR (Quest 3/3S; in the Immersive Web Emulator choose a Quest 3 device profile).

## A-Frame inspector

Press `Ctrl+Alt+I` to open the A-Frame Inspector, drag things around and read off coordinates. **Inspector changes are not saved** — copy the values into your HTML. Vite reloads on save.

## Working with this

[The exercise ideas](docs/EXERCISES.md) offer starting points for modifying this sample.

## Project structure

```
index.html            landing page
stage-1/index.html    positioning scene (all layout is HTML attributes)
stage-2/index.html    interaction scene
src/stage-*.js        entry points: import 'aframe', then components
src/components/       one small, commented component per file
src/utils/            URL params, helpers
public/fonts/         local text font (no CDN needed)
docs/                 EXERCISES.md (students), INSTRUCTOR.md
tests/                Playwright smoke tests (npm test)
```
