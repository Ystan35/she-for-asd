# Montage video (Presentation C2)

A 2-minute **landscape (1920×1080, 16:9)** montage of My Safety Island for the assessment panel. It follows the storyboard in `docs/week12-checklist.md` (D1): **problem → app features → experts reviewing it**, with burned-in captions and the T1–T7 task labels from `docs/task-list-and-flows.md`.

- `montage.mp4`: the current cut (draft). Placeholder slots are tagged in the top-right corner.
- `script.md`: voiceover with timecodes, plus the rubric check.

## What you still need to add
Put these files in `docs/montage/user/` (create the folder; git ignores it, so face clips stay off GitHub), then rebuild (see below). Each file replaces its stand-in automatically, and its PLACEHOLDER tag disappears.

| File | Slot | What to film |
|------|------|-------------|
| `user-stop.mp4` | 0:36–0:46 (shared) | Stop! Hand Sign (Module 2 → Say STOP! with your hand): show an open palm to the camera until it celebrates. About 5 s. |
| `user-mirror.mp4` | 0:36–0:46 (shared) | Emotion Mirror (Module 3 → Emotion Mirror): copy a face until the meter fills. About 5 s. |
| `user-balloon.mp4` | 0:46–0:52 | Balloon Breath: tap "Use my breath", then blow into the mic until the balloon floats away. About 6 s. |
| `experts.mp4` | 1:25–1:52 | Expert-session clips (think-aloud, framework drawing), 27 s. Also update the findings card (see below). |
| `voiceover.m4a` | whole video | Read `script.md` (2:00). Any format ffmpeg reads works if you name it `voiceover.m4a`. |
| `music.mp3` (optional) | whole video | Soft background music. It is mixed quietly under the voice. |

**Filming tips**
- Hold the phone or tablet **sideways (landscape)**, or record a laptop screen. Portrait clips get side bars.
- A screen recording of the device is best: iPhone Control Centre → Screen Recording, or Android Quick Settings → Screen record.
- Clips longer than their slot are sped up (up to 2.5×) and then trimmed. Shorter clips hold their last frame.
- Only film children with their parent's written consent, or use a team member's face.

**No voiceover yet?** `make-voiceover.py` reads the captions with an offline computer voice (Kokoro TTS) and writes `user/voiceover.m4a`. See the top of that file for the one-time setup. A recorded `voiceover.m4a` replaces it.

## Rebuild the video
Needs Node 18+, Playwright with Chromium, Python 3 and ffmpeg.

```bash
python3 docs/montage/build.py          # cuts montage.mp4 from raw/, cards/ and user/ (about 2 min)
```

Re-record the app screen shots, for example after the UI changes:

```bash
cd app && python3 -m http.server 8123 &          # serve the app
node docs/montage/record.js                      # all shots, or: node docs/montage/record.js S04 S08
node docs/montage/render-cards.js                # title, expert and closing cards
python3 docs/montage/build.py
```

## Change the text
- **Captions, labels and timings:** `timeline.json`. Each segment's `vo` is its caption, and each segment's parts must add up to its length.
- **Cards** (title, expert findings `[N]`, `[x]`, `[xx]`, the quote, URL and team names): edit `cards/cards.html`, run `render-cards.js`, then `build.py`.
- **Demo data:** the Learning Report shot uses demo progress (labelled "demo data" in the video), set in `demoProgress()` in `record.js`.

## Files
| File | Purpose |
|------|---------|
| `record.js` | Playwright script that drives the app in a 1366×768 window and records each shot to `raw/*.webm` |
| `render-cards.js`, `cards/cards.html` | Still cards at 1920×1080 in the app's cool theme |
| `timeline.json` | Shot order, lengths, captions and labels (120 s) |
| `build.py` | ffmpeg cut: scales to 1080p, fits each clip to its slot, burns in captions (`captions.ass`), mixes audio |
