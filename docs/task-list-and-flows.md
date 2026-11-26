# My Safety Island: User Task List and Interface Flows (DRAFT)

Covers Presentation criteria C3 (Task List, 3 marks) and C4 (Interface Flow, 3 marks), plus Report section 3.
The experts test **these same tasks**, so freeze the list before the expert sessions.

**Definitions used**
- **Data-driven:** what the screen shows, or where it goes next, depends on **stored data** (the parent's settings, progress, scores, saved recordings).
- **Event-driven:** the screen reacts to **events as they happen**: a tap, a timer, the microphone, an idle timeout, the phone's Back button.
- **Both:** an event triggers the step, **and** stored data decides or records the result.

> 📷 = screenshot placeholder. Take the screenshots on a laptop window (1366 × 768), the app in English, and save them as `docs/fig/flows/<code>.png`.
> **Diagrams:** `docs/flow-legend.png` and `docs/flow-T1.png` … `flow-T7.png`. Run `python -X utf8 docs/make_flows.py` after adding screenshots and they appear inside the diagram boxes.

---

## 1. Task list

| # | Task (what the user is asked to do) | User | Type | Why this type | Why it is new to the user |
|---|---|---|---|---|---|
| T1 | Set up the app for the first time: say who is setting it up, create a parent password, choose the child's gender and reading voice, and decide whether to hide the other gender's puberty topic | Parent | **Data-driven** | The answers are saved (localStorage), and they decide which topics and which voice the child gets from then on | Most children's apps have no parent setup that changes the content. This one adapts the puberty topics to the child |
| T2 | Learn the Touch Traffic Light (Module 2), then play **"Green, Yellow or Red?"** and judge each touch scenario | Child | **Both** | Taps and the 🔊 button are events, and the gentle hint appears after a quiet spell (timer event). The game saves each round's result, and the help level fades as the child gets more rounds right (stored data) | A traffic-light rule for touch is a new idea, and so is judging a scene rather than answering a fact quiz |
| T3 | When feeling upset, open **Calm Down Tools → Deep Breathing** and finish one breathing cycle | Child | **Event-driven** | A timer drives the breathe-in, hold and breathe-out animation and voice. Start/Stop is a tap event. Nothing needs stored data | A guided breathing tool inside a learning app is unfamiliar. The child follows timing instead of answering questions |
| T4 | Learn **My Circles** (Module 5), then play the practice game: put each person (family, friend, teacher, stranger) in the right circle across 3 levels | Child | **Both** | Tap-to-place is an event, with instant right/wrong feedback. The level reached and the results are saved and later shown in the Learning Report | Sorting people into closeness circles is a new way to think about relationships for an ASD child |
| T5 | Parent sets the "Changes for Boys/Girls" topic to **With parent**. The child then tries to open it and the app asks for the parent password | Parent + Child | **Both** | The topic setting is stored data that changes what the child's tap does (the tap event opens a password gate instead of the lesson) | Content locks per topic with three states (Show / With parent / Hide) are not found in common learning apps |
| T6 | Open the **Learning Report** and find which topic needs more practice and which question the child got wrong most often | Parent | **Data-driven** | The whole screen is built from saved progress: time spent, active days, quiz accuracy, the most-missed questions | Parents rarely get a per-question report, with pictures, of what their child struggles with |
| T7 | Record your own voice for one lesson line in **Recording Mode**, then play the lesson and hear your voice instead of the computer voice | Parent | **Both** | Record/Stop are microphone events. The recording is saved (IndexedDB) and replaces the computer voice for that line from then on (stored data) | Replacing an app's voice with a familiar parent voice is uncommon. It also helps ASD children who prefer a known voice |

Optional 8th task, if the group wants one more: **T8 Turn on Focus Mode and go through a lesson one card at a time** (Both: a stored setting changes the layout, Next/Back are tap events).

---

## 2. Global navigation (applies to every flow)

These routes work from almost every screen. Draw them once as a legend, then reference them in each flow.

| Route | What it does |
|---|---|
| **Sidebar (laptop) / bottom bar (phone): 🏠 Home** | Back to the Welcome/Home screen |
| **Sidebar / bottom bar: 📋 Contents** | List of the 5 modules |
| **Sidebar / bottom bar: 👨‍👩‍👧 Parent Portal** | Asks for the parent password, then opens the portal |
| **Breadcrumb bar** ("Home › Module › Topic › Page 2 of 5") | Tap any earlier level to jump straight back to it |
| **← Back button** on each page | One step back |
| **Phone/browser Back** | One step back inside the app (does not exit) |
| **Tap outside a pop-up / Cancel** | Closes any pop-up |
| **🌐 Language button** | Switch EN / BM / 中文 on any screen (same position, content re-translated) |
| **🫧 Calm button** | Floats on lesson pages and opens a breathing screen |
| **Gentle hint (idle 15/30/60 s)** | Screen softly blurs and highlights the next step with a spoken "Tap here" |

📷 `G-01` Sidebar (or phone bottom bar) + breadcrumb bar (one screen showing both)

---

## 3. Interface flows

Notation: `[Screen]` → *action* → `[Next screen]`. **Alt:** = an alternative way to reach that screen. **State:** = an in-between screen or pop-up.

### T1 First-run setup (Parent, Data-driven)

```
[Who is setting this up? + language chips] --tap Parent / Guardian / Teacher-->
   [Setup form: password + confirm, child Boy/Girl, voice male/female, ☑ hide other gender's topic]
   --tap Start--> [Parent Portal] --Home--> [Home, ready for the child]
```
- **State:** password empty or not matching, or child/voice not picked → error message, stays on the form
- **Alt:** tap **Myself** → confirm pop-up → form without a password → straight to Home · "Change" button on the form goes back to the role step · answers can be changed later via Parent Portal → Topics / Voice
- **Data written:** role, password, child gender, voice, hide setting, language

📷 `T1-01` Who is setting this up?
📷 `T1-02` Setup form (plus a 2nd shot showing an error)
📷 `T1-03` Parent Portal right after setup
📷 `T1-04` Home, ready for the child

### T2 Traffic Light lesson + "Green, Yellow or Red?" game (Child, Both)

```
[Home] --Start--> [Contents] --tap Module 2--> [Module 2: OK and Not OK Touch]
   --tap "2-2 The Touch Traffic Light"--> [Green Light 1] --Next--> [Green Light 2] --Next--> [Yellow Light 1]
   --Next--> [Yellow Light 2] --Next--> [Red Light 1] --Next--> [Red Light 2] --Back to Module--> [Module 2]
   --tap "2-3 Green, Yellow or Red?" (or the 🎮 Games card)--> [Games list: Module 2] --tap game--> [Game play]
   --tap Green / Yellow / Red--> (Feedback: correct ✓ / hint / reveal) --Next--> ... --> (Finish: reward ⭐) --> [Module 2]
```
- **Alt entry to Module 2:** Home topic card "OK and Not OK Touch" (skips Contents) · breadcrumb "Module 2" · bottom nav Contents → Module 2
- **Alt entry to the game:** Module 2 → 🎮 Games card → Games list
- **States:** 🔊 reads the scene aloud · wrong once → hint · wrong twice → the answer is shown · idle → gentle hint highlights a light · Focus Mode on → one card at a time with big Back/Next
- **Data written:** game rounds, clean rounds (help fades), topic ⭐

📷 `T2-01` Home with topic cards
📷 `T2-02` Contents
📷 `T2-03` Module 2 page (topic list + Games card)
📷 `T2-04` Green Light lesson page
📷 `T2-05` Red Light lesson page
📷 `T2-06` Games list for Module 2
📷 `T2-07` Game play: scenario with the three lights
📷 `T2-08` Feedback: correct
📷 `T2-09` Feedback: hint / reveal after a wrong answer
📷 `T2-10` Finish screen with reward
📷 `T2-11` Gentle hint blur state

### T3 Calm Down Tools → Deep Breathing (Child, Event-driven)

```
[Home] --Start--> [Contents] --tap Module 3--> [Module 3: My Feelings]
   --tap "3-4 Calm Down Tools"--> [Deep Breathing] --tap Start--> (Animation: Breathe in → Hold → Breathe out, with voice)
   --cycle ends / tap Stop--> [Deep Breathing, stopped] --Next--> [Grounding 5-4-3-2-1]  or  --Back--> [Module 3]
```
- **Alt entry:** 🫧 Calm button floating on any lesson page · Home topic card "My Feelings" · from the 3-3 "When Feelings Are Strong" scenarios → Back to Module → 3-4 · breadcrumb
- **States:** running / paused · reduce-motion on → the circle doesn't animate, text and voice only
- **Events:** tap Start/Stop, the timer for each phase

📷 `T3-01` Module 3 page
📷 `T3-02` Deep Breathing, before start
📷 `T3-03` Deep Breathing, mid-cycle (Breathe in)
📷 `T3-04` Grounding 5-4-3-2-1 (the next tool)

### T4 My Circles lesson + practice (Child, Both)

```
[Home] --Start--> [Contents] --tap Module 5--> [Module 5: People and Boundaries]
   --tap "5-1 Kinds of People I Know"--> [My Circles lesson] --Next--> [My Circles Practice: Level 1]
   --tap a person, tap a circle--> (Feedback ✓ / try again) --> [Level 2] --> [Level 3] --> (Finish ⭐) --> [Module 5]
```
- **Alt entry:** Home topic card "People and Boundaries" · Module 5 → 🎮 Games card → My Circles Practice (skips the lesson)
- **States:** person placed in the wrong circle → it bounces back with a hint · level complete · idle hint
- **Data written:** level reached, results → shown in the Learning Report (links to T6)

📷 `T4-01` Module 5 page
📷 `T4-02` My Circles lesson
📷 `T4-03` Practice Level 1
📷 `T4-04` Wrong-placement feedback
📷 `T4-05` Level complete / finish

### T5 Lock a topic "With parent" → child meets the password gate (Parent + Child, Both)

```
PARENT: [any screen] --bottom nav Parent Portal--> (Enter Password pop-up) --correct--> [Parent Portal]
   --tap Topics--> [Topics settings] --set "Changes for Boys" to With parent--> (saved) --Back--> [Parent Portal]
CHILD:  [Contents] --tap Module 4--> [Module 4: Growing Up] --tap "4-2 Changes for Boys" 🔒-->
   (Enter Password pop-up) --correct--> [Voice Changes lesson] (T5-07)   |   --Cancel / tap outside--> [Module 4]
```
- **Alt entry to the portal:** Portal's own Back returns to Contents · breadcrumb
- **States:** wrong password → error message, stays on the pop-up · topic set to **Hide** → it doesn't appear in Module 4 at all · **Show** → opens directly
- **Data:** the topic's state (Show / With parent / Hide) is read every time Module 4 is drawn

📷 `T5-01` Enter Password pop-up
📷 `T5-02` Parent Portal home
📷 `T5-03` Topics settings (Show / With parent / Hide)
📷 `T5-04` Module 4 with the locked topic 🔒
📷 `T5-05` Password gate when the child taps it
📷 `T5-06` Module 4 with the topic hidden (comparison)
📷 `T5-07` Voice Changes lesson, opened after the password

### T6 Learning Report (Parent, Data-driven)

```
[any screen] --Parent Portal--> (Enter Password) --> [Parent Portal] --tap Learning Report--> [Learning Report]
   --scroll--> (Summary: time, active days, topics done) → (Quiz accuracy per topic) → (Needs more practice)
   → (Most-missed questions, with pictures) --Back--> [Parent Portal]
```
- **Alt:** "Reset progress" at the bottom → confirm pop-up → report cleared (a destructive action, so it asks first)
- **States:** a new child with no data → empty report message · after T2 and T4 → filled report
- **Data read:** everything on this page

📷 `T6-01` Parent Portal (Learning Report button)
📷 `T6-02` Report summary (top)
📷 `T6-03` Needs more practice + most-missed questions
📷 `T6-04` Empty state (fresh install)
📷 `T6-05` Reset progress confirm pop-up

### T7 Record your own voice (Parent, Both)

```
[any screen] --Parent Portal--> (Enter Password) --> [Parent Portal] --tap Voice--> [Voice settings]
   --turn on Recording Mode--> [Contents] --open any lesson--> [Lesson page, each line shows 🎙 Record]
   --tap Record--> (microphone permission, first time only) --> (recording…) --tap Stop--> (▶ Play back / Re-record)
   --turn off Recording Mode--> [Lesson page] --tap 🔊--> hears the parent's voice
```
- **Alt:** Voice settings also let the parent change the device voice, pitch and speed per language without recording · "Delete all recordings" → confirm pop-up
- **States:** microphone blocked → explanation message · no HTTPS → recording unavailable message
- **Data written:** recording saved per line (IndexedDB)

📷 `T7-01` Voice settings page
📷 `T7-02` Recording Mode toggle on
📷 `T7-03` Lesson page with 🎙 Record buttons
📷 `T7-04` While recording
📷 `T7-05` Playback / re-record

---

## 4. Screenshot capture list

Tick off each one as you capture it. Save to `docs/fig/flows/` using the code as the file name (e.g. `T2-07.png`).
The old screenshots in `docs/fig/` are out of date; retake everything.

| Code | Screen | Got it |
|---|---|---|
| G-01 | Bottom nav + breadcrumb | ☐ |
| T1-01 … T1-04 | Setup flow (4) | ☐ |
| T2-01 … T2-11 | Traffic light + game (11) | ☐ |
| T3-01 … T3-04 | Deep breathing (4) | ☐ |
| T4-01 … T4-05 | My Circles (5) | ☐ |
| T5-01 … T5-07 | Topic lock (7) | ☐ |
| T6-01 … T6-05 | Learning Report (5) | ☐ |
| T7-01 … T7-05 | Voice recording (5) | ☐ |

**Total: 42 screenshots.** Many repeat across tasks (Home, Contents, Parent Portal, password pop-up). Capture each once and reuse it.

---

## 5. Checked in the real app (26 Nov 2026, screenshots in docs/fig/flows/)

- T1: after Start the app opens the Parent Portal with a "Before your child starts" checklist; **Start learning** goes to Home with the toast "All set! You can hand the device to your child."
- T2: the game is opened from the **🎮 Games** card (Games list → "Green, Yellow or Red?"). Topic 2-3 is a separate scenario practice page. First play shows a worked example ("Watch first", T2-07a). Wrong once → hint and try again (T2-09); wrong twice → right answer shown (T2-09b). The traffic-light lesson has 6 pages.
- T4: a wrong circle shows "Try again!" with the circle's rule; the person stays until placed right. Each level ends with "Level N complete → Next level" (3 levels).
- T5: after setup for a boy, "Changes for Boys" defaults to **With parent** and "Changes for Girls" to **Hide**. The gate pop-up is titled "Learn together".
- T6: empty report says "Doing well — nothing flagged yet." with 0 min / 0 active days / 0 of 15 topics.
- T7: the Recording Mode bar says "Open a lesson: each sentence read aloud will appear here for you to record." Tapping 🔊 on a line puts it in the bar with ● Record / ▶ Listen; after recording, 🗑 Delete appears. ✓ Finish turns Recording Mode off.
- ⚠ Possible UI issue: on a laptop the Recording Mode bar is a tall dark panel that covers most of the lesson (see T7-02 to T7-05). Worth checking before the expert review.

Extra state shots: T1-02b, T2-07a, T2-09b.
