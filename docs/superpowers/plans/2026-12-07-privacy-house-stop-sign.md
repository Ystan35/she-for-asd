# Privacy House, Stop! Sign, Calm Balloon, Guide-as-hint — Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans. One task at a time; each ends with `cd tests && npm test` green (baseline 123 pass / 0 fail). Don't commit.

**Spec:** `docs/superpowers/specs/2026-12-07-privacy-house-and-stop-sign-design.md` (all sections, including the two "added on request" sections).

**Pattern references:** `app/js/emotion-mirror.js` (camera lifecycle, run token, showPage wrapper, TXT per language, injected styles), `app/js/balloon-breath.js` (mic lifecycle, speech gate), `app/js/my-circles.js` (DOM built in JS).

## Global Constraints
- Tap-based only (no dragging). 44 px touch targets. `--nu-*` colours. EN/MY/ZH copy; never "wrong"/"fail"/"you look".
- Camera/mic start only after a tap; stop on every way of leaving (showPage elsewhere, Back, tab hidden, language change, dialog close). Late streams stopped via run token. Nothing recorded, stored or sent.
- Every new script goes in the `core` array of `app/offline-assets.json` (a test checks script tags). Large lazy-loaded model files (MediaPipe) do **not** go in `core`.
- Cache name bump to `msi-offline-v20` in `app/sw.js` and both places in `app/js/offline-and-backup.js` (a test checks they match). Bump once for the whole batch.
- New topics must be added to every per-topic table (grep `'3-5'` to find them: content-translations items + `sub*` keys in en/my/zh, boundaries-and-touch openSubModule, progress-and-reports SUB_PAGES, badge-icons, audio-descriptions, guidance-and-navigation SKIP if the page has its own hint, and any test that enumerates topics).

## Review Focus
1. Calm dialog closes by Escape / outside tap while the mic is starting → mic must stop.
2. Balloon running on the Deep Breathing page and the child opens Calm → only one engine runs.
3. Stop sign: MediaPipe fails to load offline (never cached yet) → friendly message + "I showed STOP" button.
4. Privacy House: tapping a room with no card picked → the hint (guide step 1), no error.
5. Guide auto-opens only on first visit per activity (persist a "seen" flag the same way game-guides does today), and the hint never fires while a guide/dialog is open.

### Task 1: Balloon in the Calm dialog
Files: `app/js/balloon-breath.js` (refactor into a mountable widget `msiBalloonMount(hostEl, opts) -> { stop() }`; keep existing window APIs and tests working), `app/js/comfort-core.js` (toggle button in `paintCalm`, stop on `closeCalm`/`msi:calmclose`), `tests/run.js`.
Tests: open Calm → toggle balloon → stubbed mic → close via "I'm ready" and via Escape → track stopped + AudioContext closed; starting balloon on Deep Breathing then opening Calm balloon → first one stopped; Calm still opens on the ring.

### Task 2: Privacy House (topic 1-3)
Files: new `app/js/privacy-house.js`; topic tables; `tests/run.js`.
Interfaces: `window.msiPrivacyCheck(action: {private: boolean}, room: 'living'|'bedroom'|'bathroom', doorClosed: boolean) -> 'ok'|'closeDoor'|'tryPrivate'|'anywhere'`.
Tests: decision table (all 6 combinations of private×room plus door state); full play-through of 6 cards → "House done!" panel; layout at 375 px in en/my/zh; opens from Module 1.

### Task 3: Stop! hand sign (topic 2-5)
Files: new `app/js/stop-sign.js`; `app/vendor/mediapipe/` (vision_bundle + wasm files + `gesture_recognizer.task`, from `@mediapipe/tasks-vision` npm package via `npm pack --ignore-scripts`, and the model from the official MediaPipe models storage URL; record versions/sources in a README.txt); topic tables; `tests/run.js`.
Behaviour: per spec; `Open_Palm` score ≥ 0.6 held 1000 ms; 3 scenes (use existing Module 2 pictures that show someone too close, e.g. `2.2 hug stranger.jpg`, `2.2 hug too long.jpg`, `2.2 touch him.jpg` — builder confirms they are suitable); "I showed STOP" fallback button.
Tests: stub the recognizer (like the face-api stub) → 3 palm holds → done panel; camera blocked → fallback button completes a scene; leaving stops a late stream; layout at 375 px.

### Task 4: Guide that doubles as the hint
Files: `app/js/game-guides.js` (register the four activities: privacy-house, stop-sign, emotion-mirror, balloon; steps text in en/my/zh per spec), the four feature files (call a shared `msiGuideHint(activity, stepIndex)` on hesitation / gentle redirect), `tests/run.js`.
Behaviour per spec: auto-open on first visit, Steps button to reopen, hint = highlighted+spoken step + replayed demo; reduced motion / Focus Mode → still picture. Hesitation time = existing parent setting (default 12 s); camera/mic activities use 8 s with nothing detected.
Tests: first visit opens the guide, second doesn't; hint fires after the stubbed idle time and shows the right step; no hint while the guide is open.

### Task 5: README + final run
README Module 1 / Module 2 rows; one line that the Stop! page downloads a ~10 MB hand model the first time. Full suite twice.
