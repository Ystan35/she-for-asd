# Games inside the topics (Option A) Implementation Plan

> **For agentic workers:** execute natively, task by task, TDD (`cd tests && npm test`). Branch `feat/more-games`.

**Goal:** Games are the last step of a topic's lesson, not a separate list. After the last lesson page, the child plays the topic's game(s), then sees the topic's congratulations and ⭐.

**Spec:** `docs/superpowers/specs/2026-11-23-more-games-design.md` (changed by the user: games live inside each topic, "Option A"). Phase 1 covers Module 2 only.

## Global Constraints
Same as the Phase 1 plan: tap only, no timers, hint then reveal, EN/MY/ZH, existing pictures, Focus Mode safe, 48px targets.

## Mapping (Module 2)
| Topic | Game(s) at the end |
|---|---|
| 2-1 Types of Touch | new `2-1-types` (sort 4 pictures into friendly / caring / medical / harmful) |
| 2-2 Traffic Light | `2-1-sort` (Green, Yellow or Red?) |
| 2-3 Scenario practice | none (it already is a game) |
| 2-4 How to Respond | `2-2-order`, then `2-3-match`, then `2-4-pick` |

## Tasks
1. **Remove the separate list.** Delete the Games card (`addCard` call in `renderSubModules`), `gamesListPage`, `showList/renderList/backFromList`, the `game-card` code and their tests. Keep the play page. Game ids stay.
2. **Topic mode in the engine.** `msiGames.TOPIC = {'2-1': ['2-1-types'], '2-2': ['2-1-sort'], '2-4': ['2-2-order','2-3-match','2-4-pick']}`; `msiGames.playTopic(sub, onDone)` plays the ids in order; each ends with a "Continue ›" button (not "Play again"); after the last, calls `onDone`. Back leaves to the topic list. Test: `playTopic` chains the games and calls `onDone` once.
3. **Hook into topic finish.** In `app/test-mini13.html` (two spots: the capture-phase finish-button interceptor and `msiFinishTopic`): if the topic has games and all its pages were seen, play the games first, then mark the topic task done (`msiTaskDone(sub)`), then `showCongrats`. Add `'2-1','2-2','2-4'` to `TASKS` so the ⭐ needs the games. Expose `window.msiPagesSeen(sub)` from the progress IIFE. Test: finishing topic 2-2's last page opens the sort game; finishing the game shows the congratulations; going to the list shows ⭐ on 2-2.
4. **Game `2-1-types`.** Generalise the Sort template: buckets are data (`{key, icon, color, labelKey}`) instead of the green/yellow/red map. Cards: `2.1 handshake.jpg` friendly, `2.1 hug.jpg` caring, `2.1 dentist.jpg` medical, `2.1 harm.jpg` harmful; labels reuse `touchFriendlyTitle`, `touchCaringTitle`, `touchMedicalTitle`, `touchHarmfulTitle`. Tests: round data valid in 3 languages; the existing sort tests still pass.
5. **Final checks.** Full suite, review pass, push.

## Review Focus
- Topic already finished once: replaying the topic must not trap the child in games (games are skippable? No: shown every time, with Continue each time; ⭐ stays).
- Child leaves mid-game with Back: topic stays unfinished, list shows no ⭐.
- Language switch mid-game keeps progress (already covered).
- The `Next`-style finish button on topic pages that go straight back to the list must still work for topics without games (2-3, other modules).
