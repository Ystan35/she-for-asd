# Nav build notes (running; append after every step)

Worktree: <scratch>\wt-nav, branch feat/no-scroll-popups. Plan: nav-plan.md. Tests: `cd tests && npm test` (full run ~6 min, run in background, output to a file in scratchpad; read the tail).

## Commits so far
- 02efa39 1.1 popup component
- 6b69d51 1.2 end popup replaces end modals
- 905bc8e 1.3 game end popup

## Component conventions (app/js/choice-popup.js, loaded after comfort-core.js)
- `msiChoicePopup.open({id?, tone, title, say, media, choices:[{id,key?,label,icon,primary,onPick}], onDismiss, titleKey?})`, `.close()`, `.isOpen()`, `.dismiss()`. Max 3 choices. Synchronous.
- Overlay `#msiChoicePopup` (class `modal-overlay msi-pop`, NOT `.active`, no `.modal` on the card). Card `.msi-pop-card`, buttons `.msi-pop-btn`, primary `.msi-pop-primary`, Listen `#msiPopListen`, title `#msiPopTitle`, say `#msiPopSay`, media slot `.msi-pop-media`.
- Choice buttons get an id only if `choices[].id` is given. Clicking closes the popup first, then runs `onPick`.
- Choices with `key` ('next','again','brk') re-label on updateLanguage. Plain `label` choices do not re-translate.
- Esc / phone Back -> `dismiss()` -> hides popup, shows pill `#msiPopResume` ("Next ›") that reopens it. Wired in guidance-and-navigation.js closeOverlay.
- Any `showPage` call closes the popup and the pill. So open a popup AFTER any showPage in the same flow.
- Events `msi:popupopen` / `msi:popupclose` (games.js listeners not added yet: planned for prompt timers/demos pause).
- Auto-speak title+say unless silentMode or autoRead===false; Listen button always speaks. Idle pulse (`g-pulse`) after msiIdleDelay s, honours msiIdleHints off.
- `msiEndPopup({kind:'lesson'|'game'|'practice'|'chunk', title, say, ids:{next,again,brk}, onNext, onAgain, onBreak})` -> Next (primary), Do it again (only if onAgain), Take a break (Calm, reopens after; say becomes "place saved"). Callers translate their own title/say.
- `msiNextTarget(id)` returns a function: lesson id ('2-1', '4-1a') -> next non-hidden sub-topic of the module else renderSubModules(module); game id -> next game in module (msiGames.listFor) else msiGames.showList. Tested with stubs in "End popup" test.
- `window.msiOpenCalm` exported from comfort-core.js.
- SW cache is msi-offline-v26 (sw.js and offline-and-backup.js x2); new JS files go in app/offline-assets.json.

## Ids used by end popups
cgNext/cgAgain (topic finish), rmNext/rmMore (2-3 round), srNext/srMore (short quizzes), phNext/phAgain, ssNext/ssAgain, emNext/emAgain, gameNext/gameAgain. Break button has no id (find by text /break/i or `.msi-pop-choices button:last-child`).

## Removed in 1.2/1.3
#congratsModal, #roundModal, #shortRoundModal, `bypass` flag, #gameEasier, #gameToModule, #gameIndepSummary, in-page practice card. Practice tick now in Learning Report: `msiGames.practiceCards()`, `.game-practice`, checkbox `#gamePracticeDone-<gameId>`, stored `stat.real`.

## Leftover panels to tidy in 1.8 / 1.9
- Visible behind the end popup and may sit below the fold: #phDone (Privacy House summary), #ssDone (Stop sign), #emDone (Emotion Mirror photo grid), #gameResult (star line + congrats text).
- answerFeedback `msi-done` injection, unused `btn`/`after` params of showCongrats (answer-feedback-and-parent-flow.js), unused `again` strings in privacy-house/stop-sign/emotion-mirror TXT.
- `body.ss-on` Calm rule in stop-sign.js to generalise to `body.msi-bar-on` in 1.8.

## Test tricks
- Filtering tests by name in a temp copy of run.js (sed on `async function test(name, fn) {`) only works for tests with their own browser context; tests sharing the `page` fail (setup wizard blocks). Use it for the "Choice popup" test only.
- Known flaky: Stop! sign guide tests (inactivity hints, revisit collapsed). Re-run once.
- Tests can stub `window.openSubModule`, `renderSubModules`, `msiTopicMode` because msiNextTarget resolves them at call time.
- In-test speech: override `window.speak = ...`.

## 1.4 (sort + match answer popup) - commit see git log "Sort and match games"
- games.js `answerPopup(id, step, hasMore, onNext)` helper (near api()): one primary choice, tone ok/reveal, title gamesYes/gamesReveal, say = play.lastSay minus the title prefix. Reuse it in 1.5 (pick/meter, add `media`) and 1.6.
- Sort: on-page `#sortNext` exists ONLY in watch-first mode (it is the "Got it" button); after an answer `#sortNext` is the popup button. Match: no on-page button at all; `#matchNext` is the popup button. Re-render with item already done (language switch) reopens the popup.
- Existing tests that read `#sortNext.style.display !== 'none'` still pass vacuously (popup button has no inline display); tighten later if wanted.
- Wrong-tap tests need a >400ms wait between taps on the same item (motor debounce) and a different bucket each time.
- `window.scrollTo(0,0)` left in sort goNext and pick/meter handlers (removed in 1.7).

## 1.5 (pick, meter, 3-3 popups with comic media)
- `msiConsequence.panels({gameId, sceneKey, choiceKey, pickedLabel, reason})` returns `.cq-panels` (2 panels + arrow, data-outcome ok|hint). `show/hide/isOpen` are thin wrappers over msiChoicePopup (hide/isOpen only see popups that contain `.cq-panels`). #consequenceModal and its events (msi:consequenceopen/close) are gone; games.js now pauses prompt timers/demos on `msi:popupopen`/`msi:popupclose` (applies to every popup).
- `msiPopText(key)` (choice-popup.js) returns the current-language popup string (right, well, next...).
- games.js `answerPopup(id, step, hasMore, onNext, {media, rightLabel})`: reveal says "The right answer is: X. ..." ; media on reveal = comic of the WRONG choice tapped, on right = comic of the right choice. Pick/meter have NO on-page next button any more; re-render of a done item reopens the popup (step 'correct').
- 1st wrong tap in pick/meter/3-3 = on-page hint only. 3-3 keeps a per-scenario wrong counter (`msiSocialWrong`, 400ms double-tap guard, reset in msiResetSocialScenarioPage); popup button id `socialNext`; clue is in #socialScenarioFeedback (image hidden, neutral box).
- CSS: `.msi-pop .cq-panels` in new-ui.css; phones stack panels 160px high and hide the badge when media is present (`:has`); >=640px side by side, card 720px.
- Test gotcha: right-answer clicks right after msiGames.open are blocked by the 350ms motor-debounce lock; with no on-page #pickNext, tests must wait 400ms.
- For 1.6: reuse the pattern (open popup synchronously in the answer handler; hidden on-page Next replaced by popup button). Red wrong borders in 3-3 (#bb1411) still present (plan 2.2).

## 1.6 (lesson and quiz question popups)
- lesson-page-handlers.js: `lessonQ` table + `lessonAnswer(prefix, right)` for the 7 two-card pages. Right -> popup (title = page's `...FeedbackCorrect` span text, say = `...FeedbackExplanation` text, button id = old nextXBtn, `completeVideoBtn` on video). Wrong -> existing `#xWrongFeedback` clue (still red-ish/neutral box, not compact yet: fit work in 1.8) + speaks the clue; 2nd wrong (counter reset on any showPage, 400ms double-tap guard) -> reveal popup "The right answer is: <card label>. <explanation>". Correct panels `#xFeedback` are now never shown (kept as text sources updated by updateLanguage). `scrollFeedbackIntoView` deleted. On-page Next buttons removed from the HTML (replaced by hidden `<span id="nextXText" hidden>` so updateLanguage lines still work); the Next handlers are now `lessonGo.<page>` functions.
- Scenario quiz (2-3, answer-feedback wrapper of selectAnswer): right -> popup, button id `nextScenarioBtn` (on-page button removed, hidden span `nextScenarioText` kept); wrong -> feedback text only, no Next. No more "Correct!" badge or scroll there (`badge()` still used by other wrappers).
- Boundaries 5-2: every answer (right or wrong) opens the popup (yes/no is single-shot); id `boundariesNextQuestionBtn`; last question's button calls `window.msiBoundariesEnd` (practice-quizzes.js) -> round-finished popup (old 1.2s timer wrapper removed). On-page arrow removed.
- Relationship practice (5-1 new wheel): right -> popup id `rpNext`; 2nd wrong -> `donePopup(true)` reveals (marks done, places the person) and Next moves on. On-page `#rpNext` and the scrollIntoView removed. Old `#questionCard` quiz wrapper in practice-quizzes untouched.
- Emotion match x4: on-page Next hidden (`display:none`), all found -> popup with id `<nextBtnId>Pop` (e.g. `nextEmotionMatchPageBtnPop`) whose Next clicks the hidden on-page button. scrollIntoView removed.
- Phone Back already handled by 1.1 closeOverlay: 1st Back closes the popup (pill stays), 2nd leaves the page (test updated).
- For 1.7: remaining scroll helpers: grep `scrollIntoView|scrollBy(` still hits answer-scroll.js and the `window.scrollTo` bits in games.js and loadNextScenario. For 1.8: wrong-answer clue boxes (`.msi-clue-box`) and `#feedbackContainer`/`#boundariesFeedback` panels stay on-page under the options; make them compact there. Wrong answers still use red (#e51b0d) in scenario quiz/boundaries/3-3 until step 2.2.

## 1.7 (answer-scroll removed)
- Deleted app/js/answer-scroll.js (+ script tag, offline-assets entry). SW cache now msi-offline-v27 (sw.js, offline-and-backup.js x2). P46 test assert removed.
- Removed window.scrollTo in games.js Next handlers (3) and loadNextScenario (2).
- Remaining scrollIntoView/scrollBy in app/js + games.js: accessibility.js:193 (skip link), answer-feedback:162 (parent checklist), game-guides.js (parent/guide demos, 4), guidance-and-navigation.js:234-237 (Gentle Hints spotlight). Remaining scrollTo are page-open resets (showPage-style) and parent pages (parent-controls, photos-and-review, progress-and-reports:308 focus pager).

## 1.8 (fixed Next bar, no-scroll pages)
- Pager is always on (`focusOn()` true; the Focus toggle now only means "no animation", `calmMotion()`). `FOCUS_PAGES` also lists emotion*/bodyEmotion*/voiceChanges/breastDevelopment/completeLearning/deepBreathing/hygiene quizzes/bodyParts. One-card pages get a Next-only bar; n>1 gets Back, dots, Next. Last card opens `msiEndPopup` via `msiFinishTopic` (when it is the topic's last page), else clicks the page's own forward button.
- `.fm-bar` lives on `body`, `position:fixed`: bottom 86px on phones, 16px and clear of the 232px sidebar at >=900px. Next >= 64px. `body.msi-bar-on` is set while it shows (also on My Circles, whose `.rc-nav` is fixed the same way); it hides `#planStrip` and puts Calm in the top row. `body.msi-lp` (set in comfort-core paintStrip) = a lesson page: Calm top row, planStrip as dots top-centre when no bar. Stop! sign's `body.ss-on` rule is unchanged.
- Fit mechanics: `.fm-cap` + `--fm-avail` (set by `fit()` at 0/150/500ms and on resize) let the card or its picture box give way (floor 120px). `.fm-pic` wraps a picture so the pager sees it as a card (breastDevelopment). bodyParts pages its two pictures only on phones (`findCards` branch) and drops the bar in practice mode.
- Page top comes from `--page-pt` (big `:not()` chain with !important sets padding-top from it); override the variable, not the padding. To beat the `#main-content > div[id]:not(...)` chain use `#main-content` repeated 8 times.
- Games on phones: the game page is a flex column of `100dvh - crumbs - 86px`; picture flex:1 (min 120px), prompt row compact (Rule/Example icon-only, 48px), `#gameDots` fixed top-centre, sort buckets in 2 columns when >=4, meter step 2 replaces step 1 in place (`:has(~ .meter-tools:not(.locked))`). Controls stay >= 48px (a test enforces it).
- Sweep test "No scroll" in tests/run.js: every showPage id + every game, 375 and 1280 in en and my, 375 in zh. Limit = top of nav or `.fm-bar`/`.rc-nav`; leaf bottoms and any button/onclick below it fail. It waits for images first (measuring early gives false fits).
- Test edits: calm/planStrip test also checks `.fm-bar` (Calm top row, planStrip hidden, Next >=64); breadcrumb test reads the strip text via textContent (hidden while the bar shows); game-end test accepts flex game page; idle-dot test follows the bar Next on phones (guidance-and-navigation findTarget handles bodyParts before the `.fm-next` shortcut).
- Compromises: traffic-light colour pills and the long page titles on a few phone pages are visually hidden (still read by screen readers); match-game picture is ~191px at 375x800; hygiene quiz tray pictures stay 66px (those pages are full); `.fm-cap` can shrink a picture to 120px on short viewports or Large text.
- For 1.9: leftover done-panels `#phDone/#ssDone/#emDone/#gameResult/#feedbackContainer/#boundariesFeedback` are not touched (answers use popups); `.msi-clue-box` is compacted only. Large text mode was not swept. For 1b: pictures have little room on hygiene quizzes, social scenarios (96px option pictures on phones), and sort/match games; bigger pictures need the text beside them or a pager card.

## 1.9 (clean-up)
- Removed the `msi-done` injection (only typesOfTouchPage got one, and the bar's last Next already calls `msiFinishTopic`), `doneLabels`, the `.msi-done` CSS selector, and showCongrats' unused `btn`/`after` args (now `showCongrats(subId)`).
- Specificity: no more `#main-content` x8. The new rules live in `@layer msi-fit { ... }` in new-ui.css: layered `!important` beats unlayered `!important` whatever the selector, so `--page-pt: 60px !important` and the phone game-page rule need no hacks. Put any new override of the long `:not()` chain in that layer with `!important`.
- Leftover panels: `#boundariesFeedback` is visually hidden (the answer popup says the same; stays as the live region). `#feedbackContainer` (wrong scenario answer, tests read it) is compact; while it shows, the scenario caption and counter step aside on phones and the counter on laptops. `#ssDone/#phDone/#emDone/#gameResult` are kept (tests read them) and fit. `.msi-clue-box` was compacted in 1.8.
- Sweep (tests/run.js "No scroll") now also measures those panels in their shown state (scenario with the longest explanation, boundaries, stop sign / privacy house / emotion mirror done, game result) and 375 en in Large text (`html.msi-large`).
- Known: Large text in my at 375 still overflows relationshipCategorisation, game 2-2-order and game 3-4-meter (not in the test; en Large is green). phDone/emDone are measured with empty summaries.

## 1b: pictures big enough to be useful

- All stage 1b CSS sits at the end of `app/new-ui.css`, inside `@layer msi-fit` with `!important` (layered normal rules lose to app.css, layered `!important` beats everything unlayered).
- Teaching pictures: `flex:1 1 0; min-height:160px; object-fit:contain`. Pager cards get `height: var(--fm-avail)` (set by `applyFocus`), so the picture takes the room left above the Next bar. Laptop (>=900): two columns (picture left, text right), picture >=240.
- Gotcha: the pager also puts `.fm-cap` on a lone image's parent, and `.fm-cap > img{min-height:120px}` from app.css leaks in. Override with `min-height:0`. app.css `max-height:34vh/30vh` caps need `max-height:none`.
- Grid on a page must be scoped with `:not([style*="display: none"])` or hiding stops working.
- Large text uses `html.msi-large` overrides (smaller slots, meter bar icons hidden, shorter scenario/situation pictures). Malay + Large was the tightest case.
- Answer pictures >=96: hygiene quiz trays (drop slots shrink to 44px), order games, face icons (100px), emotion match grids (3 columns).
- Single slots: #rcImg shown whole (contain), .situation-card img and #phCard img no longer cover. Popup comic panels use `clamp(164px, (100dvh-440px)/2, 210px)` on phones.
- Body Changes lessons (`commonChanges*`) and bodyParts joined the same rules in the final pass. SW cache bumped to v28.
- Tests: "Picture sizes" (new, 375 and 1280) and "No scroll" now also runs Large text + Malay at 375. Helpers in scratchpad/image-audit: `pics.cjs`, `fit.cjs`, `q.cjs`, `sum.cjs`, `n.sh`. `tests/_only.js` is an untracked filtered copy of run.js (env ONLY=regex); do not commit.
- Compromises: #rcMe stays small (about 40px phone, 94px laptop) because it sits on the ring; emotion mirror face is about 117px on first visit with the guide open (190px after "Got it"); the box short side is what is measured, letterboxed contain images can display smaller (social scenario 4 landscape options about 160x87); quiz slots are 44px (38px Large); the hero badge exists only on Home, not on lessons, so there was nothing to shrink.
