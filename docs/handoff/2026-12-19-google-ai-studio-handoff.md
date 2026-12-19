# Handoff: no-scroll navigation redesign (for Google AI Studio)

This note hands over the navigation redesign of **My Safety Island (SHE for ASD)**. That is the web app that teaches autistic children about body safety, emotions, puberty and relationships. Read this note in full before changing any code. Then read the two companion files in this folder:

- `2026-12-19-nav-plan.md`: the full staged plan. It covers the inventory of pages, the popup design (section C) and every step. Line numbers in it are from **before** stage 1, so search the code instead of trusting them. `<repo>` means the repo root. `<scratch>` was a local working folder and is not in the repo.
- `2026-12-19-nav-build-notes.md`: what each finished step actually built, including ids, conventions, test tricks and known compromises. It is the most accurate guide to the code as it is now.

The app basics (no build step, `app/test-mini13.html`, `app/js/*.js`, three languages, service worker, Playwright tests) are the same as in `2026-12-07-google-ai-studio-handoff.md`, sections 1, 2 and 7. Those rules still apply.

## 1. Why
A usability test on 16 Dec 2026 with six autistic children found three problems, logged as GitHub issues #28, #29 and #30:

- They could not scroll to find the Next button or the end-of-page options.
- They guessed multiple-choice answers until one was right.
- Some lost focus in long sessions.

The image check found 29 pictures that were too small or badly cropped to help the child.

## 2. Decisions made with the owner (do not reopen)
1. **No scrolling on any child screen.** Every child screen fits one phone screen (375x800) and a laptop (1280x800). Feedback, Next and the end choices live in popups.
2. **A popup after every answer.**
   - The right answer, or the right answer shown after a wrong try, opens a popup with short praise or a reason, read aloud, and one big Next.
   - The **1st wrong tap** stays a small hint on the page with no popup.
   - The 2nd wrong tap reveals the right answer in the popup. In the comic games, the reveal popup also shows the comic of what would happen with the wrong choice.
3. **Plain lesson cards** have a fixed big Next bar, always in the same spot. The choices popup opens only at the end of a lesson.
4. **The end popup has at most 3 choices:** Next (the main one), Do it again, and Take a break, which opens the Calm tools and saves progress. Back to module stays as the top Back button. Every page uses the same component.
5. **#29:** only the first try counts as correct. The Learning Report shows first-try results to parents. The child never sees scores, red marks or crosses.
6. **#30:** lessons and games come in chunks of 3 to 5 questions, with "you are here" dots and a break offer at the end of each chunk. Progress is saved and resumed. The chunk size is part of each learner preset (errorless 3, nonReader 4, nonListener 4, standard 5). The only extra control is an override inside the Advanced fold, never a new main setting.
7. **Parent Portal** is cut down to four things: the learner preset, topics on or off, language, and the Learning Report. The research options (prompt fading, motor guard, Stage 0, silent mode and the like) go behind a collapsed "Advanced" fold. Nothing is deleted, and old saved settings keep working.
8. **Pictures:** teaching pictures are at least 160 px on a phone and 240 px on a laptop. Answer pictures are at least 96 px. Use `contain`, never `cover`, where faces or bodies show. When a page cannot fit, split it into pager cards instead of shrinking pictures or text. Never use `overflow:hidden` to fake a fit.

## 3. Branch and state
| Branch | State |
|---|---|
| `main` | Live site. Has the Week 12 report and the usability-test material. |
| `fix/stop-sign-calm-overlap` | **PR #35 open.** The Calm button no longer covers the STOP button on phones. It is already merged into the branch below. |
| `feat/no-scroll-popups` | **This work.** Stages 1 and 1b are done. Every commit listed here passed the full suite: **148 passed, 0 failed**. No PR yet. |

Commits on `feat/no-scroll-popups` beyond `main`:

| Step | Commit | What |
|---|---|---|
| (merge) | `94b073e` | PR #35 Calm fix |
| 1.1 | `02efa39` | Shared popup `app/js/choice-popup.js`: `msiChoicePopup`, `msiEndPopup`, `msiNextTarget`, Esc resume pill, read aloud, EN/MY/ZH |
| 1.2 | `6b69d51` | Topic, round and activity ends use the end popup (the old congrats and round modals are removed) |
| 1.3 | `905bc8e` | Game end uses the end popup. No % shown to the child. The "practise it for real" tick moved to the Learning Report |
| 1.4 | `c328f56` | Sort and match games: answer popup |
| 1.5 | `1c8c775` | Pick, meter and 3-3: answer popup with comic panels. The 1st wrong tap gives only a hint |
| 1.6 | `bbb0e15` | Lesson and quiz questions (1-2, 2-3, 3-1, 5-1, 5-2): answer popups |
| 1.7 | `899714e` | `answer-scroll.js` removed |
| 1.8 | `0ed878d`, `e3bad21`, `bd5df39` | Fixed Next bar (pager always on), every page fits, **No scroll** sweep test |
| 1.9 | `41c4e7e` | Leftover panels tidied, override rules moved to `@layer msi-fit`, Large-text sweep |
| 1b | `3de8e31`, `f05ae79`, `4b9fdf4`, `4d7431c`, `0754a7a` | Bigger pictures, **Picture sizes** test, Large text + Malay in the sweep |

The service-worker cache is now `msi-offline-v28`. Bump it in `app/sw.js` and in both places in `app/js/offline-and-backup.js` whenever a cached file changes.

## 4. What is left
Work in this order, one step at a time. Keep the full suite green after every step: the No scroll sweep and Picture sizes tests guard the layout.

### Stage 2: #29 first-try scoring and #30 chunks (plan steps 2.1 to 2.6)
- **2.1 First-try scoring.** In `record` in `progress-and-reports.js`, the first record per item counts as the first try. Reset after a right answer and on `showPage`. Keep the old fields. The report shows "First try right" (en) / "Betul pada cubaan pertama" (my) / "第一次就答对" (zh).
- **2.2 No-fail visuals.** Remove the red marks on wrong answers (`#bb1411`, `#e51b0d` and similar in `voice-and-scenarios.js`, the scenario quiz, boundaries and 3-3). Use a calm neutral outline plus the clue text. Update the test that checks for red.
- **2.3 Chunk size per preset.** `PRESETS` in `comfort-core.js` gets `chunk`, plus `chunkOverride` and `window.msiChunkSize()`. Do not add `chunk` to `inferPreset`, or saved profiles flip to "custom". Backup validation must accept the new field.
- **2.4 Chunked quizzes.** `ROUND` / `SIZE` become `msiChunkSize()`. The chunk end calls `msiEndPopup({kind:'chunk'})`. Save the deck position.
- **2.5 Chunked games with resume.** Split `round.items` into chunks and save `{id, tier, round, done, wrong, prompted}` to `msi_resume`. Restore it on `open(id)` and clear it in `finish()`. Tests that loop over items can set `chunkOverride:5` to stay single-chunk.
- **2.6 Chunked lessons with resume.** After each chunk of pager pages, the bar's Next opens the chunk popup. Store `msiResume[sub]` and jump back to it in `openSubModule`.
- Resume data must be covered by backup validation and by "Reset progress".

A local builder had started 2.1 to 2.3 when this note was written. That work is **not** on this branch. Start from the branch as pushed.

### Stage 3: Parent Portal (plan steps 3.1 to 3.3)
- `#portalMain` above the cards holds the preset buttons, a Topics button, a language select and a Learning Report button.
- Everything else goes in `<details id="portalAdvanced">`, closed by default. Add the chunk-override select there.
- Update the tests listed in the plan (open the fold before clicking inside it) and add a test that the four main controls are visible at 375x800 without scrolling.

### Polish found by eye (not covered by the tests)
- **My Circles:** the ring diagram got smaller in 1b, and the "Me" avatar is about 40 px on phones.
- **Wet Dream page:** the Next button's arrow wraps onto a second line.
- **Letterboxed pictures:** some `contain` pictures show smaller than their box. The social scenario 4 options show at about 160x87. The test measures the box, not the picture inside it.
- **Mixed picture styles:** When Feelings Are Strong (3-3) uses a real photo for the scene and cartoons for the choices, which breaks the one-style-per-activity rule. This predates the redesign; ask the owner before changing it.
- **Not checked by eye:** the laptop layout and Chinese. The automatic checks pass for both.

### Finish
- Review all the code on the branch.
- Do a browser check at 375 and 1280 px in all three languages.
- Then open the PR against `main`. Merge PR #35 first, or together with it.
- After merging, the Week 12 report screenshots and the montage need re-shooting from the new screens.

## 5. Test notes
- `cd tests && npm install && npm test` takes about 7 to 10 minutes.
- One Stop! sign guide test is timing-flaky. If it is the only failure, re-run once.
- Open popups synchronously inside the answer handler. Many tests click the answer and then the popup's Next button straight away.
- Popup buttons keep the old ids (`sortNext`, `pickNext`, `gameNext`, `gameAgain`, `nextSituationBtn` and so on). Test that the element exists, not its `style.display`.
- Two taps on the same item need more than 400 ms between them, because of the motor debounce.

## 6. Privacy
The repo is public:
- Never commit participant photos, faces, recordings or filled-in forms. Session keyframes stay on the owner's computer, outside the repo.
- The team photo is not to be pushed.
