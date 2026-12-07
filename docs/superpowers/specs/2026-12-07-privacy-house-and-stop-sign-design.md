# Privacy House (Module 1) and Stop! Hand Sign (Module 2) — design (short)

Both are play features in the style of Emotion Mirror: no scores, no levels; a ⭐ on visit like other topics; EN / MY / ZH; spoken lines via `(window.msiAutoSpeak || speak)`; `--nu-*` colours; 44 px targets; never "wrong" — a gentle redirect instead.

## 1. Privacy House — new topic 1-3
**Intent:** the child builds the public/private rule themselves in a little house instead of reading it.

- A house picture with 3 rooms: **Living room** (public), **Bedroom** and **Bathroom** (private). Bedroom and bathroom each have a door the child can tap to open or close.
- One action card at a time, with a picture and a spoken label. Pictures come from the app's existing lesson images; the builder picks safe ones. Private actions: changing clothes, showering, using the toilet, putting on underwear. Public actions: eating, reading, playing, watching TV.
- **Tap-based, no dragging** (app rule). The child taps a card, then taps a room.
- **Rules:**
  - Private action → bedroom or bathroom with the door closed: success, the action is placed in the room, and a voice says "Private things happen behind a closed door".
  - Private action in a room whose door is open: the door gently closes by itself and the voice says "Close the door first". The action then counts as placed.
  - Private action in the living room: the voice says "The living room is for everyone. Try a private room." The card stays.
  - Public action → living room: success. A public action in a private room is accepted too, since you may read in your bedroom, with a short line saying it can be done anywhere.
- Set of 6 cards (2 public, 4 private), shuffled. At the end a "House done!" screen shows each room with its actions, then **Play again**.
- **CS angle:** the rules live in one pure function `msiPrivacyCheck(action, room, doorClosed) -> 'ok' | 'closeDoor' | 'tryPrivate' | 'anywhere'` (a decision table) with a unit test.

## 2. "Stop!" hand sign — new topic 2-5
**Intent:** practise the body-safety response as a real action: raise an open palm and say "Stop, I don't like that".

- **Flow:** a short scene picture (a cartoon person reaching too close), the line "Show STOP with your hand", **Start camera** button, mirrored camera view. When an open palm is held for **1 s**, the cartoon steps back, a voice says "Great! Say: Stop, I don't like that!", and the next of 3 scenes follows. After 3 scenes, a "You can say STOP!" screen and **Play again**.
- The child is invited to say the words out loud, but speech is not checked (no speech recognition, so it works offline and in all three languages).
- **Model:** MediaPipe **Gesture Recognizer** (`@mediapipe/tasks-vision`, built-in `Open_Palm` gesture), vendored in `app/vendor/mediapipe/`. It is about 10 MB (wasm + model), so it is **not** in the offline install list. It loads the first time the page opens, and the service worker (network-first, it caches what it fetches) then keeps it for offline use.
- **Camera lifecycle and privacy:** copy Emotion Mirror exactly. Start after a tap, run token for late streams, stop on every way of leaving, tab hidden and language change. No frames are kept or sent.
- **No camera or model:** friendly message, plus an "I showed STOP" button so the child can still finish with a parent watching.
- **Fake-proof enough:** confidence ≥ 0.6 for `Open_Palm`, held for 1 s. "None" or other gestures reset the hold, without any negative message.

## Shared
- New branch from `feat/emotion-mirror-balloon-breath` (it needs that branch's test and cache changes); a separate PR.
- Cache name bump to v20.
- README rows for Module 1 and Module 2.

## Guide that doubles as the hint (added on request)
Each new activity gets a **How to play** guide built on the app's existing guide system (`app/js/game-guides.js`: the "How to play" panel with numbered steps, Listen, and **Show me**). The **same guide content is the hint**: when the child hesitates, the app shows the guide's key step again instead of a separate hint text.

- **Shown first:** the guide opens the first time the child enters the activity, with steps and a Show me demo. A "?" / Steps button reopens it any time.
- **Becomes the hint:** after the app's hesitation time with no progress (the existing parent setting, default 12 s for Show me), or after a gentle redirect, the matching guide step is shown again, highlighted and spoken, and its Show me demo replays. No new wording; the guide is the hint.
- **Per activity:**
  - **Privacy House:** steps "1. Tap a picture. 2. Close the door of a private room. 3. Tap the room." The demo animates a finger tapping a card → the bedroom door closing → tapping the bedroom. As a hint, it replays the step the child is on: no card picked → step 1; private card picked → steps 2–3.
  - **Stop! hand sign:** steps "1. Press Start camera. 2. Hold up your open hand like this ✋. 3. Say: Stop, I don't like that!" The demo is an animated open-palm picture (pulse + "hold" ring filling for 1 s). As a hint, when no palm has been seen for 8 s with the camera on, the palm demo appears beside the camera view.
  - **Emotion Mirror and Balloon Breath** (already built) get the same treatment so all four feel the same. Mirror: steps "Pick a face → Start camera → copy the face"; the hint highlights the face part (already spoken) and replays the step. Balloon: steps "Press Start microphone → blow slowly like blowing a candle → or hold the balloon"; the hint after 8 s of no blowing shows the "hold the balloon" step with a demo finger.
- Respect reduced motion / Focus Mode: the demo shows a still picture with the step text instead of an animation.

## Balloon Breath in the Calm button (added on request)
The floating **🌿 Calm** button opens the "Take a break" dialog on every page (`app/js/comfort-core.js`, `#calmNow`, events `msi:calmopen` / `msi:calmclose`). Add the balloon there too.

- The Calm dialog gets a **"🎈 Use my breath"** button under the breathing ring. Tapping it swaps the ring for the same balloon (mic + press-and-hold, same rules as on the Deep Breathing page: grows only while blowing, never shrinks, floats away after 4 s of blowing). A **"Back to the circle"** button swaps back.
- The calm dialog always opens on the ring (the familiar default). The balloon is a choice, never forced.
- **One balloon engine:** refactor `app/js/balloon-breath.js` so the balloon widget can be mounted into either host (Deep Breathing page or Calm dialog). Only one may run at a time; opening the other host stops the first.
- **Mic lifecycle:** the mic stops when the dialog closes ("I'm ready", Escape, tapping outside, `msi:calmclose`), when switching back to the ring, on tab hidden, language change and page change. Same run-token handling for late streams.
- The Calm dialog's "Softer screen" / reduced motion / Focus Mode rules apply (fade instead of float-away).
- The guide-as-hint section applies: the balloon's steps and "hold the balloon" hint work in the dialog as well.
- The balloon count in the dialog resets each time the dialog opens; nothing is tracked.
