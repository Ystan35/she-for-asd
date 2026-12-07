# Emotion Mirror Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A play page where the child copies a cartoon feeling face in the front camera and a meter shows how close they are.

**Architecture:** One new script `app/js/emotion-mirror.js` builds the page's DOM, wraps `showPage` (the pattern `js/my-circles.js` uses) and lazy-loads face-api from `app/vendor/face-api/`. It is added as Module 3 topic `3-5`, so the existing topic switch (Show / With parent / Hide) in the Parent Portal gives parents an on/off control for free.

**Tech Stack:** Plain ES5-style JS (match the codebase), `@vladmandic/face-api` (browser build, `face-api.js`) with the `tiny_face_detector` and `face_expression` models, getUserMedia. Tests in `tests/run.js` (Playwright).

**Spec:** `docs/superpowers/specs/2026-12-07-emotion-mirror-design.md`

## Global Constraints
- No frame is saved, uploaded or sent anywhere. Do not draw frames to a canvas that persists; only `<video>` and face-api's in-memory detection.
- The camera starts only after the child taps Start. It stops (all tracks `.stop()`) on any `showPage` to another page, on `document.hidden`, and on language change.
- Never show "wrong", "fail" or "you look …". A low score shows only the hint.
- Meter is full when score ≥ **0.5** held for **1000 ms**.
- Mapping: Happy→`happy`, Sad→`sad`, Angry→`angry`, Scared→`fearful + 0.5 × surprised` (capped at 1).
- All text in EN / MY / ZH (`currentLang`: `en`, `my`, `zh`); spoken with `(window.msiAutoSpeak || speak)`.
- Colours via `--nu-*` CSS variables; touch targets ≥ 44 px; mirrored video (`transform: scaleX(-1)`).
- face-api loads only when the page first opens, never on app start.

## Review Focus
1. Camera permission denied / no camera / insecure origin → friendly message, and the cartoon faces still work as a "copy me" game. (Task 3 test with a rejecting `getUserMedia` stub.)
2. Child leaves the page while the camera is starting (promise resolves after leaving) → the late stream must be stopped at once. (Task 3 test.)
3. Model files fail to load offline before caching → the same friendly message, no stuck spinner. (Task 3: load error goes through the same fallback path.)
4. No face in frame → "Move your face into the box", meter decays to 0, no hint spam (speak a hint at most once every 6 s).
5. Switching target face mid-hold → hold timer resets; celebration fires once per success.

---

### Task 1: Vendor face-api and cache it offline

**Files:**
- Create: `app/vendor/face-api/face-api.js` (from `@vladmandic/face-api` `dist/face-api.js`, pinned version, MIT licence header kept)
- Create: `app/vendor/face-api/models/tiny_face_detector_model.json` + `.bin`, `face_expression_model.json` + `.bin` (from the same package's `model/` folder)
- Modify: `app/offline-assets.json` (add those 5 paths to `core`), `app/sw.js` (`CACHE_NAME` → `msi-offline-v18`)

- [ ] **Step 1:** Download the package with `npm pack @vladmandic/face-api` into the scratchpad, extract, and copy only the files above. Record the version in a one-line comment at the top of `app/vendor/face-api/README.txt`.
- [ ] **Step 2:** Verify: `node -e "JSON.parse(require('fs').readFileSync('app/offline-assets.json'))"` succeeds and every new path exists.
- [ ] **Step 3:** Commit: `chore: vendor face-api models for emotion mirror`

### Task 2: Scoring function

**Files:**
- Create: `app/js/emotion-mirror.js` (scoring part only for now)
- Modify: `app/test-mini13.html` (add `<script src="js/emotion-mirror.js"></script>` after `js/my-circles.js`)
- Test: `tests/run.js` (Part 2, new `test(...)` block)

**Interfaces:**
- Produces: `window.msiMirrorScore(expressions: {happy,sad,angry,fearful,surprised,neutral,disgusted: number}, target: 'Happy'|'Sad'|'Angry'|'Scared') -> number` in [0, 1]

- [ ] **Step 1: Failing test** `Emotion Mirror: score mapping`
```js
const s = await page.evaluate(() => [
  msiMirrorScore({ happy: 0.9 }, 'Happy'),
  msiMirrorScore({ sad: 0.3 }, 'Sad'),
  msiMirrorScore({ fearful: 0.4, surprised: 0.4 }, 'Scared'),
  msiMirrorScore({ fearful: 0.9, surprised: 0.9 }, 'Scared'),
  msiMirrorScore({}, 'Angry')
]);
eq(s.map(v => +v.toFixed(2)), [0.9, 0.3, 0.6, 1, 0]);
```
- [ ] **Step 2:** Run `cd tests && npm test` → this test fails (`msiMirrorScore is not defined`).
- [ ] **Step 3:** Implement `msiMirrorScore` per the mapping in Global Constraints (missing keys count as 0).
- [ ] **Step 4:** Run `npm test` → passes; no other test regresses.
- [ ] **Step 5:** Commit: `feat: emotion mirror score mapping`

### Task 3: Mirror page, topic 3-5 and camera lifecycle

**Files:**
- Modify: `app/js/emotion-mirror.js` (page, camera, loop)
- Modify: `app/js/emotion-pages.js` (expose `window.msiFaceSvg(emo: 'Happy'|'Sad'|'Angry'|'Scared') -> string` = `svg(FACE[emo], FACE[emo].lines[0])`, so the key part is highlighted)
- Modify: `app/js/content-translations.js` (Module 3 item `{ id: '3-5', icon: '🪞', titleKey: 'sub3_5', title: 'Emotion Mirror', color: '#ad4cbe' }`; `sub3_5`: EN "Emotion Mirror", MY "Cermin Emosi", ZH "情绪镜子")
- Modify: `app/js/boundaries-and-touch.js` (`subId === '3-5'` → `showPage('emotionMirror')`)
- Modify: `app/js/progress-and-reports.js` (`'3-5': ['emotionMirrorPage']`)
- Modify: `app/js/badge-icons.js` (a `'3-5'` icon: simple mirror shape in the same style as `'3-4'`)
- Modify: `app/js/audio-descriptions.js` (`'3-5'` description in en/my/zh, next to the `'3-4'` lines ~136/154/172)
- Modify: `app/js/guidance-and-navigation.js:9` (add `emotionMirrorPage` to `SKIP`, so the idle hint does not blur the camera page)
- Test: `tests/run.js`

**Interfaces:**
- Consumes: `msiMirrorScore` (Task 2), `msiFaceSvg`, `showPage`, `speak`/`msiAutoSpeak`, `currentLang`.
- Produces: page element `#emotionMirrorPage`; ids `#emStart`, `#emVideo`, `#emMeter` (with `aria-valuenow` 0–100), `#emMsg`, face buttons `.em-face[data-emo]`. `window.msiMirrorStop()` stops the camera (used by tests and the showPage wrapper).

Behaviour (copy is fixed in all three languages by the implementer, in the tone of `js/my-circles.js`):
- Intro line "Can you make a … face?", the camera-stays-on-this-device line, and the Start button.
- Tapping a face button selects the target, speaks its name and hint (Happy "mouth goes up", Sad "corners of the mouth go down", Angry "eyebrows go down", Scared "eyes and mouth open wide").
- Loop: `detectSingleFace(video, new TinyFaceDetectorOptions({ inputSize: 224 })).withFaceExpressions()` every ~150 ms (use `setTimeout` after each detection finishes, not `setInterval`).
- Meter shows a smoothed score (`m = m * 0.7 + score * 0.3`). Full (≥ 0.5 for 1000 ms) → celebration (reuse the app's existing badge/chime if there is a helper; otherwise a CSS pulse) + spoken praise, then the meter resets.
- Fallback message on any `getUserMedia` or model-load error; face buttons stay usable.
- `showPage` wrapper: hide `#emotionMirrorPage` and call `msiMirrorStop()` unless `pageId === 'emotionMirror'`; show it and refresh text when it is. Also stop on `visibilitychange` when hidden, and wrap `updateLanguage` to refresh text and stop the camera.
- A late stream (arrives after the child left) is stopped immediately (use a run token).

- [ ] **Step 1: Failing tests**
  - `Emotion Mirror: opens from Module 3 in every language` — for each of en/my/zh: `showPage('emotionMirror')`; `#emotionMirrorPage` visible; 4 `.em-face` buttons; `#emStart` text is non-empty; run the existing `checkLayout('emotionMirror-' + lang, '#emotionMirrorPage')`.
  - `Emotion Mirror: camera blocked shows friendly message` — stub `navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('NotAllowedError'))`, click `#emStart`; `#emMsg` is visible with non-empty text; `.em-face` still clickable.
  - `Emotion Mirror: leaving stops the camera, including a late stream` — stub `getUserMedia` returning, after 300 ms, a fake stream `{ getTracks: () => [track] }` with `track.stop` counting calls; click `#emStart`, immediately `showPage('welcome')`, wait 500 ms; expect `stop` called once and `#emotionMirrorPage` hidden.
- [ ] **Step 2:** Run `npm test` → the three tests fail.
- [ ] **Step 3:** Implement per the Behaviour list and Files above.
- [ ] **Step 4:** Run `npm test` → all pass, no regressions (in particular the existing "every page in every language" and layout tests).
- [ ] **Step 5:** Manual check in the browser preview on localhost with a real camera: each face can fill the meter; no-face message appears when covering the camera; leaving the page turns the camera light off.
- [ ] **Step 6:** Commit: `feat: emotion mirror play page in module 3`

### Task 4: README

**Files:** Modify `README.md` (Module 3 row: add "Emotion Mirror"; one line under Privacy: the camera is used only on the Emotion Mirror page, frames stay on the device, nothing is saved).

- [ ] **Step 1:** Edit and commit: `docs: mention emotion mirror`
