# My Safety Island: User Task List and Interface Flows

Covers Presentation criteria C3 (Task List, 3 marks) and C4 (Interface Flow, 3 marks), plus Report section 3.
The experts test **these same tasks**, so freeze the list before the expert sessions.

**Definitions used**
- **Data-driven:** what the screen shows, or where it goes next, depends on **stored data** (the parent's settings, progress, scores, saved recordings).
- **Event-driven:** the screen reacts to **events as they happen**: a tap, a timer, the microphone, an idle timeout, the phone's Back button.
- **Both:** an event triggers the step, **and** stored data decides or records the result.

> **Updated 8 Dec 2026** to match today's app and the montage (T3 is now Balloon Breath). All screenshots were retaken from the real app.
> **Diagrams** (vertical, one step per row, readable at page width; T2 and T7 come in two parts): `docs/flow-legend.png`, `docs/flow-T1.png` … `flow-T9.png`, and the official framework `docs/framework-official.png`.
> **Redo the screenshots** after the app changes: serve the app (`cd app && python3 -m http.server 8123`), run `node docs/capture_flows.js` (clicks through every task in a 1366 × 768 window, English, and saves `docs/fig/flows/<code>.png`), then `python -X utf8 docs/make_flows.py` to redraw the diagrams.
> ⚠ = a guess or a team judgement that nobody has checked with real users yet.

---

## 1. Task list (checklist A1 to A5)

Numbered in the order the experts do them: setup first, then the child tasks, then the parent tasks (renumbered 9 Dec 2026; T5 and T6 are new).

**Child tasks**

| # | Task (what the user is asked to do) | User | Type | Why this type | Why it is new to the user ⚠ |
|---|---|---|---|---|---|
| T2 | Learn the Touch Traffic Light (Module 2), then play **"Green, Yellow or Red?"** and judge each touch scene | Child | **Both** | Taps, the 🔊 buttons and the gentle hint after a quiet spell are events. Each answer is saved: the help fades as the child gets rounds right, and the misses appear in the Learning Report | A traffic-light rule for touch is a new idea, and so is judging a scene rather than answering a fact quiz |
| T3 | When feeling upset, open **Calm Down Tools**, switch to **Balloon Breath** ("Use my breath") and blow up one balloon | Child | **Event-driven** | The microphone level (or press-and-hold) fills the balloon live, and a timer paces "breathe in / blow". Nothing is recorded or saved | Calming down by blowing up an on-screen balloon with your own breath is not something a learning app usually asks for |
| T4 | Learn **My Circles** (Module 5), then play the practice: put each person in the right circle, Level 1 of 3 | Child | **Both** | Tapping a circle gives instant feedback (event). Every answer is saved for the Learning Report, and the next level unlocks only after this one (stored data) | Sorting people into closeness circles is a new way to think about relationships for an ASD child |
| T5 | Open **Stop! Hand Sign** (Module 2), start the camera and hold up an open palm in each of the 3 scenes until "You can say STOP!" | Child | **Both** | The open palm seen by the camera is the event that moves each scene on; finishing all 3 marks topic 2-5 done (stored). Camera frames stay in memory and are never saved | Practising a real body response (a STOP hand) with the camera, not just tapping an answer, is new for a safety lesson |
| T6 | Open **Emotion Mirror** (Module 3), pick a face, start the camera and copy it until the meter fills; do all four (happy, sad, angry, scared) | Child | **Event-driven** | The camera reads the face live and the "How close" meter reacts at once. Nothing is stored: the photos are deleted when the child leaves | Copying a feeling face in a mirror that scores you is unusual, and it practises expression, not only naming feelings |

**Parent tasks**

| # | Task (what the user is asked to do) | User | Type | Why this type | Why it is new to the user ⚠ |
|---|---|---|---|---|---|
| T1 | Set up the app for the first time: say who is setting it up, create a parent password, pick the child (Boy/Girl), the reading voice and a learning profile, and decide whether to hide the other gender's puberty topic | Parent | **Data-driven** | The answers are saved on the device, and they decide which topics, which voice and how much help the child gets from then on | Most children's apps have no parent setup that changes the content. This one adapts the puberty topics and the help level to the child |
| T7 | Parent sets "Changes for Boys" to **With parent**. The child then opens it and the app asks for the parent password ("Learn together") | Parent + Child | **Both** | The topic setting is stored data that changes what the child's tap does (the tap event opens a password gate instead of the lesson) | Per-topic locks with three states (Show / With parent / Hide) are not found in common learning apps |
| T8 | Open the **Learning Report** and find which topic needs more practice and which pictures the child got wrong most often | Parent | **Data-driven** | The whole screen is built from saved progress: time, active days, topics done, quiz accuracy, most-missed pictures | Parents rarely get a per-question report, with pictures, of what their child struggles with |
| T9 | Turn on **Recording Mode**, record your own voice for one lesson line, and hear it play back | Parent | **Both** | Record / Stop are microphone events. The recording is saved on the device (IndexedDB) and replaces the computer voice for that line from then on | Replacing an app's voice with a familiar parent voice is uncommon. It also helps ASD children who prefer a known voice |

⚠ The montage (`docs/montage/`) still uses the old numbering: its T5 to T7 labels should become T7 to T9. Keep them identical in the slides, the expert task script and the report (checklist K2).


---

## 2. Global navigation (applies to every flow)

These routes work from almost every screen. `docs/flow-legend.png` draws them once, so each flow only shows its own extra ways in.

| Route | What it does |
|---|---|
| **Sidebar (laptop) / bottom bar (phone): Home** | Back to the Home screen |
| **Sidebar / bottom bar: Contents** | List of the 5 modules |
| **Sidebar / bottom bar: Help** | Help page |
| **Sidebar / bottom bar: Parent Portal** | Asks for the parent password, then opens the portal |
| **Breadcrumb bar** ("Home › Module ▾ › Topic") | Tap Home or the module to jump back; the module crumb opens a menu of its topics |
| **← Back button** on each page | One step back |
| **Phone/browser Back** | One step back inside the app (closes a pop-up first) |
| **Cancel / tap outside a pop-up** | Closes it |
| **🔊 Hear page** | Reads the whole screen aloud |
| **🌐 Language** | English / Bahasa Melayu / 中文 on any screen |
| **Calm button** (bottom right) | Opens "Take a break": a breathing circle, or the balloon |
| **Gentle hint** | After a quiet spell the screen softens and the next step says "Tap here" |

---

## 3. Interface flows (checklist B1 to B4)

Notation: `[Screen]` → *action* → `[Next screen]`. **Alt:** another way in. **State:** an in-between screen or pop-up. Codes like `T2-07` are the screenshots in `docs/fig/flows/`.

### T1 First-run setup (Parent, Data-driven) · `flow-T1.png`

```
[Step 1: Who is setting this up? + language chips] --tap Parent / Guardian / Teacher-->
   [Step 2: password + confirm, child Boy/Girl, reading voice, learning profile, ☑ hide other gender's topic]
   --tap Start--> [Parent Portal: "Before your child starts"] --tap Start learning--> [Home + toast "All set!"]
```
- **States:** passwords don't match → "Passwords do not match!" and the form stays (T1-02b) · child or voice not picked → error
- **Alt:** tap **Myself** → confirm pop-up → setup without a password · "Change" on step 2 goes back to step 1 · every answer can be changed later in Parent Portal → Topics / Voice / Game learning profile
- **Data written:** role, password, child gender, voice, learning profile, hide setting, language

### T2 Traffic Light lesson + "Green, Yellow or Red?" game (Child, Both) · `flow-T2-part1.png` (lesson), `flow-T2-part2.png` (game)

```
[Home] --Contents--> [Contents] --tap OK and Not OK Touch--> [Module 2]
   --tap The Touch Traffic Light--> [Green Light Touch, page 1 of 6] --Next (each page has ~4 cards)--> ... [Red Light Touch, page 6 of 6]
   --breadcrumb "OK and Not OK Touch"--> [Module 2] --tap Games--> [Games: OK and Not OK Touch]
   --tap Green, Yellow or Red?--> (first time: "Watch first" worked example, Got it) --> [Game: scene + 3 lights, 1 of 5]
   --tap a light--> (Feedback "Yes!" + Next) --> ... round 5 --> (Well done! Game finished)
```
- **Alt entry to Module 2:** Home topic card (skips Contents) · breadcrumb module menu
- **Alt entry to the game:** Module 2 → Games card, without doing the lesson
- **States:** wrong once → hint, try again (T2-09) · wrong twice → the right answer is shown (T2-09b) · idle → gentle hint "Tap here" (T2-11) · topic 2-3 "Green, Yellow or Red?" in the topic list opens a separate scenario page, not this game
- **Data written:** each answer and miss, clean rounds (help fades), game finished

### T3 Calm down with Balloon Breath (Child, Event-driven) · `flow-T3.png`

```
[Contents] --tap My Feelings--> [Module 3] --tap Calm Down Tools--> [Deep Breathing tool (flower)]
   --tap 🎈 Use my breath--> [Balloon Breath: Balloons 0] --tap Start microphone--> ("Breathe in through your nose…")
   --blow (or press and hold the balloon) ~4 s--> (balloon grows, "Blow slowly…") --> (Balloons: 1 + praise)
```
- **Alt entry:** the **Calm** button on any page → "Take a break" → Use my breath (T3-06, T3-06b) · Home topic card "My Feelings"
- **States:** mic blocked or missing → "press and hold the balloon" instead · Stop → mic off · "Back to the flower" returns to the timed flower · reduce motion / Focus Mode → no floating animation
- **Events:** tap, press-and-hold, the live mic level, the pacing timer. Nothing is stored (the page says "Your sound is never recorded.")

### T4 My Circles lesson + practice (Child, Both) · `flow-T4.png`

```
[Contents] --tap People and Boundaries--> [Module 5] --tap Kinds of People I Know-->
   [My Circles lesson, circle 1 of 5] --Next × 4, then Practice--> [My Circles - Practice, Level 1 of 3]
   --tap a circle--> ("Try again!" with the circle's rule) --tap the right circle--> ("Correct!" + Next) ... --> (Level 1 complete → Next level)
```
- **Alt entry:** Home topic card · Module 5 → Games card ("Who Is It?", a related sort game, not this practice)
- **States:** wrong twice → the right circle is outlined · levels 2 and 3 add more circles
- **Data written:** each answer (right/wrong) → Learning Report, task done after level 3

### T5 Stop! Hand Sign (Child, Both) · `flow-T5.png`

```
[Contents] --tap OK and Not OK Touch--> [Module 2] --tap Stop! Hand Sign--> [Stop! Hand Sign: scene 0 / 3 + how to play]
   --tap Start camera--> (camera on: "Show STOP with your hand.") --hold up an open palm 1 s--> (praise, the person steps back, 1 / 3)
   --repeat for scenes 2 and 3--> ("You can say STOP!" + Play again)
```
- **States:** no camera or permission blocked → "I showed STOP" button instead (T5-03b) · no palm for a while → gentle hint
- **Data written:** topic 2-5 done after the 3rd scene. Camera frames are never saved
- ⚠ The cloud has no real hand, so the screenshots use the test suite's hand-sign stub and Chrome's test camera picture

### T6 Emotion Mirror (Child, Event-driven) · `flow-T6.png`

```
[Contents] --tap My Feelings--> [Module 3] --tap Emotion Mirror--> [Emotion Mirror: pick a face]
   --tap happy--> (hint "Mouth goes up.") --tap Start camera--> (camera on, "How close" meter) --make the face-->
   ("Great! That is a happy face!", ✓ on the face) --repeat for sad, angry, scared--> [My faces: 4 photos + Play again]
```
- **States:** no face in view → "Move your face into the box." · no camera → "copy it with me" without the camera
- **Data:** nothing stored; Play again or leaving deletes the photos
- ⚠ Screenshots use the test suite's face-expression stub and Chrome's test camera picture

### T7 Lock a topic "With parent" → child meets the password gate (Parent + Child, Both) · `flow-T7-part1.png` (parent), `flow-T7-part2.png` (child)

```
PARENT: [any screen] --sidebar Parent Portal--> (Enter Password) --correct--> [Parent Portal]
   --tap Topics--> [Topics: Show / With parent / Hide] --Changes for Boys = With parent--> (saved at once)
CHILD:  [Contents] --tap Growing Up--> [Module 4, topic tagged "With parent"] --tap Changes for Boys-->
   (Learn together: password) --parent types password--> [Voice Changes lesson]   |   --Cancel--> [Module 4]
```
- **States:** wrong password → "Incorrect password!" (T7-01b) · set to **Hide** → the topic is not in Module 4 at all (T7-06) · **Show** → opens directly
- **Data:** the topic's state is read every time Module 4 opens. After setup for a boy, "Changes for Boys" starts as With parent and "Changes for Girls" as Hide

### T8 Learning Report (Parent, Data-driven) · `flow-T8.png`

```
[any screen] --Parent Portal--> (Enter Password) --> [Parent Portal] --tap Learning Report-->
   [Learning Progress: time, active days, topics done (of 18, see section 6), quiz accuracy, Needs more practice + "Often answered wrong" pictures]
   --scroll--> [progress per topic, with quiz accuracy] --Back--> [Parent Portal]
```
- **States:** no data yet → "Doing well — nothing flagged yet." (T8-04) · Reset progress at the bottom → "Are you sure?" (T8-05)
- **Data read:** everything on the page. The screenshots use demo progress, not a real child

### T9 Record your own voice (Parent, Both) · `flow-T9.png`

```
[Parent Portal] --tap Voice--> [Voice settings] --tick Recording Mode--> (Recording Mode bar: "Open a lesson…")
   --Contents → any lesson--> [Lesson: the line read aloud appears in the bar] --tap ● Record--> (Recording… 0:01)
   --tap ■ Stop--> (Saved: Listen / Re-take / Delete) --tap ✓ Finish--> lessons now play the parent's voice
```
- **Alt:** record straight from the phrase checklist on the Voice page (45 key phrases) · change reading voice, pitch and speed without recording
- **States:** microphone blocked → explanation message · tap 🔊 on another line to bring it into the bar
- **Data written:** one recording per line and language (IndexedDB)

---

## 4. Official framework diagram (checklist B6)

`docs/framework-official.png` is the answer key the experts' drawings are compared with (checklist G4). It shows:
- **First run:** setup step 1 → step 2 → Parent Portal
- **Child side:** Home ⇄ Contents → 5 modules (19 topics + a Games card each) → topic pages or mini-games, and the "Learn together" gate
- **Parent side:** password → Parent Portal with Learning Report, Handbook, Topics, Voice, My photos, Feedback, Comfort and routine, Game learning profile, Game progress
- **Saved on this device:** what is stored, and that only feedback the parent sends leaves the device (from reading `app/api/feedback.js`; ⚠ not audited)
- **On every screen:** the global routes in section 2

For G3/G4, score each expert on these 9 parts: Setup · Home · Contents · 5 modules · topic pages · games · password gate · Parent Portal (+ its tiles) · global navigation.

---

## 5. Screenshot list

All 61 retaken on 8 Dec 2026 by `docs/capture_flows.js` (1366 × 768, English, boy, female voice, password 1234).

| Code | Screen |
|---|---|
| G-01 | Home with the sidebar and breadcrumb |
| T1-01 … T1-04, T1-02b | Setup flow, plus the password error |
| T2-01 … T2-11, T2-07a, T2-09b | Traffic light lesson + game, worked example, hint, reveal, idle hint |
| T3-01 … T3-06, T3-03b, T3-06b | Balloon Breath, mic on, mid-blow, full, Calm dialog |
| T4-01 … T4-05 | My Circles lesson and practice |
| T5-01 … T5-05, T5-03b | Stop! Hand Sign, camera fallback |
| T6-01 … T6-05 | Emotion Mirror |
| T7-01 … T7-07, T7-01b | Topic lock, wrong password |
| T8-01 … T8-05 | Learning Report (demo data), empty state, reset pop-up |
| T9-01 … T9-05 | Voice settings and Recording Mode |

---

## 6. Checked in the real app (8 Dec 2026, checklist B5)

`capture_flows.js` reaches every screen by tapping, the way a user would (sidebar, module cards, breadcrumb, Games card, buttons), so each route in the flows above works today.
- Setup is now 2 steps, and step 2 has a learning profile (Standard / Errorless Starter / Non-Reader / Quiet). The Learning Report now counts 18 topics (was 15); the module pages list 19.
- Lesson pages now hold about 4 cards each, so "Next" walks the cards before it turns the page.
- The game shows "Watch first" with the answer marked on the first play, then 5 rounds and "Well done!".
- In the Calm dialog the balloon is a choice ("Use my breath"); the dialog opens on the breathing circle.
- In the cloud test the microphone was a fake device; the balloon was filled by press-and-hold. ⚠ Real-mic blowing still needs a check on a real laptop/phone.
- ⚠ Possible UI issue for the expert review: with Recording Mode on, a lesson on a laptop shows a large empty white panel on the left of the card (T9-03 to T9-05).
