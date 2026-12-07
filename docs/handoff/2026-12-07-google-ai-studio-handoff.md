# Handoff: My Safety Island — new interactive features (for Google AI Studio)

This note hands over the work in progress on **My Safety Island (SHE for ASD)**, a web app that teaches autistic children body safety, emotions, puberty and relationships. Read it fully before changing code. Everything you need is in the repo `Ystan35/she-for-asd` on GitHub.

## 1. The app in one paragraph
A static web app with no build step and no framework. The entry page is `app/test-mini13.html`, and plain ES5-style JavaScript lives in `app/js/*.js`. Each feature file is an IIFE that builds its own DOM and wraps the global `showPage(pageId)` (defined in `app/js/voice-and-scenarios.js`) to show or hide its page. Text comes in three languages, `currentLang` = `en` / `my` (Malay) / `zh` (Chinese). Speech goes through `(window.msiAutoSpeak || speak)(text)`. Colours come from CSS variables `--nu-*` (see `app/new-ui.css`). A service worker (`app/sw.js`) gives offline use, and files listed in `app/offline-assets.json` → `core` are pre-cached. Deployed on Vercel. Tests run in Playwright: `cd tests && npm install && npm test` (`tests/run.js`, one big file).

## 2. Rules every change must follow
- **The audience is autistic children.** Tap-based only (no dragging), touch targets ≥ 44 px, one idea at a time, calm motion, and respect `prefers-reduced-motion`, Focus Mode (`body.focus-mode`) and the "Softer screen" setting (`html.msi-soft`).
- **Never** show "wrong", "fail" or "you look …". A gentle redirect or hint instead.
- **Privacy:** everything stays on the device. The camera or mic starts only after a tap and stops on **every** way of leaving: `showPage` to another page, Back, the phone's Back (handled by `msiBack`), tab hidden, language change, dialog close. A stream that arrives after leaving must be stopped at once (use a "run token" counter; see `app/js/emotion-mirror.js`). No frames or audio are saved or sent.
- **New topic checklist:** add the topic to every per-topic table:
  - `content-translations.js`: `subModulesData` item, plus `subX_Y` keys in en/my/zh. A test checks the three languages have identical keys.
  - `boundaries-and-touch.js`: the `openSubModule` branch.
  - `progress-and-reports.js`: `SUB_PAGES`.
  - `badge-icons.js`
  - `audio-descriptions.js`: `TOPIC_DESC` in en/my/zh.
  - `guidance-and-navigation.js`: `SKIP`, when the page has its own hint.

  Every new script needs a `<script>` tag in `test-mini13.html` **and** an entry in `offline-assets.json` → `core`, which a test checks. Large lazy-loaded model files do *not* go in `core`.
- **Cache name:** when you change cached files, bump `CACHE_NAME` in `app/sw.js` **and** the two hard-coded names in `app/js/offline-and-backup.js` (a test checks they match). Current value on the feature branch: `msi-offline-v20`.
- Write tests first and keep the full suite green. Two tests (a desktop layout check and "Question-specific memory feedback") are timing-flaky on slow machines. If one fails, re-run it on its own before blaming your change.

## 3. Branches and pull requests
| Branch | State |
|---|---|
| `main` | Live site. |
| `feat/emotion-mirror-balloon-breath` | **PR #14 open**, waiting for the owner to merge. Emotion Mirror + Balloon Breath. 123 tests pass. |
| `feat/privacy-house-stop-sign` | Built on top of the PR #14 branch. Pushed with the commits below. Merge PR #14 first, then open a PR for this branch. |

Commits on `feat/privacy-house-stop-sign` beyond PR #14:
- `9247b94` docs: design and plan (read these first)
  - `docs/superpowers/specs/2026-12-07-privacy-house-and-stop-sign-design.md`: the agreed design, including two "added on request" sections.
  - `docs/superpowers/plans/2026-12-07-privacy-house-stop-sign.md`: the task plan.
- `4daa46b` Balloon Breath in the Calm dialog (Task 1, done, 126 tests).
- `0195364` Privacy House, topic 1-3 (Task 2, done, 130 tests).

## 4. What is already built
- **Emotion Mirror** (topic 3-5, `app/js/emotion-mirror.js`)
  - The child copies a cartoon face (happy, sad, angry, scared) in the front camera. Scoring uses face-api (`app/vendor/face-api/`, `window.msiMirrorScore`).
  - The meter is full at a smoothed score ≥ 0.5 held 1 s, with one celebration per success.
  - **My faces:** one photo per feeling is kept in memory only. After all four, a panel shows each cartoon next to the child's photo. Photos are cleared on leaving.
- **Balloon Breath** (`app/js/balloon-breath.js`)
  - Blowing into the mic inflates a balloon: Web Audio RMS, with a 1 s noise-floor calibration and threshold `min(max(3×floor, 0.02), 0.1)`.
  - The balloon never shrinks and floats away after 4 s of blowing. Press-and-hold also works.
  - **Speech gate:** while the app is speaking, the mic is ignored. This only counts within 8 s of the balloon's own speech (`msiBalloonSpeechWindowMs`), because a Chrome bug can leave the speaking flag stuck.
  - The iOS AudioContext is created inside the tap.
  - Mounts in two places through `window.msiBalloonMount(host, opts)`: the Deep Breathing page and the **Calm dialog** (`app/js/comfort-core.js`, the "🎈 Use my breath" button under the ring).
- **Privacy House** (topic 1-3, `app/js/privacy-house.js`)
  - A house with a living room (public) and a bedroom and bathroom (private, with doors).
  - Six action cards. The child taps a card, then a room.
  - Rules in `window.msiPrivacyCheck(action, room, doorClosed)` → `'ok' | 'closeDoor' | 'tryPrivate' | 'anywhere'`.
  - Hook for the hint task: `window.msiPrivacyHouseStep()` returns `0` (no card picked), `1` (private card picked, needs a closed door) or `2` (ready to tap a room).
- **Permissions-Policy header:** set to `camera=(self)` in `vercel.json`, `app/vercel.json` and `server.js`. The microphone is not restricted.

## 5. What is left
### Task 3: "Stop!" hand sign (topic 2-5). Half-built, **not in the repo**
This work exists only as uncommitted files on the owner's computer. It has not been reviewed, and the tests were never run to completion:
- `app/js/stop-sign.js` (214 lines). It has the camera lifecycle, `msiStopSignStep()` and `msiStopSignLastPalmAt()` hooks, a fallback, a celebration and a finish panel.
- `app/vendor/mediapipe/`: `@mediapipe/tasks-vision` 1.3.0 (`vision_bundle.mjs`, `wasm/vision_wasm_internal.js` and `.wasm`), plus `gesture_recognizer.task` (float16). About 22.7 MB, Apache-2.0. These files must stay out of `offline-assets.json` → `core`.
- Edits to the topic tables for 2-5, and four tests in `tests/run.js` ("Stop sign: …").

**The 22.7 MB download is bigger than the ~10 MB the design said.** The owner should agree to this size before it ships.

If those files are not available to you, rebuild from the spec (section "2. Stop! hand sign"):
- Use MediaPipe Gesture Recognizer in VIDEO mode on a ~150 ms `setTimeout` chain.
- The `Open_Palm` score must be ≥ 0.6 and held 1000 ms. Then the scene picture steps back, praise is spoken and the next of 3 scenes appears.
- After 3 scenes, show a "You can say STOP!" panel with Play again.
- No camera or model: a friendly message plus an "I showed STOP" button.
- Copy the camera lifecycle from `emotion-mirror.js` exactly.
- In tests, stub the recognizer with `window.msiGestureRecognizerStub` and use a `canvas.captureStream()` camera, so the model never loads.

### Task 4: the guide that doubles as the hint (all four activities)
Use the existing guide system in `app/js/game-guides.js` (the "How to play" panel with steps, Listen and **Show me**).

- **First visit:** the guide opens automatically on the first visit to each activity, and a Steps button reopens it.
- **Hint:** when the child hesitates, the step they are on is highlighted and spoken, and its demo replays. The guide *is* the hint, so there is no separate hint text.
  - Hesitation time: the existing parent setting, 12 s by default.
  - Camera and mic activities: 8 s with nothing detected.
  - Never show the hint while a dialog or guide is open.
- **Steps per activity** (full detail in the spec's "Guide that doubles as the hint" section):
  - **Privacy House:** tap a picture → close the door of a private room → tap the room. Use `msiPrivacyHouseStep()`.
  - **Stop! sign:** Start camera → hold up an open hand ✋ → say "Stop, I don't like that". Use `msiStopSignStep()` and `msiStopSignLastPalmAt()`.
  - **Emotion Mirror:** pick a face → Start camera → copy the face.
  - **Balloon:** Start microphone → blow slowly → or hold the balloon. The hold hint appears after 8 s without blowing. This applies in both hosts.
- **Reduced motion / Focus Mode:** show a still picture with the step text instead of the animation.

### Task 5: finish
- **README:** add rows for Module 1 (Privacy House) and Module 2 (Stop! sign), plus a line that the Stop! page downloads a hand model (about 23 MB) the first time.
- **Review and verify:** a code review of the whole branch, then a browser check at 375 px in all three languages.
- **Ship:** push and open the PR.

## 6. Not verified yet (all features)
- Nothing has been tried with a **real camera or real microphone**. The app's test browser blocks both, so all checks used stubs.
- Nothing has been tried on an **iPhone or Android** device.
- The mic sensitivity (the numbers above) may need tuning on real devices.
- **Emotion Mirror Angry:** it scored low on the app's cartoon-style lesson pictures. It needs a real-face check.
- **Privacy House pictures:** they are the app's own lesson images. Reading (📚) and underwear (🩲) use emoji because no suitable picture exists, and the owner may want to replace them.

## 7. How to run locally
```
cd "SHE for ASD"
python -m http.server 8765 --directory app
```
Then open `http://localhost:8765/test-mini13.html`. If an old version loads, go to DevTools → Application → Service workers → Unregister, then reload. Tests: `cd tests && npm test`.
