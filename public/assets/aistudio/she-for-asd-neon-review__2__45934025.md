# she-for-asd code review: Gemini Neon, fact-checked

- **Date:** 30 Nov 2026
- **Reviewer:** Gemini, 4 Neon, thinking level High
- **Checked against:** `Ystan35/she-for-asd`, commit `51cba54`
- **Rechecked:** 1 Dec 2026 against `09690fc`. Fixed findings have been removed (see section 12). Line numbers in older rows refer to `51cba54` unless the row was updated.
- **Method:** static code reading, searches, one Node test of two expressions, and one Vercel docs lookup. The app and deployment were not run.

## 1. Read this first: the review is partial

- Gemini says the file was cut off at `app/css/app.css:312`.
- It reviewed 5 of 67 files (4 complete, plus part of the CSS), about 4% of the bundle by bytes.
- The bundle as generated is complete (67 file headers, 1.88 MB). Why Gemini saw only the start is **not confirmed**.
- Not reviewed in that first pass: `app/test-mini13.html`, `app/js/*`, `app/games.js`, `app/team.html`, `app/sw.js`, `server.js`, `tests/`.
- **Update:** parts 1 to 7 of the split code were reviewed later. See sections 6 to 11 and 13.

## 2. Verdicts

**Confirmed** = the code shows it. **Partly** = true with limits. **Wrong** = the code or docs contradict it. **Unverified** = needs a running app or device.

### High (Gemini's rating)

| # | Claim | Verdict | Notes |
|---|---|---|---|
| H3 | Admin key guessing is limited per server instance only | **Partly fixed** (tested) | `feedback.js:354-366`. The shared Redis count is read only after a wrong key. With simulated instances, 5 new ones checked 55 more guesses after lockout, and a right key returned 200. Fix: read the shared count before checking the key. The key-length leak is fixed. |

### Low

| # | Claim | Verdict | Notes |
|---|---|---|---|
| L1b | Modal input has no focus outline | **Wrong** for focus-visible | `app.css:438` adds a 3 px outline to `input:focus-visible`, same specificity and later than line 25. |
| L1c | Fixed Back button and breadcrumb z-index overlap | **Unverified** | CSS values match (`app.css:305`, `crumbs.js:20`); overlap needs a visual check. |
| L2 | Infinite shadow animations and repeated DOM work | **Partly** | Code matches and animations are used. Performance impact not measured. Some have reduced-motion rules. |
| L3 | Fragile style selectors and many `!important` | **Partly fixed** | The dead breadcrumb code is gone and one `nav` selector was narrowed. |

## 3. Open problems found during checking

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P122 | **High:** a crafted backup file can run script | **Confirmed** (tested) | `comfort-core.js` puts the saved `level` into `innerHTML`; backup restore accepts any JSON for `msiUx`. In Chromium, restore then open Parent Portal ran the injected code. Other restored settings were not checked for the same problem. Fix: force `level` to a number from 1 to 3 and validate `msiUx` on load and restore. |
| P123 | A restore that fails midway can lose recordings | **Confirmed** with a forced error | `offline-and-backup.js` `idbRestore`: if a write throws at once, the earlier `clear()` still commits. Recordings ended empty, photos were already replaced, settings unchanged. No real trigger was shown. Fix: call `tx.abort()` in the `catch`. |

## 4. Quick checks on areas Gemini could not see

These are narrow searches, not a review.

| Area | Result |
|---|---|
| `team.html` XSS | The only `innerHTML` match clears the box (line 130). Matched output lines use `textContent`. |
| Team key storage | `sessionStorage` |
| Service worker and API | `/api/` and the team page are skipped by the service worker. |
| Honeypot field | Client sends `website` (`photos-and-review.js:667`). |
| Offline queue | Exists in `localStorage`, keeps the last 50. |
| Security headers | `nosniff`, referrer and permissions headers added; framing blocked on the team page. Still no Content-Security-Policy. Live site not checked. |

## 5. Fix next

1. P122: stop saved settings running as script.
2. P3: keep the old offline cache when an update fails.
3. H3: make the admin key limit apply across server instances.
4. P65 and P56: wrong spoken game rules, and narration restarting.
5. P104 and P112: Start button stuck when session storage is blocked; Parent Portal crash on bad saved data.
6. Decide: should the P86 pages be locked, and should the Map have a button (P58)?

## 6. Part 1 review

- **Model:** Gemini's page says Pro was in high demand and another model answered. The picker then showed **Hydrogen**, so do not count this as a Neon review.
- **Coverage:** the end marker was seen. Part 1 holds `team.html`, `server.js`, `sw.js`, config files, `parent-password.js`, `offline-and-backup.js` and lines 1-208 of `photos-and-review.js`.
- **Method:** code reading and searches.

### High (Gemini's rating)

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P3 | **High:** a failed service worker update deletes the whole offline cache | **New problem from the fix** (tested) | `sw.js:31-45`. The cache name is still `msi-offline-v9`, so the delete hits the live cache. Chromium: 77 files before, 0 after a failed update, then the offline reload failed. Fix: download into a new cache name and delete old caches only after success. |

### Medium

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P6 | Two service worker scopes; hard-coded cache name; query strings miss offline | **Partly**, still open | The cache name is still in 3 places. Offline miss not tested. |
| P8b | Dialog ignores Esc and does not manage focus | **Wrong** (by code reading) | `guidance-and-navigation.js:182-196, 240` handle Esc; `accessibility.js:101-148` manages focus. The hidden dialog may stay in the page after Esc. |
| P9 | Backup memory use, inbox refetch and lost drafts, network-first loading | **Confirmed** (code) | `team.html:121, 130, 135`. Crashes and slowness not measured. |

### Low

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P10a | Invalid dates; 1,000-item limit; unguarded globals | **Confirmed**, minor | The server sets timestamps itself. |
| P10b | `msiNotice` is undefined | **Confirmed**, harmless | The message still shows through the fallback at line 429. |
| P10c | `decodeURIComponent` is unguarded | **Wrong** | Line 240 is inside `try`/`catch`. |
| P11b | `classtoom` filename typo may break replacement | **No breakage** | The file is spelled the same way on disk and in code. |
| P11c | Photo URLs created at startup | **Confirmed** | Lines 176-182. |
| P11d | `d3` package unused | **Likely** | The page loads `vendor/d3.min.js`; no use of the npm package found. |

## 7. Part 2 review (Neon)

- **Model:** Neon, High. No model-switch notice on the page.
- **Coverage:** end marker seen. `photos-and-review.js` lines 209-728 and `parent-controls.js` lines 1-559.
- **Method:** code reading and searches.

### High (Neon's rating)

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P15 | Safari recording may be saved with the wrong format | **Unverified** | Wrong labelling and the stuck microphone are fixed (tested). An empty `mimeType` is still saved as `audio/webm`. |

### Medium

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P20 | Photo preview may leak a URL | **Partly fixed** | The double tap on Save is guarded (code). The URL handling in `openPreview` was not changed. |
| P23 | Photo and Review modes stay on after leaving by the nav | **Confirmed** (code) | Only the bar buttons switch them off. |
| P24 | Unguarded page lookups and position matching | **Partly** | Code matches. The elements checked exist in the HTML today. |
| P26 | Extra rendering, observers and memory use | **Confirmed** (code) | Speed impact not measured. |

### Low

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P28 | Bar observer may miss `#recBar` | **Not a problem** | `#recBar` is in the static HTML (line 2375). |
| P29 | Incomplete ARIA roles on the photo page | **Partly fixed** | Voice page tabs are fixed. `photos-and-review.js:465-490` tabs and filter still lack selected states. |
| P30 | Parent gate is client-side only | **Confirmed** | Neon notes this is acceptable for child-proofing. |
| P31 | Unused translation keys and fragile wrapping | **Confirmed** (spot check) | No use of the team inbox keys found. |

## 8. Part 3 review (Neon)

- **Model:** Neon, High. No model-switch notice on the page.
- **Coverage:** end marker seen. `parent-controls.js` 560-753, `accessibility.js`, `answer-feedback-and-parent-flow.js`, `answer-scroll.js`, `audio-descriptions.js` 1-25.
- **Method:** code reading and searches only. Nothing in this part was run.

### High (Neon's rating)

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P34 | Missing page elements would crash whole modules | **Partly** | No guards, but the 12 IDs checked exist in the HTML today. |
| P36 | Tap and keyboard users get no drag chimes or narration | **Wrong** | `guidance-and-navigation.js:268-310` fires `dragstart`, `drop` and `dragend` on tap. |
| P37a | `onvoiceschanged` overwrites another handler | **No effect today** | The other handler uses `addEventListener`. |

### Medium

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P39 | Undoing a profile change also reverts topics 4-2 and 4-3 | **Confirmed** (code) | Lines 86-95. |
| P41 | Card taps replay chime and badge | **Confirmed** (code) | Lines 489-493. |
| P43 | Congrats matching is fragile; `g:` IDs can break it | **Partly** | Text matching is fragile. Both callers pass lesson IDs, so the `g:` case was not shown. |
| P44 | Extra observers, competing scrolls, full page rebuilds | **Partly fixed** | The filter that did nothing is fixed. Speed and visual effect not measured. |
| P46 | Auto-scroll misses text updates inside child elements | **Partly fixed** (tested) | Text set on the panel now scrolls (it did not before). Text set on a child element still does not. SVG classes are handled. |

### Low

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P50 | Voice Test opens the recording bar in Recording Mode | **Partly fixed** (tested) | Reset now keeps other languages. The test sentence still appears in the recording bar. |
| P51 | Done button language, `ariaLabel`, shuffle, confetti removal, version text | **Confirmed** (spot check) | Browser support for `ariaLabel` not checked. |

## 9. Part 4 review (Neon, P52-P69)

Files: audio-descriptions.js (from line 26) and badge-icons.js (first part). "END OF PART 04" was confirmed. Part 5, attached to the same prompt, was cut at badge-icons.js line 288, so it is being re-sent alone.

Result: 5 confirmed, 7 partly, 4 wrong, 2 unverified. None of the four High claims holds at High.

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P52 | High: renderMap() reads `subModulesData[mid]` unguarded (audio-descriptions.js:810) | Partly | It is a `var` global (content-translations.js:2) loaded earlier, so this throws only if that script fails. Not High. |
| P53 | High: cards matched by index give wrong descriptions when topics are hidden (476-495) | Wrong | One card per item in order (voice-and-scenarios.js:1482-1494). Hidden cards stay in the DOM with display:none (parent-controls.js:103) and the speak button sits inside the card. Game list mismatch is a different cause: P65. |
| P54 | High: mixed `currentPage` / `window.currentPage` breaks | Wrong | Both are `var` (content-translations.js:1416-1418), so they are the same value. Breaks only if changed to `let`. |
| P55 | High: unescaped innerHTML (773, 817, 854, 874) | Partly | Not escaped. The strings are built in; I found no code writing them from user input. Hardening only. |
| P56 | 120 ms gap between speech chunks flips the button or restarts narration (294-302, 634-659) | Confirmed | By code. A 300 ms poll or a tap landing in the gap sees "not speaking". |
| P57 | Map loses focus on module switch, no focus trap, double labels | Partly | Focus loss on re-render is real (888-889). A Tab trap exists (accessibility.js:6, 138-148). `aria-labelledby` overrides `aria-label`, harmless. |
| P58 | Map opens only with Alt+M; setup wizard not checked | Partly | Only caller is line 940; commit b7b8f45 removed the Map button, so touch users cannot open it (product decision). The wizard is covered: accessibility.js:118-124 marks it `data-msi-open`. |
| P59 | insertBefore assumes direct child; wrapper mirrors only `.hidden` | Wrong | Cards are direct children (test-mini13.html:42-47, games.js:270) and home-cards.js:22 hides with `.hidden`. |
| P60 | findVisibleNextButton short-circuits and skips disabled check (606-615) | Partly | Code is as described, but the fallback loop still matches `pickNext`, and I found no disabled use of these two buttons. |
| P61 | Unguarded speak / showPage / openSubModule calls | Partly | Unguarded, but all are defined by scripts loaded earlier. |
| P62 | Observer and repeated scans cost performance | Unverified | Not measured. The observer ignores the assist bar and is debounced 120 ms. |
| P63 | Style reads per node; nested selectors read text twice | Partly | De-duplication only matches identical text (390-397), so nested blocks can repeat; with only a heading collected, the whole-page fallback (410-412) includes it again. By code. |
| P64 | stripEmoji leaves joiners; long clause not split | Confirmed | Ran stripEmoji: zero-width joiners remain. A long unpunctuated clause stays one chunk (276-283). Audible effect not tested. |
| P65 | enhanceGameCards defaults to module 2 (507) | Confirmed | Worse than rated (Medium). Map calls `showList(selectedMod)` (877), which sets only `listModule` (games.js:545); rules come from `currentModuleId` (507, 520-524). Another module's games get the wrong spoken rules. By code. |
| P66 | Chinese page label reads as "第 1 / 4" (80, 794) | Confirmed | Missing the page classifier. |
| P67 | Malay "merbahaya" is wrong (147) | Unverified | One search did not settle it. Check PRPM (DBP) or ask a Malay speaker. |
| P68 | Dead code, gender guessed from image path, mixed `\|\|`/`&&` | Confirmed | `stepCount`, `modEmojis`, `pid` (670) unused; path check at 348. Line 366 evaluates as intended (readability only). |
| P69 | RING colours ignore `ring` / `ring2` (badge-icons.js) | Wrong | Lines 297-298 replace the placeholder colours with them. |

**Fix order from part 4:** P65, then P56; decide whether P58 is intended.

## 10. Part 5 review (Hydrogen, P70-P83)

Files: badge-icons.js (from line 246) and boundaries-and-touch.js (lines 1-1248). "END OF PART 05" was confirmed. The page said Pro was in high demand and another model (Hydrogen) answered.

Result: 2 confirmed, 6 partly, 4 wrong, 1 unverified. None of the four High claims holds at High.

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P70 | High: replaying Relationship Practice crashes (boundaries-and-touch.js:116-117, 150) | Wrong | Old quiz is hidden (relationship-practice.js:5, new-ui.css:593) and `updatePracticePage` is replaced (relationship-practice.js:186-190). Dead code, but do not delete it piecemeal: practice-quizzes.js:112-114 and answer-feedback-and-parent-flow.js:290-312 still refer to it. |
| P71 | High: `checkAnswer()` has no double-tap guard (132-155) | Wrong | Same old quiz; its option buttons are hidden. |
| P72 | High: generic global names can collide | Partly | They are global, and later files wrap or replace several. `shuffleArray` is defined twice (voice-and-scenarios.js:158, line 68). Not High. |
| P73 | High: translations put into innerHTML | Partly | As described, with built-in strings. Line 150 is in the dead quiz. Hardening only. |
| P74 | Auto-speak timers overlap across questions and pages | Partly | Speech from timers of a page already left is ignored (stop-voice.js:6-19). The 4000 ms timer (109) is in the replaced function. Timer ids are not stored; same-page overlap not checked. |
| P75 | Double audio in `goToHygienePage()` (763-767, 809) | Partly | It schedules the line twice, but I found no caller. |
| P76 | Emotion Match: stale timers and no visual or spoken feedback | Partly | The 800 ms timer is not cancelled (1004-1009) but acts on wrong cards. Feedback exists: border colour (998-1001), spoken result (1263-1271), chime and badge (answer-feedback-and-parent-flow.js:472-473), progress counter (emotion-pages.js:58-103). |
| P77 | Translation and DOM lookups unguarded | Unverified | No guards, as described. I did not check every key and id. |
| P78 | Portal cards added later are not given badges (badge-icons.js:334-378) | Wrong | Photos and feedback cards get their badge when created (photos-and-review.js:521, 679). |
| P79 | Emotion cards not reachable by keyboard | Wrong | accessibility.js:4 covers all four grids, adds tabindex (36) and handles Enter and Space (67-70). |
| P80 | Biased shuffle and one MutationObserver per grid | Confirmed | Lines 856 and 879, repeated in the other pages. Low. |
| P81 | Colour replacement fragile; size not coerced (badge-icons.js:292-306) | Partly | Colours work today (see P69). Size is not coerced; callers not all checked. |
| P82 | Duplicated functions, misleading names, unused variables | Confirmed | Identical bodies at 455-461 and 759-761, and at 468-478; `currentRelationshipDesc` unused. `showBoundariesComplete()` only hides, but a round-finished dialog follows (practice-quizzes.js:98-107). |

**Found during checking (not in the reply):**

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P83 | Emotion auto-check reads its answers from function source (emotion-pages.js:69-76) | Confirmed | A regex pulls `correctAnswers` out of each toggle function (for example line 982) and the Check button is hidden. Refactoring those functions would silently leave the page with no way to finish. By code. Fixer: do not move or remove those arrays without changing this too. |

## 11. Part 6 review (Neon, P84-P102)

Files: boundaries-and-touch.js (from line 1249) and breathing-tool.js (lines 1-936). "END OF PART 06" was confirmed. Neither file changed up to commit d08ed83.

Result: 5 confirmed, 5 partly, 8 wrong, 1 unverified. No High claim holds at High.

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P84 | High: page stays in `.dragging` state after a correct drop | Wrong | Real drag in Chromium: class removed. Tap path fires `dragend` (guidance-and-navigation.js:308-310). Safari and Firefox not tested. |
| P85 | High: `openSubModule` fallback crashes outside module 1 (1358) | Partly | Hardcodes module 1, but all 16 current topic ids have their own branch. Latent only. |
| P86 | High: password gates bypassed (1347-1349, breathing-tool.js:846-930) | Partly | I found nothing that opens either password modal, so those checks are unused and the pages open directly. Guided topics are checked in parent-controls.js:147. Decide whether these pages should be locked. |
| P87 | High: drag quizzes fail on touchscreens | Wrong | Tap-to-place exists (guidance-and-navigation.js:265-312). |
| P88 | Drag fails in Firefox without `setData` | Unverified | Not tested in Firefox. |
| P89 | High: biased shuffle (breathing-tool.js:324-329, 463-468, 581-586) | Confirmed | Simulated with 4 items: only 10 of 24 orders ever appear. Low severity. |
| P90 | Password fields not cleared (873-930) | Partly | As described, in modals that are not opened (P86). |
| P91 | `msiPwCheck` has no catch; fails on plain http | Wrong | `msiHashPass` falls back to a JavaScript SHA-256 (parent-password.js:30-39). |
| P92 | Timers speak after leaving a page | Wrong | stop-voice.js:6-19 ignores them. |
| P93 | Grounding subtitle spoken twice | Confirmed | In the browser: two speech calls about 0.2 s apart. The language-change part is wrong: it runs only when the page is visible (voice-and-scenarios.js:845). |
| P94 | Top-level bindings have no null guards (1633-1801) | Partly | Unguarded, but all 39 bound ids exist. |
| P95 | Tooth and shower quizzes speak a hand-washing message (551, 669) | Wrong | Only the key name mentions hand washing; the text is a generic "Try again" in all three languages. |
| P96 | `playAudio` overlaps and ignores errors (841-844) | Confirmed | By code. Not listened to. |
| P97 | Breathing timer keeps running after leaving | Wrong | game-guides.js:340-345 replaces the stop function and stops on leaving. |
| P98 | Back buttons use a stale module; stale text | Partly | Lines 1774 and 1792 are fine. `openSubModule` does not set `currentModuleId`, so a topic opened from the map may go back to another module (1640-1651). By code. Stale text not checked. |
| P99 | Clue styling leaks into learning popups (1612-1630) | Confirmed | Class set at practice-quizzes.js:14 is not removed by these two functions. By code; styling only. |
| P100 | SVG hotspots not usable by keyboard | Wrong | accessibility.js:4 and 67-70 cover them; practice circles were focusable and labelled in the browser. |
| P101 | Saved HTML snapshot can lose drag listeners | Wrong | Each setup function is called only from its quiz init (346, 485, 603). |
| P102 | Duplication, drifted fallback text, dead code | Confirmed | Identical functions (125-131); text differs (295, 813); unused `breathingInterval`, `currentPhase`, `phaseCount`; console.log (1634). Other low items not checked. |

## 12. Recheck of earlier findings (commit `09690fc`)

- Test suite: 101/101 on one run today. Earlier runs on `d08ed83` failed 1 of 101 twice, on a test that reloads from a local file.
- Commit `09690fc` removed the two report copies from the repo. They remain in git history.
- **Removed, tested:** H1, H2, H4, M1, M2, M3, M6b, L1a, P1, P2, P5b, P11a, P12, P13, P14, P16, P17, P18, P32, P35, P37b, P42, P45, P48.
- **Removed, by code reading only:** M4, M5, M6a, M6c, M6d, L4, P4, P5a, P7, P8a, P10d, P19, P21, P22, P25, P27, P33, P38, P40, P47, P49.
- API tests used a fake storage server; app tests used headless Chromium. No live site, phone, Safari or Firefox.
- Rows from parts 4 to 6 were not re-run; their files did not change.

## 13. Part 7 review (Neon, P103-P121)

Files: breathing-tool.js (937-979), comfort-core.js, content-translations.js (lines 1-437). "END OF PART 07" was confirmed.

Result: 11 confirmed, 6 partly, 1 wrong, 1 unverified. None of the four High claims holds at High.

| # | Claim | Verdict | Notes |
|---|---|---|---|
| P103 | High: unguarded `#startBtn` binding stops the rest of the script (comfort-core.js:171, 154) | Partly | Unguarded, but the button is in the HTML. Latent only. |
| P104 | High: mood dialog loops when sessionStorage is unavailable | Confirmed | Tested with blocked storage: Skip reopened the dialog and Start never ran. Only with the mood check-in on. |
| P105 | High: duplicate translation keys | Confirmed | Low impact. Only `feedbackCorrect` differs (content-translations.js:323, 414); `feedbackWrong`, `startBtn`, `backToModule` repeats are identical. |
| P106 | High: showPage and others wrapped without checks (comfort-core.js:248-261) | Partly | All exist today; the page loads without errors. |
| P107 | lessonPage() omits welcome | Wrong | Only ids ending in `Page` qualify, so welcome never matches. |
| P108 | Confirm-before-answer tracking is fragile | Partly | The cards are `div`s and `click()` does not throw on listener errors, so those parts do not hold. The capture handler worked in current Chromium; older browsers may run it after earlier handlers (general knowledge, not tested). |
| P109 | breathing-tool.js has no null guards; goToNextBreast skips the page update | Partly | The ids checked exist. The next page showed Malay text after switching language, so the update claim does not hold. |
| P110 | Calm overlay status text rewritten every 500 ms | Confirmed | By code. Screen reader effect not tested. |
| P111 | Language change does not update the open mood dialog or OK button | Partly | By code. The dialog covers the page, so changing language then looks unlikely. |
| P112 | Saved comfort settings are not validated | Confirmed | `{"moods":"abc"}` crashed the Parent Portal. See P122. |
| P113 | Raw HTML in translations and innerHTML assembly | Partly | Translation strings are built in. The saved-value route is P122. |
| P114 | Repeated cards() scans (comfort-core.js:179, 201) | Confirmed | Speed not measured. |
| P115 | Unused strings and `prevLesson` | Confirmed | By search. |
| P116 | Unused `id` parameter, orphan comment, repetitive speak functions | Confirmed | By code. |
| P117 | Dense short names and hard-coded ids | Unverified | A style judgment. |
| P118 | English titles in subModulesData differ from translations | Confirmed | 16 differ. Code reads translations first, so they are fallbacks. |
| P119 | Very long line, awkward English, "Back to Module" under `backToContents` | Confirmed | Text is as described. |
| P120 | planStrip rebuilt on every repaint | Confirmed | By code. |
| P121 | Escape on the mood check-in closes it without starting and marks it asked | Confirmed | Tested: the next Start tap goes straight in. |
