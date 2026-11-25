# More games per module — design (draft for approval)

## Why
Each of the 5 modules has about one game. Add 3–4 per module so the team can test them one by one with autistic children/parents and keep the ones that work best. Not a build-everything-and-let-the-child-choose feature; no A/B tooling.

## Goals / non-goals
- Goals: 3–4 playable games per module, each listed on its module so it can be opened and tested alone; every game follows autism-friendly rules (below).
- Non-goals: new pictures (reuse `img/`; new art only where a game has no usable picture, via the existing Gemini workflow), a game-picker UI per child, comparing games in the Learning Report, timers/scores/leaderboards.
- Anti-goal: games that stress the child (timers, "WRONG!" sounds, losing points).

## Design rules (from autism learning research; general knowledge, not live-verified)
1. Predictable: same layout every round, progress dots ("2 of 4"), same Back/Next positions.
2. Errorless: wrong tap = soft shake + hint; after 2 tries the right answer is highlighted. No fail state, no buzzer.
3. Tap only (no drag, no timers); one idea per screen; 3–5 items per round.
4. Concrete pictures + short literal sentences; every line has 🔊 (works with parent recordings).
5. Show before ask: first a worked example, then the child tries.
6. Generalise: same rule across home / school / outside scenes.
7. Calm reward: ⭐ and a quiet "Well done"; sound optional; honours Focus Mode and reduce-motion.

## Approaches
A. Bespoke page per game (~17 pages in a 13k-line file): most flexible, most code and bugs.
B. **Five reusable game templates, each game is a small data entry (recommended).** One engine enforces the rules above; adding a game = adding data + strings.
C. Separate mini-app/iframe: isolates code but breaks voice, language, profile and progress sharing.

## Templates
- **Sort**: tap a card, tap its bucket (2–3 buckets).
- **Pick**: scene + 2–3 picture choices ("what should I do?").
- **Order**: tap pictures in sequence (reuse the existing ordering quiz logic).
- **Match**: pairs / memory (reuse the emotion-match logic).
- **Meter**: choose size (small/medium/big) + the tool for it.

## Proposed games (3–4 per module; existing game kept as one)
| Module | Games |
|---|---|
| 1 Public vs Private | Sort: public/private places · Pick: "What do I do?" (changing clothes, toilet) · Order: getting changed in private (door, change, open) · Match: action ↔ the right place |
| 2 OK vs NOT OK touch | Sort: Green/Yellow/Red cards · Order: Say NO → Move away → Tell a trusted adult · Match: who is a trusted adult · Pick: role-play "what do I say?" (+ existing scenario game) |
| 3 Emotions | Match faces (existing) · Sort: body clue → feeling (tight tummy = scared) · Meter: how big is my feeling + pick calm tool · Order: calming steps |
| 4 Puberty | Order: hygiene routines (existing) · Sort: daily vs sometimes care · Match: change ↔ what to do (sweat → shower) · Pick: "what happens next?" |
| 5 Relationships | Sort: people into circles (My Circles) · Match: greeting ↔ person (hug / high-five / wave) · Pick: "ask first" scenes · Order: respect a NO (stop → say OK → do something else) |

## How it fits the app
- Each module's topic list gets a "🎮 Games" card → a games list for that module → each game, labelled so testers can say "Game 2.3".
- Games record results with the existing progress recorder (quiz id = game id), so the Parent Report keeps working.
- Strings in English, Bahasa Melayu and Chinese. BM/ZH wording needs native review before real use.
- Tests: extend `tests/run.js` with a smoke test that opens every game and finishes it.

## Phasing
1. Build the 5 templates + Module 2 games (pilot), you test.
2. Adjust the rules/templates from what you see.
3. Roll out Modules 1, 3, 4, 5.

## Left to the builder
Exact picture picks per game, wording of hints, star/praise sounds, how many rounds each.

## Risks
- Modules 1 and 4 touch sensitive topics: only use the existing cartoon, clothed pictures; no new body imagery without review.
- Research is from general knowledge; the web search failed, so nothing here is cited.
