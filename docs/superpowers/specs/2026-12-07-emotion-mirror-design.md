# Emotion Mirror — design (short)

## Intent
A play feature for children to understand emotions better. The child copies a feeling's face in the front camera and sees, live, how close they are. It is a toy, not a test: no scores, no levels, no reports.

## Goals
- Four target feelings: Happy, Sad, Angry, Scared (the same set as Module 3).
- Live "closeness" meter plus a hint about which face part matters (mouth up, eyebrows down…).
- Celebration and spoken praise when the meter fills; then the child can try another face.
- Works offline once installed; EN / BM / ZH text and voice-over like the rest of the app.

## Non-goals
- No progress tracking, levels or Learning Report entries.
- No free "what am I feeling?" mode (could come later as a parent-enabled extra).

## Anti-goals (a failure even if it works)
- Telling the child what they feel ("you look sad").
- Any image leaving the device, or any frame being saved.
- A "wrong!" or fail message. A weak score only shows a gentle hint.
- Camera running after the child leaves the page.

## Constraints
- README privacy promise: everything stays on the device.
- Camera needs a permission prompt and HTTPS (Vercel is HTTPS; localhost works too).
- Models read autistic faces less reliably → keep the success bar low (meter full at about 0.5 confidence, held for 1 s) and always show the cartoon target as the guide.
- Static app, plain JS, no build step.

## Approaches
- **A. Standalone play page (chosen).** Its own page, opened like the Deep Breathing tool. It reuses the cartoon faces and voice. Fits "play around".
- B. A new game type in `games.js` with levels and an 80% rule. Rejected because it turns play into marking the child's face, and the model's errors would cause false fails.
- C. A free mirror that names the child's emotion. Rejected because it labels the child and can be wrong or upsetting.

## Design
**Library:** `@vladmandic/face-api` (maintained fork of face-api.js), vendored in `app/vendor/face-api/` with only `tinyFaceDetector` and `faceExpressionNet` weights (~1–2 MB). The page loads it lazily on first open, not on app start. Mapping: Happy→happy, Sad→sad, Angry→angry, Scared→fearful (+ surprised counts a bit).

**Page flow**
```
[← Back]            Emotion Mirror
Can you make a ... face?
 [😊 Happy] [😢 Sad] [😠 Angry] [😨 Scared]   ← cartoon faces from emotion-pages.js
 ┌─────────── camera (mirrored) ───────────┐
 │                                          │
 └──────────────────────────────────────────┘
 Closer!  [■■■■■■□□□□]   Hint: mouth goes up 🔊
 [Start camera]   (camera starts only after this tap)
```
- Before the camera starts: a short line explaining that the camera stays on this device, and a Start button.
- No face found → "Move your face into the box".
- Camera blocked or unsupported → friendly message, and the cartoon faces still work as a "copy me" mirror without the camera.
- Leaving the page, Back, hiding the tab or switching language stops the camera tracks.

**Entry points:** a card in Module 3 (emotions) and a home card next to the Calm tool.

**Parent control:** an on/off switch in the Parent Portal (default on), so a family that doesn't want camera use can hide it.

**Offline:** add the vendor files and model weights to `offline-assets.json`; bump the `sw.js` cache name.

## Left to the builder
- Exact file split (new `js/emotion-mirror.js`; page markup in `test-mini13.html`; styles via `--nu-*` variables).
- Exposing the cartoon face SVG helper from `emotion-pages.js`.
- Detection loop timing (about 5–8 checks per second is enough).
- A small self-check for the score → meter mapping.

## Addendum (2026-12-07): "My faces" snapshots — option A
- When a face is celebrated, take one snapshot of the (mirrored) video frame into memory (a data URL in a JS variable). One photo per feeling; a new success for the same feeling replaces it.
- When all four feelings have a photo, show an "All done" panel: four pairs (cartoon face + the child's photo + feeling name), spoken praise, and a "Play again" button that clears the photos.
- Photos live only in memory. They are deleted when the child leaves the page (any showPage to another page, Back). Camera stop for tab-hidden or language change keeps them, so a child is not punished for a pause.
- Never written to localStorage, IndexedDB, the cache, a download, or the network. Not included in backups.
- Small progress dots under the face buttons show which feelings already have a photo.
- README privacy line changes from "No picture is saved" to "Photos from the game are kept only until the child leaves the page".
