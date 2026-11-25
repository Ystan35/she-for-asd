# More Games, Phase 1 (engine + Module 2 pilot) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a reusable mini-game engine and four playable games for Module 2 (OK vs NOT OK touch), listed under a "🎮 Games" card so each can be tested alone.

**Architecture:** New `app/games.js` holds the engine, four templates (Sort, Order, Match, Pick) and the game data; each game is a data entry. `app/test-mini13.html` gets only thin hooks: two page divs, `showPage` branches, a script tag, a Games card in `renderSubModules`, and `window.msiRecord`. Meter template and Modules 1, 3, 4, 5 are Phase 2 (after the pilot is tested).

**Tech Stack:** Plain HTML/JS, no build step, no new dependencies. Tests: existing Playwright script `tests/run.js`.

**Spec:** `docs/superpowers/specs/2026-11-23-more-games-design.md` (evidence notes: `docs/research/2026-11-23-asd-evidence-review.md`)

## Global Constraints

- Tap only. No timers, no drag, no fail state, no buzzer sound.
- Wrong tap → soft shake + hint; second wrong tap on the same item → the correct answer is highlighted and the item counts as done.
- 3–5 items per round; progress dots ("2 of 4"); same Back position on every game page.
- Every line of text has a 🔊 button that calls the existing `speak(text)`.
- Strings in `en`, `my`, `zh` with identical keys (existing test `Translations: en, my and zh have identical keys` must keep passing). BM/ZH wording is flagged for native review.
- Reuse existing pictures in `app/` only; no new body imagery. Honour `body.focus-mode` and `prefers-reduced-motion` (no animation).
- Do not call the games "evidence-based".
- Test command: `cd tests && npm test`. Work on branch `feat/more-games`.

## Review Focus

- Double-tapping one card quickly must count one answer, not two.
- Switching language mid-game re-renders text without losing progress.
- Back from a game returns to that module's games list; the phone Back button does not leave the app.
- Replaying a game reshuffles items and resets dots/tries.
- Focus Mode on: no animation, no auto-advancing, same results recorded.
- Cards have `aria-label` and are at least 48px tall (touch target).

## File Structure

- Create `app/games.js`: engine (`window.msiGames`), templates, Module 2 game data, EN/MY/ZH strings.
- Modify `app/test-mini13.html`: page divs `gamesListPage`, `gamePlayPage`; `showPage` hide lines + two branches; `<script src="games.js">` before `</body>`; Games card in `renderSubModules`; `window.msiRecord = record;` inside the progress IIFE; `subTitle` fallback for `g:` keys.
- Modify `tests/run.js`: a `gameTests` block inside `appTests`.

---

### Task 1: Engine core, pages and Games card

**Files:**
- Create: `app/games.js`
- Modify: `app/test-mini13.html` (showPage ~L6260-6340 and its `pageId ===` branches; `renderSubModules` ~L6706; progress IIFE ~L10566; `subTitle` ~L10764 and L11798; before `</body>`)
- Test: `tests/run.js` (inside `appTests`)

**Interfaces:**
- Produces:
  - `msiGames.register(game: {id: string, module: number, type: 'sort'|'order'|'match'|'pick', titleKey: string, icon: string, build(): RoundData})`
  - `msiGames.listFor(moduleId: number): game[]`
  - `msiGames.open(gameId: string): void` shows `gamePlayPage`
  - `msiGames.nextStep(wrongSoFar: number, correct: boolean): 'correct'|'hint'|'reveal'`
  - `msiGames.templates: {[type]: (host: HTMLElement, round: RoundData, api: {answer(itemId: string, correct: boolean): void, done(): void}) => void}`
  - `window.msiRecord(quizKey: string, item: string, ok: boolean)` (exposes the existing `record`)

- [ ] **Step 1: Write the failing tests** (in `appTests`): `Games: nextStep gives correct, hint, reveal` asserting `msiGames.nextStep(0,true)==='correct'`, `nextStep(0,false)==='hint'`, `nextStep(1,false)==='reveal'`; `Games: Module 2 shows a Games card that opens the games list` (open `renderSubModules(2)`, click the Games card, expect `gamesListPage` visible; the 4-games count is asserted in Task 5); `Games: gamesList and gamePlay pages open in every language` (rely on the existing all-pages test, which picks up new `pageId ===` branches).
- [ ] **Step 2: Run** `cd tests && npm test` → expect the three new tests FAIL (`msiGames` undefined).
- [ ] **Step 3: Implement** `msiGames` in `app/games.js` with the signatures above. `open` renders: title, progress dots, a host div for the template, Back button (→ games list), 🔊 on the prompt. Keep dots/tries in a closure per play. Wire the HTML hooks listed under File Structure. The Games card is appended after the module's items and calls `msiGames.showList(moduleId)` which renders `.game-card` entries via `listFor`. `subTitle('g:...')` returns the game's translated title.
- [ ] **Step 4: Run** `npm test` → new tests PASS.
- [ ] **Step 5: Commit** `git add app tests && git commit -m "feat: games engine, pages and Games card"`

### Task 2: Sort template + Game 2.1 "Green, Yellow or Red?"

**Files:** Modify `app/games.js`; Test `tests/run.js`

**Interfaces:**
- Consumes: `msiGames.register`, `templates`, `scenarioData` (items `{image, answer: 'green'|'yellow'|'red'}`, global at L5391)
- Produces: `templates.sort`; game id `'2-1-sort'`

- [ ] **Step 1: Failing tests:** `Game 2.1: round has 5 items drawn from scenarioData with buckets green/yellow/red` (call `game.build()`, assert 5 items, each `answer` in the three buckets, each image exists in `scenarioData`); `Game 2.1: wrong then wrong reveals the answer and the item counts as done` (simulate via `api.answer`).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `templates.sort`: tap a card, then tap a bucket (green/yellow/red buttons with colour + word + 🔊); result goes through `msiGames.nextStep`; correct → card disappears with a quiet ⭐; hint → shake + short hint text; reveal → correct bucket pulses and the card moves there. Register game `2-1-sort` with `build()` choosing 5 random `scenarioData` items. Record via `msiRecord('g:2-1-sort', item.image, ok)`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: sort template and game 2.1`

### Task 3: Order template + Game 2.2 "Say NO, Move away, Tell"

**Files:** Modify `app/games.js`; Test `tests/run.js`

**Interfaces:** Produces `templates.order`; game id `'2-2-order'`; images `2.4 say no.jpg`, `2.4 run.jpg`, `2.4 tell mom.jpg` in that order.

- [ ] **Step 1: Failing tests:** `Game 2.2: correct order is say no, move away, tell`; `Game 2.2: tapping steps out of order shows a hint, not a failure` (wrong first tap → `nextStep` 'hint', progress unchanged).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `templates.order`: shuffled picture cards with numbered empty slots; tap a card to place it in the next slot if correct; wrong tap = hint; second wrong = the right card is highlighted. Reuse the tap-to-place approach of the existing hand-washing quiz (`initHandWashingQuiz`, ~L7541) for look and feel, not its code.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: order template and game 2.2`

### Task 4: Match template + Game 2.3 "Who can I tell?"

**Files:** Modify `app/games.js`; Test `tests/run.js`

**Interfaces:** Produces `templates.match`; game id `'2-3-match'`; pairs: picture `2.4 tell mom.jpg` ↔ "Mom or Dad", `2.2 teacher.jpg` ↔ "Teacher", `2.4 tell police.jpg` ↔ "Police", `2.2 doctor.jpg` ↔ "Doctor (with Mom or Dad)".

- [ ] **Step 1: Failing tests:** `Game 2.3: every pair has a picture that exists and labels in en, my, zh`; `Game 2.3: matching the right label finishes the pair, a wrong label gives a hint`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `templates.match`: tap a picture, then tap a label; labels have 🔊. Same hint/reveal rule. 4 pairs per round.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: match template and game 2.3`

### Task 5: Pick template + Game 2.4 "What do I do?"

**Files:** Modify `app/games.js`; Test `tests/run.js`

**Interfaces:** Produces `templates.pick`; game id `'2-4-pick'`; 3 scenes, each with one right and two wrong text+emoji choices (right: say NO and move away / tell a trusted adult; wrong: stay quiet; hug back). Scene pictures reuse existing red/yellow scenario images (view each before use; skip any that looks unsuitable).

- [ ] **Step 1: Failing tests:** `Game 2.4: each scene has exactly one right choice`; `Game 2.4: Module 2 now lists 4 games` (this also turns Task 1's count test green).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `templates.pick`: large choice cards, one tap per answer, same hint/reveal rule; choices shuffled each play.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: pick template and game 2.4`

### Task 5b: Review-focus tests (one per Review Focus line)

**Files:** Test `tests/run.js`; fix `app/games.js` as needed

- [ ] **Step 1:** Add tests: double-tap counts once (`api.answer` guarded per item); language switch mid-game keeps the dot count; Back from a play page lands on `gamesListPage`; replay reshuffles (two `build()` runs differ across 20 tries or reset dots); Focus Mode on → computed `animation-name` is `none` on `.game-card`; every `.game-card` and choice has `aria-label` and `offsetHeight >= 48`.
- [ ] **Step 2: Run** `npm test`; fix failures in `app/games.js`; re-run → all PASS.
- [ ] **Step 3: Commit** `test: games review-focus cases`

### Task 6: Learning Report and full smoke run

**Files:** Modify `app/test-mini13.html` (report `subTitle`, flagged list); Test `tests/run.js`

- [ ] **Step 1: Failing test:** `Games: finishing every Module 2 game in en, my, zh records results and the Learning Report names the game` (play each game by always answering right via `msiRecord`-visible path; open the report; expect the game title text, not `g:2-1-sort`).
- [ ] **Step 2: Run** → FAIL. **Step 3:** fix the report label path (`subTitle` fallback). **Step 4: Run** → PASS (all existing 3-language page and image tests still green).
- [ ] **Step 5: Commit** `feat: games in Learning Report` then open a PR to `main`.
