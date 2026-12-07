# Balloon Breath — design (short)

## Intent
A playful way to practise slow breathing out. The child blows gently into the microphone and a balloon inflates. Sits on the existing Deep Breathing page (Module 3 → Calm Tools, topic 3-4).

## Approaches
- **A. Mode on the Deep Breathing page (chosen).** A "🎈 Use my breath" button switches the flower to a balloon. No new topic or page; reuses Back/Next and progress.
- B. New topic 3-6. Rejected: a second breathing activity in the menu, more to maintain.

## Design
- **Detection:** Web Audio `AnalyserNode`, RMS of the time-domain signal ~20×/s. The first ~1 s after start measures the room's noise floor; "blowing" = RMS above `max(3 × floor, 0.02)`. Mic opened with `echoCancellation`, `noiseSuppression` and `autoGainControl` all **off** (noise suppression removes blowing).
- **Balloon:** grows at a fixed rate only while blowing, so a long slow breath fills it; it never shrinks when the child pauses (no punishment). Full after **4 s** of total blowing → it floats up (or a simple fade when reduced motion / Focus Mode is on), spoken praise, a balloon counter goes up, a new balloon appears.
- **Prompts:** while blowing "Blow slowly…"; while quiet "Breathe in through your nose…". Spoken at most once every 6 s.
- **No mic / blocked / denied:** friendly message, and the child can **press and hold the balloon** to inflate it (holding = breathing out). Hold works always, also with the mic on.
- **Privacy:** sound is analysed live and never recorded, stored or sent. Mic starts only after a tap; all tracks stop and the AudioContext closes on leaving the page, Back, tab hidden, language change, or switching back to the flower. A stream arriving after leaving is stopped at once.
- **Permissions-Policy:** the headers do not restrict the microphone; leave them.
- **Copy:** EN / MY / ZH, child-friendly, never "wrong"/"too loud".

## Non-goals
Breath-rate measurement, scores, Learning Report entries.
