# She for ASD: Final Report (Week 12)

Draft, updated 18 December 2026. Editable copy: the Claude Doc "She for ASD: Final Report (Week 12)".

My Safety Island (SHE for ASD) is a calm, picture-led web app that teaches autistic children about body safety, feelings, growing up and boundaries, with a parent in control. This report covers the improved prototype, its task flows and interface design, and a moderated usability test with six autistic participants (16 December 2026). Text in **\[square brackets\]** is a placeholder for the team to fill in; the test results are still being scored.

## Cover details

| Item            | Detail                                                                   |
|-----------------|--------------------------------------------------------------------------|
| Course          | WIA2010 Human Computer Interaction                                       |
| Group           | O3G4                                                                     |
| Members         | \[NAME, MATRIC ID\] × \[n\]                                              |
| Lecturer        | \[NAME\]                                                                 |
| Submission      | \[DATE\], both .docx and .pdf                                            |
| Live prototype  | [my-safety-island.vercel.app](https://my-safety-island.vercel.app)       |
| Source code     | [github.com/Ystan35/she-for-asd](https://github.com/Ystan35/she-for-asd) |
| Evidence folder | Google Drive, "Anyone with the link: Viewer": \[ADD LINK\]               |

The report follows the six required sections of the Week 12 brief (I1 to I6). Section 3 describes the four tested child tasks, C1 to C4, and nine more designed tasks, T1 to T9. Section 6 reports the test of C1 to C4 with autistic participants; the same four appear in the slides.

## 1. System Concept (I1)

My Safety Island gives autistic learners short, predictable, picture-led lessons on body safety, with a parent or teacher deciding what the child sees. The concept came from three inputs: a survey and stakeholder interviews, an analysis of existing apps, and desk research on what autistic learners need.

### 1.1 Problem

Autistic children are more likely than their peers to experience unwanted touch, and many miss the social cues other children pick up about privacy, boundaries and consent. Most sexuality education is text-heavy and assumes typical social understanding. Most learning apps add timers, surprise sounds and speed rewards, which raise anxiety rather than learning.

### 1.2 Requirement gathering

| Source                   | What we did                                                             | Key findings                                                                                                                                       |
|--------------------------|-------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| Survey                   | \[ADD: who, how many respondents, when, channel\]                       | \[ADD: 3 to 4 findings with numbers\]                                                                                                              |
| Stakeholder interviews   | \[ADD: e.g. parents, special-education teacher, therapist; how many\]   | Parents and teachers lack calm, concrete material they can use at home \[CONFIRM against interview notes\]. \[ADD more\]                           |
| Existing-system analysis | \[ADD: 2 to 4 apps or resources compared\]                              | \[ADD: what they lack, e.g. text-heavy, no parent control, no read-aloud in Malay or Chinese\]                                                     |
| Desk research            | NCAEP evidence review and a game-fit review (docs/research in the repo) | Errorless learning with fading prompts, visual supports, predictable layout, no timers or surprise sounds, spaced practice at the child's own pace |

### 1.3 Vision, users and product

| Item           | Statement                                                                                                                                                 |
|----------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| Vision         | Teach autistic children about sexual education and body safety, and build the awareness they need to protect themselves.                                  |
| Primary user   | The autistic child or young person, who learns.                                                                                                           |
| Secondary user | The parent, guardian or teacher, who sets up the app, chooses topics and reads progress.                                                                  |
| Product        | A browser app that works offline after the first load, in English, Bahasa Melayu and Chinese. No account, no tracking; learning data stays on the device. |
| Business goals | 1 year: 4 cities in KL or Selangor, 500 users per city. 5 years: Malaysia, Singapore and Indonesia, 150,000 users.                                        |

### 1.4 What the app contains

| \#  | Module                                | Topics                                                                      |
|-----|---------------------------------------|-----------------------------------------------------------------------------|
| 1   | Public vs Private Body Parts          | Private body parts; public vs private places (Privacy House)                |
| 2   | OK vs Not OK to Touch                 | Types of touch; Touch Traffic Light; scenario practice; Stop! Hand Sign     |
| 3   | Recognising and Expressing Emotions   | Naming emotions; Emotion Mirror; coping; Calm Down Tools                    |
| 4   | Puberty Changes Awareness             | Common changes; hygiene and getting dressed privately; boy and girl changes |
| 5   | Relationships and Personal Boundaries | My Circles; boundary rules                                                  |

Around the lessons sit 22 tap-based mini-games with four levels each, a Calm button on every page, and a password-protected Parent Portal with topic controls, the Learning Report, voice recording, learner profiles, own photos, themes and backups.

## 2. Persona Creation (I2)

Four personas span ages 8 to 20 and different support needs, which is why every lesson pairs pictures with voice and an adult can control sensitive topics. They were built from the survey and stakeholder interviews in Section 1.2 \[ADD reference to the earlier assignment\].

| Persona                             | Quote                                                 | Goals                                                           | Needs and behaviours                                                                                | Design response in the app                                                                               |
|-------------------------------------|-------------------------------------------------------|-----------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|
| Aiman, 8, ASD                       | "I want to know what is safe and what is not."        | Body safety and private areas; saying no and getting help       | Simple visuals, repetition, routine. Undresses without regard to place. Tablet user, visual learner | Picture-first lessons (Module 1), the getting-dressed-privately game, errorless game start, fixed layout |
| Siti, 18, ASD                       | "I want to understand my body and make good choices." | Sexual health, consent, personal boundaries                     | Hugs and kisses people freely; prefers audio and interactive games                                  | Read-aloud on every line, scenario games, Modules 4 and 5                                                |
| Daniel, 20, high-functioning autism | "I want to be independent and protect myself."        | Consent, risky situations and strangers, speaking up            | Touches people; enters female washrooms; logical learner on app and web                             | Clear rules (Touch Traffic Light), Stop! Hand Sign practice, step-by-step feedback                       |
| Lina, 14, ASD                       | "I want to know how to say no."                       | Healthy relationships, avoiding harassment, control of her body | Lets others touch her private parts; trusts easily; mobile user who values privacy                  | My Circles boundary game, data kept on the device, phone layout                                          |

The parent, guardian or teacher is a secondary user in every scenario: they run setup (T1), lock topics (T7), read the Learning Report (T8) and record their own voice (T9). \[ADD a short parent persona if the earlier assignment had one.\]

\[ADD persona cards or images from the earlier assignment as figures.\]

## 3. Core Task Flows and Interface Design (I3)

Thirteen tasks are described, all new to users; none is "log in" or "open the app". Four of them, C1 to C4, are the child tasks tested with six autistic participants on 16 December 2026 (Section 6). The other nine, T1 to T9, cover the rest of the app: they were designed and checked by script, but not yet tested with users. Each is labelled by what drives it. Data-driven means stored data decides what the screen shows. Event-driven means the screen reacts to events as they happen (a tap, a timer, the microphone). Both means an event triggers the step and stored data decides or records the result.

### 3.1 User task list

The tested tasks come first. The designed tasks are split by who does them and numbered in the order the expert review uses: setup first, then the child tasks, then the parent tasks. C4 and T4 are the same task.

#### Tested child tasks (usability test, 16 December 2026)

| ID | Task | Type | Why this type | Why it is new to the user |
|----|------|------|---------------|---------------------------|
| C1 | Public or Private? Open My Body: Public and Private, go to Games, play "Public or Private Place?" and sort 4 place photos into Public or Private | Both | Taps give instant feedback; each answer is saved to the game's progress, and two misses bring up the right answer | Judging real places by privacy, with a worked example first |
| C2 | Body Change & What Helps: open Growing Up, go to Games, and in 3 rounds match each body change (for example pimples) to what helps (for example wash face gently) | Both | Taps are events; each match and the help level are saved, and misses go to the Learning Report | Matching a body change to a care action is a new way to play |
| C3 | Name the Feeling: open My Feelings, then Name the Feeling; learn what a happy face looks like, then tap every happy face in Emotion Face Match; the same for sad, angry and scared | Both | Taps and the speaker buttons are events; finishing the 8 pages marks the topic done in saved progress | Finding every face that shows a feeling, not just one right answer |
| C4 | My Circles (the same task as T4): learn the 5 circles in People and Boundaries, then put each person in the right circle, Level 1 of 3 | Both | Taps give instant feedback; answers are saved and the next level unlocks from stored progress | Sorting people into closeness circles is a new way to think about relationships |

#### Designed child tasks (not yet tested with users)

| ID  | Task                                                                                                                                                                                                                                               | Type         | Why this type                                                                                                                                                                                        | Why it is new to the user                                                                              |
|-----|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| T2  | Learn the Touch Traffic Light (Module 2), then play "Green, Yellow or Red?" and judge each touch scene                                                                                                                                             | Both         | Taps and hints are events; each answer is saved, help fades, misses go to the Learning Report                                                                                                        | A traffic-light rule for touch, and judging scenes rather than facts                                   |
| T3  | Open Calm Down Tools (Module 3, My Feelings), tap "Use my breath" to start Balloon Breath, then fill one balloon until the counter shows "Balloons: 1", by blowing into the microphone or, with no microphone, by pressing and holding the balloon | Event-driven | Only live events drive it: the microphone sound level (or the press-and-hold), plus a timer that paces "breathe in / blow". No setting or progress is read or saved, and the sound is never recorded | Learning apps rarely ask a child to calm down by blowing up an on-screen balloon with their own breath |
| T4  | Learn My Circles (Module 5), then put each person in the right circle, Level 1 of 3                                                                                                                                                                | Both         | Taps give instant feedback; answers are saved and the next level unlocks from stored progress                                                                                                        | Sorting people into closeness circles is a new way to think about relationships                        |
| T5  | Open Stop! Hand Sign (Module 2), tap Start camera, and hold up an open palm for one second in each of the 3 scenes until "You can say STOP!" appears. With no camera, show the sign and press "I showed STOP"                                      | Both         | The live camera (hand detection) or the button press moves the scene back; finishing marks the topic done in the Learning Report                                                                     | Practising a real body response (the STOP hand) rather than only choosing an answer on screen          |
| T6  | Open Emotion Mirror (Module 3), tap Start camera, pick a face (Happy, Sad, Angry or Scared) and copy it until the meter fills and the app praises you; repeat for all four                                                                         | Event-driven | The live camera reading of the child's face fills the meter; nothing is saved, and the photos are deleted on leaving the page                                                                        | Copying feeling faces in a camera mirror, with live feedback on how close the face is                  |

#### Designed parent tasks (not yet tested with users)

| ID  | Task                                                                                                                                                              | Type        | Why this type                                                                                 | Why it is new to the user                                        |
|-----|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------|-----------------------------------------------------------------------------------------------|------------------------------------------------------------------|
| T1  | Set up the app for the first time: role, parent password, child (Boy/Girl), reading voice, learning profile, and whether to hide the other gender's puberty topic | Data-driven | Answers are saved and decide which topics, voice and help level the child gets                | Few children's apps have a parent setup that changes the content |
| T7  | Set "Changes for Boys" to With parent in Topics, then hand over to the child: when the child opens it, type the password at the "Learn together" gate             | Both        | A stored topic setting changes what the child's tap does                                      | Per-topic locks with three states (Show / With parent / Hide)    |
| T8  | Open the Learning Report and find the topic and pictures that need more practice                                                                                  | Data-driven | The whole screen is built from saved progress                                                 | Parents rarely get a per-question report with pictures           |
| T9  | Turn on Recording Mode, record your own voice for one lesson line and play it back                                                                                | Both        | Record and Stop are microphone events; the recording is saved and replaces the computer voice | Replacing an app's voice with a familiar parent voice            |

T7 is the one shared task: the parent sets the lock, and the child's tap is what meets the gate. Experts play the child for T2 to T6 and the parent for T1 and T7 to T9.

### 3.2 Global navigation

These routes work from almost every screen, so each flow shows only its own extra entry points. The gentle hint is counted as navigation because it shows the user where to go next.

| Route                                  | What it does                                                                                    |
|----------------------------------------|-------------------------------------------------------------------------------------------------|
| Sidebar (laptop) or bottom bar (phone) | Home, Contents, Help, Parent Portal (password first)                                            |
| Breadcrumb (Home › Module › Topic)     | Jump back to Home or the module; the module crumb lists its topics                              |
| Back button and phone Back             | One step back; closes a pop-up first                                                            |
| Calm button                            | Opens "Take a break" (breathing circle or balloon) from any page, then returns to the same page |
| Gentle hint                            | After a quiet spell the next step is highlighted with "Tap here", pointing to where to go       |

### 3.3 Interface flows

Each flow diagram shows every screen in order, in-between states (feedback, errors, empty states), every route into a screen, and the action on each arrow. All routes were confirmed by an automated script that taps through the real app at 1366 × 768: T1 to T9 on 8 December 2026, and C1 to C3 on 19 December 2026.

| Task | Main path                                                                                                                                    | Key in-between states                                                                      | Data written or read                                           |
|------|----------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| C1   | Home → My Body topic card → Games → Public or Private Place? → Watch first → 4 places → Well done → Home | Worked example the first time; wrong once gives a hint; wrong twice shows the answer; idle hint | Each answer and the help level |
| C2   | Home → Growing Up topic card → Games → Body Change & What Helps → 3 rounds → Well done → Home | Example button; wrong once gives a hint; wrong twice shows the right answer with a tick | Each match; misses for the Learning Report |
| C3   | Home → My Feelings topic card → Name the Feeling → Happy page → Emotion Face Match (find all 5) → Next → Sad, Angry, Scared (8 pages) → Home | Wrong face: blue outline, "Try again!", then it un-picks itself; Show me, Listen and Steps buttons | Topic 3-1 marked done; answers counted for the Learning Report |
| C4   | Same as T4 (Figure 8), started from the People and Boundaries topic card on Home | As T4 | As T4 |
| T1   | Who is setting up? → password, child, voice, profile → Parent Portal → Start learning → Home                                                 | Passwords do not match; child or voice not picked                                          | Role, password, gender, voice, profile, hide setting, language |
| T2   | Contents → Module 2 → Traffic Light pages 1 to 6 → Games → Green, Yellow or Red? → 5 rounds → Well done                                      | Watch first example; wrong once gives a hint; wrong twice shows the answer; idle hint      | Each answer, misses, clean rounds                              |
| T3   | Module 3 → Calm Down Tools → Use my breath → Start microphone → blow about 4 s → Balloons: 1                                                 | Mic blocked falls back to press-and-hold; Calm button on any page is a second way in       | Nothing saved; "Your sound is never recorded"                  |
| T4   | Module 5 → Kinds of People I Know → circles 1 to 5 → Practice → Level 1 complete                                                             | Try again with the circle's rule; wrong twice outlines the right circle                    | Each answer; level unlock                                      |
| T5   | Module 2 → Stop! Hand Sign → Start camera → open palm 1 s → scene steps back, "Say: Stop, I don't like that!" → 3 scenes → You can say STOP! | Camera not ready or blocked: show the sign and press "I showed STOP"                       | Topic 2-5 marked done for the Learning Report; no frames saved |
| T6   | Module 3 → Emotion Mirror → Start camera → pick Happy, Sad, Angry or Scared → copy until the meter fills → praise → all four → My faces      | "Move your face into the box"; hint per face; camera not ready: copy the face with the app | Nothing saved; photos deleted on leaving                       |
| T7   | Parent: Portal → Topics → With parent. Child: Module 4 → Changes for Boys → Learn together → password → lesson                               | Wrong password; Cancel returns to Module 4; Hide removes the topic                         | Topic state read each time Module 4 opens                      |
| T8   | Portal → Learning Report → needs more practice, often-wrong pictures → per-topic progress                                                    | Empty state "nothing flagged yet"; reset confirmation                                      | Everything on the page                                         |
| T9   | Portal → Voice → Recording Mode → any lesson → Record → Stop → Listen → Finish                                                               | Microphone blocked message; Re-take or Delete                                              | One recording per line and language                            |

Figures 1 to 14 (end of this section) show the legend, the flows for the tested tasks C1 to C3 (Figures 2 to 4; C4 is the T4 flow, Figure 8), the nine flows for T1 to T9 and the official framework diagram. Each flow reads top to bottom, one screen per row, with the action on the arrow between rows; the two longest flows (T2 and T7) are split into two parts. The framework diagram is the answer key for the experts' drawings in the expert review (6.10).

![Legend: routes that work from almost every screen](flow-legend.png)

*Figure 1. Legend for the flow diagrams and the global routes.*

![C1 flow](flow-C1.png)

*Figure 2. C1: Public or Private Place? game (child, tested on 16 December 2026).*

![C2 flow](flow-C2.png)

*Figure 3. C2: Body Change & What Helps game (child, tested).*

![C3 flow](flow-C3.png)

*Figure 4. C3: Name the Feeling, learn a face and find every face that shows it (child, tested).*

![T1 flow](flow-T1.png)

*Figure 5. T1: first-run setup (parent).*

![T2 flow, part 1: lesson](flow-T2-part1.png)

![T2 flow, part 2: game](flow-T2-part2.png)

*Figure 6. T2: Traffic Light lesson (part 1) and "Green, Yellow or Red?" game (part 2) (child).*

![T3 flow](flow-T3.png)

*Figure 7. T3: calm down with Balloon Breath (child).*

![T4 flow](flow-T4.png)

*Figure 8. T4: My Circles lesson and practice (child); also task C4 in the usability test.*

![T5 flow](flow-T5.png)

*Figure 9. T5: show the Stop! hand sign to the camera (child). The camera picture is Chrome's test camera; the hand detection was simulated for the screenshots.*

![T6 flow](flow-T6.png)

*Figure 10. T6: copy a feeling face in Emotion Mirror (child). The camera picture is Chrome's test camera; the face detection was simulated for the screenshots.*

![T7 flow, part 1: parent](flow-T7-part1.png)

![T7 flow, part 2: child](flow-T7-part2.png)

*Figure 11. T7: lock a topic "With parent" (part 1, parent) and meet the password gate (part 2, child).*

![T8 flow](flow-T8.png)

*Figure 12. T8: find the topic that needs practice in the Learning Report (parent).*

![T9 flow](flow-T9.png)

*Figure 13. T9: record your own voice for a lesson line (parent).*

![Official system framework](framework-official.png)

*Figure 14. Official system framework, the answer key for the experts' drawings.*

## 4. Interactivity and Functionality (I4)

The child drives every step: nothing advances on its own, every tap gets instant visual and spoken feedback, and stored settings quietly shape what each tap does. The app is a static web app with no account; progress, settings, recordings and photos stay in the browser, and it works offline after the first load.

### 4.1 Event-driven behaviour

- Every tap gives instant visual and spoken feedback. A wrong answer shows a calm "Try again" banner, never a failure screen.

- Gentle hint: after 45 seconds of no input (adjustable by the parent) the screen softens and the next step is highlighted with "Tap here".

- "Show me" demo: after 12 seconds of hesitation in a game, the app demonstrates the move.

- Balloon Breath reads the live microphone level, with press-and-hold as a fallback; a timer paces "breathe in / blow".

- Stop! Hand Sign and Emotion Mirror use the camera, with hand and face detection processed on the device.

- Tap safety options: ignore double taps, confirm before answering, or hold to select.

- Password fields have an eye button to show or hide the password, and a hint label that floats up out of the way while the parent types.

### 4.2 Data-driven behaviour

- Setup answers (child's gender, voice, learning profile, hidden topics) decide what the child sees from the first screen.

- Topic settings (Show / With parent / Hide) are read every time a module opens.

- A game level rises only after repeated independent success; prompts fade from full highlight to none.

- The Learning Report is built from saved progress: time, active days, topics done, quiz accuracy and the most-missed pictures.

- Parent voice recordings (stored in IndexedDB) replace the computer voice line by line.

- Parents can swap everyday scene pictures for photos of the child's own places; body and unsafe-touch pictures stay locked.

### 4.3 Feedback and error handling

| Situation                    | System response                                          |
|------------------------------|----------------------------------------------------------|
| Wrong answer once            | Hint, then try again                                     |
| Wrong answer twice           | The right answer is shown and explained                  |
| Wrong parent password        | Inline error; after 5 wrong tries, a 30-second wait      |
| Microphone or camera blocked | Plain explanation, and a fallback such as press-and-hold |
| No progress yet              | Empty-state message in the Learning Report               |
| Reset progress               | "Are you sure?" confirmation                             |
| Invalid backup file          | Error message; nothing is overwritten                    |

### 4.4 Main functions

| For the child                                                                            | For the parent, guardian or teacher                                                           |
|------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------|
| 5 modules of short, picture-led lessons with read-aloud                                  | Guided two-step setup with learning profiles (Standard, Errorless Starter, Non-Reader, Quiet) |
| 22 mini-games from five templates (Sort, Pick, Order, Match, Meter), four levels each    | Topic control: Show / With parent / Hide                                                      |
| Calm button with breathing circle and Balloon Breath                                     | Learning Report with most-missed pictures; print or CSV                                       |
| Camera practice: Stop! Hand Sign, Emotion Mirror                                         | Own voice (Recording Mode) and own photos                                                     |
| Getting Dressed Privately game with one consistent cartoon child (boy and girl versions) | Comfort settings, Focus Mode, colour theme, backup and restore, feedback to the team          |

## 5. UI/UX Consistency and Usability Design (I5)

The interface is built to be predictable: the same controls sit in the same places on every page, one idea appears per screen, and colour always means the same thing. Four iterations so far have each been driven by a review of the running prototype.

### 5.1 Design principles applied

| Principle             | How it is applied                                                                                                              |
|-----------------------|--------------------------------------------------------------------------------------------------------------------------------|
| Predictability        | Back, language, Calm and the navigation bar stay in the same place on every page. Pages advance only when the child taps.      |
| One idea per screen   | Short lines, one picture, one main button. Focus Mode shows one card at a time.                                                |
| Colour meaning        | One cool-blue theme from shared CSS variables, Warm optional. Warm colour is used only for hints, so warm always means help.   |
| Consistent characters | One flat cartoon child, drawn from a character reference sheet, appears in every step of a scene game (boy and girl versions). |
| Accessibility         | WCAG AA contrast, 44 px minimum touch targets, screen-reader labels, dialogs that hold focus, follows reduced-motion.          |
| Multimodal            | Every line can be read aloud in three languages; parents can record their own voice.                                           |
| Sensory comfort       | Calm button everywhere, no flashing, no timers or scores, Quiet preset, slower default timings.                                |
| Privacy               | No account, no tracking; camera and microphone are processed on the device and switched off when the activity ends.            |
| Responsive            | Checked at 375 px (phone), 820 px (tablet) and 1366 px (laptop).                                                               |

### 5.2 Prototype iterations

| Iteration | Date                 | Focus                                                                                                                                              |
|-----------|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| 1         | 18 Nov 2026          | Navigation structure and sitemap (Navigation Design Report)                                                                                        |
| 2         | 27 Nov 2026          | Design critique of the running app at laptop and phone sizes: 9 usability and 4 consistency findings                                               |
| 3         | 28 Nov to 7 Dec 2026 | Critique fixes, game scaffolding, guided setup, Focus Mode, cool/warm theme, Stop! Hand Sign, Emotion Mirror, Balloon Breath                       |
| 4         | 7 to 8 Dec 2026      | Cartoon art for the dressing game, password eye toggle and floating hint, code-review fixes (contrast, dialog focus, password wait, offline cache) |
| 5         | \[DATE\]             | Fixes from the usability test in Section 6 (action plan, 6.9) \[FILL IN\]                                                                                          |

### 5.3 Recent usability improvements

- **Getting Dressed Privately:** the scene pictures used several different-looking children. They were redrawn so one cartoon child, from a character reference sheet, appears in every step, with a girl version for the bedroom and bathroom scenes. A child who relies on visual sameness no longer has to work out whether it is the same person.

- **Password fields:** every password input now has an eye button to check what was typed, and the hint label floats to the upper left while typing instead of disappearing, so the parent keeps the instruction in view.

- **Known open issue:** with Recording Mode on, a lesson on a laptop shows a large empty panel to the left of the cards.

\[ADD 3 to 4 before/after screenshot pairs, e.g. dressing game, password field, lesson pop-up, phone game layout.\]

## 6. Usability Testing with Autistic Participants (I6)

**Status:** the test ran on 16 December 2026 with six participants. Their facilitator sheets and SUS forms are being scored, so the result rows in 6.6 to 6.9 are still placeholders. Fill them in before submitting.

### 6.1 Method and justification

We ran a **moderated, face-to-face** usability test at Pondoku with six autistic participants, about 15 minutes each, on a laptop and a tablet. A facilitator sat beside each participant, gave one task at a time and recorded hints, time and wrong taps. No session was remote: the course allows remote testing only for the O3G3 group.

- **Why the target users themselves:** the app is built for autistic learners, so the clearest test of whether they can find and finish an activity is to watch them try. Reviewers can judge layout, but not whether a picture card or a spoken prompt is enough for an autistic learner.

- **Why visual supports in the session:** each task was given as a picture card, and a "My jobs today" visual schedule showed the whole session up front. Visual supports and visual schedules are evidence-based practices for autistic learners (Steinbrenner et al., 2020; Knight, Sartini and Spriggs, 2015), and W3C (2021) recommends adapting test materials for people with cognitive disabilities.

- **Why a child-worded SUS:** the standard SUS statements are long and abstract. We reworded each item into short, literal sentences, kept Brooke's (1996) order and positive/negative pattern, and let participants answer by pointing at one of five faces.

- **Ethics and consent:** consent for taking part and for recording was asked separately. For minors, both the guardian and the participant were asked. Anyone could pause or stop at any time, and the facilitator stopped a task straight away if a participant became upset.

- **Limitation, sample size:** six participants is well below the 20 the course recommends for SUS. Access to autistic participants was limited to one centre and one morning. The SUS mean is therefore a rough indicator only, and the task observations carry more weight than the score.

### 6.2 Procedure

Team roles: one coordinator checked consent, two facilitators gave the tasks and prompts, and two observers logged time, wrong taps and help given. The app was open at my-safety-island.vercel.app and had been set up beforehand in a language and reading voice the participant knows, with sound at medium volume. First-run setup was therefore not part of the test, and every task started on the Home screen.

| Time | Length  | What happens                                                    |
|------|---------|-----------------------------------------------------------------|
| 0:00 | 1 min   | Hello. Show the "My jobs today" page and point to each picture  |
| 0:01 | 3 min   | C1 Public or Private?                                           |
| 0:04 | 3 min   | C2 Body Change & What Helps                                     |
| 0:07 | 2–5 min | C3 Name the Feeling (changed on the day, see 6.3)               |
| 0:09 | 5 min   | C4 My Circles                                                   |
| 0:14 | 1 min   | All done: praise, tick the last job, then the child SUS         |

For each task the facilitator read the task line, pointed at the first picture on the card, then stayed quiet and did not touch the screen. If a participant was stuck for about 30 seconds, the facilitator gave one hint by pointing at the step picture, and the hint was counted. A visible timer let participants see how long was left. Screen recordings captured every session, and phone videos captured participants' reactions where consent allowed it.

### 6.3 Test tasks

Four tasks were tested. All are new to the participants, none of whom had used the app before, and none is a routine action such as logging in. Each task starts and ends on the Home screen.

| \#  | Task (what the facilitator says) | Target time | Type | Why this type |
|-----|----------------------------------|-------------|------|---------------|
| C1  | **Public or Private?** "Watch the example. Then tell me if each place is public or private. When you finish, tap Home." | 3 min | Both | Taps are events; each answer is saved to the game's progress, and two wrong answers bring up the right one |
| C2  | **Body Change & What Helps** "Watch the example. Then match each body change to what helps. When you finish, tap Home." | 3 min | Both | Taps are events; the matches and the help level are saved |
| C3  | **Name the Feeling** "Open My Feelings, then Name the Feeling. Learn each feeling face, then find all the faces that show it. When you finish, tap Home." | Not fixed (2–5 min) | Both | Taps and speaker buttons are events; finishing marks the topic done in saved progress |
| C4  | **My Circles** "Learn My Circles. Then put each person in the right circle. When you finish, tap Home." | 5 min | Both | Tap-to-place is an event with instant feedback; the level reached is saved and shown in the Learning Report |

**Change on the day:** C3 was planned as *Take a Break*: find the Calm button on a lesson page and breathe with the circle. On the day, participants went straight into the games instead of looking for the Calm button, so the team ran C3 as Name the Feeling (the lesson and the Emotion Face Match game). The Calm button was therefore not tested, and it is listed in Section 7 for the next round.

Section 3.1 lists the four tested tasks and Section 3.3 shows their flows, with every route in and in-between state: Figures 2 to 4 for C1 to C3, and Figure 8 for C4, which is task T4. All four also use the global routes in Section 3.2.

### 6.4 Metrics

| Metric | Definition |
|--------|------------|
| Result | **PASS:** finishes and taps Home without help, within the time. **PARTIAL:** finishes, but needed 1 hint, a reminder to tap Home, or went over the time by less than double. **FAIL:** 2 or more hints, the facilitator tapped the screen, not done at double the time, gave up or got upset and was stopped, or lost on a wrong screen and could not get back |
| Time on task | Seconds from the end of the task instruction to tapping Home, read from the screen recording |
| Wrong taps | Taps off the expected route, from the screen recording |
| Hints | Number of hints given by the facilitator |
| Path taken | The route the participant actually used, compared with the route in 6.3 and Section 3.2 |
| Reactions | Facial expressions and comments from the phone video, with timestamps |
| SUS | Odd items: answer − 1. Even items: 5 − answer. Sum × 2.5 gives 0 to 100. The benchmark is 68 (Sauro, 2011). Bangor, Kortum and Miller (2009) rate about 71 as "good" and 85 or more as "excellent" |

### 6.5 Participants

| ID  | Age         | App language | Device      | Session start | Screen recording | Phone video |
|-----|-------------|--------------|-------------|---------------|------------------|-------------|
| A   | \[FILL IN\] | Malay        | \[FILL IN\] | 10:19         | S1, 24 min       | P1–P4       |
| B   | \[FILL IN\] | English      | \[FILL IN\] | 10:45         | S2, 10 min       | P5–P6       |
| C   | \[FILL IN\] | English      | \[FILL IN\] | 10:55         | S3, 6 min        | P7          |
| D   | \[FILL IN\] | Malay        | \[FILL IN\] | 11:01         | S4, 10 min       | P8–P9       |
| E   | \[FILL IN\] | Malay        | \[FILL IN\] | 11:11         | S5, 11 min       | P10         |
| F   | \[FILL IN\] | Malay        | \[FILL IN\] | 11:22         | S6, 11 min       | P11         |

Participants are identified by letter only. No names appear in this report.

### 6.6 Results: task performance

| Task | PASS / PARTIAL / FAIL (n of 6) | Mean time (s) | Mean wrong taps | Total hints | Main problem seen |
|------|--------------------------------|---------------|-----------------|-------------|-------------------|
| C1 Public or Private? | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] |
| C2 Body Change & What Helps | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] |
| C3 Name the Feeling | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] |
| C4 My Circles | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] |

Overall pass rate: \[FILL IN\]%. Slowest task: \[FILL IN\]. Most wrong taps: \[FILL IN\]. \[ADD a chart of time on task per task.\]

### 6.7 Results: SUS

| Participant | Item answers 1–10 | SUS (0–100) |
|-------------|-------------------|-------------|
| A           | \[FILL IN\]       | \[FILL IN\] |
| B           | \[FILL IN\]       | \[FILL IN\] |
| C           | \[FILL IN\]       | \[FILL IN\] |
| D           | \[FILL IN\]       | \[FILL IN\] |
| E           | \[FILL IN\]       | \[FILL IN\] |
| F           | \[FILL IN\]       | \[FILL IN\] |

Mean \[FILL IN\], lowest \[FILL IN\], highest \[FILL IN\], against the benchmark of 68. \[ADD a bar chart of the six scores with a line at 68.\] With six participants and child-worded items, read the mean as a rough guide only.

### 6.8 Results: recorded behaviour

One row per notable moment, with the video and timestamp so it can be checked against the recording.

| Participant | Task | Video and timestamp | What happened (path, wrong tap, reaction or comment) | Usability issue it shows |
|-------------|------|---------------------|-------------------------------------------------------|--------------------------|
| \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] | \[FILL IN\] |

### 6.9 Analysis and action plan

\[FILL IN after scoring: for each issue seen in more than one participant, the cause, which persona it affects most, the change, and how it will be checked.\]

| \#  | Issue       | Seen in (n of 6) | Recommended change | Effort      | Iteration   |
|-----|-------------|------------------|--------------------|-------------|-------------|
| 1   | \[FILL IN\] | \[FILL IN\]      | \[FILL IN\]        | \[FILL IN\] | \[FILL IN\] |

Evidence is in the Drive folder, shared as "Anyone with the link: Viewer": \[ADD LINK\]. It has one folder per participant (A to F), each holding the screen recording, the phone videos, the facilitator sheet and the SUS form. The blank task sheet, child SUS form and method infographic are also in the repository under `docs/week12/usability-test/`.

### 6.10 Expert review (in progress)

An expert review with HCI, UX and development experts is still running alongside this test. It combines a timed walkthrough with think-aloud, heuristic evaluation against Nielsen's 10 heuristics (severity 0 to 4), a framework drawing and the standard SUS (Nielsen, 1994; Wharton et al., 1994). Its findings will be added here and merged into the action plan in 6.9. No expert results are reported yet.

## 7. Conclusion and Future Work

My Safety Island has gone through four design iterations, each driven by a review of the running prototype. The design critique led to fixes for every critical issue and a single, predictable visual system, and the latest iteration made characters and password fields consistent across the app. In the usability test in Section 6, six autistic participants worked through four tasks with picture cards. \[FILL IN: one sentence on the main result: pass rate, SUS mean against 68, and the top issue.\]

- Apply the high-priority fixes from 6.9 and re-test the affected tasks with the same participants where possible.

- Test the Calm button (the planned Take a Break task), which was replaced on the day and has not been tested with users.

- Test with more participants, ideally 20 or more, across more than one centre, so the SUS score can be compared with the benchmark with more confidence.

- Finish the expert review (6.10) and merge its issues into the action plan.

- Test on more real phones and tablets, including real-microphone Balloon Breath and the camera activities.

- Add the missing Malay and Chinese voices.

## References

- Bangor, A., Kortum, P., & Miller, J. (2009). Determining what individual SUS scores mean: Adding an adjective rating scale. *Journal of Usability Studies, 4*(3), 114–123.

- Brooke, J. (1996). SUS: A "quick and dirty" usability scale. In P. W. Jordan et al. (Eds.), *Usability Evaluation in Industry* (pp. 189–194). Taylor & Francis.

- Knight, V., Sartini, E., & Spriggs, A. D. (2015). Evaluating visual activity schedules as evidence-based practice for individuals with autism spectrum disorders. *Journal of Autism and Developmental Disorders, 45*(1), 157–178.

- Nielsen, J. (1994). Heuristic evaluation. In J. Nielsen & R. L. Mack (Eds.), *Usability Inspection Methods*. John Wiley & Sons.

- Nielsen, J., & Landauer, T. K. (1993). A mathematical model of the finding of usability problems. *Proceedings of INTERCHI '93*, 206–213.

- Sauro, J. (2011). *A practical guide to the System Usability Scale: Background, benchmarks & best practices*. Measuring Usability LLC.

- Steinbrenner, J. R., et al. (2020). *Evidence-based practices for children, youth, and young adults with autism*. FPG Child Development Institute, UNC (NCAEP).

- W3C (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*.

- W3C (2021). *Making Content Usable for People with Cognitive and Learning Disabilities*. W3C Working Group Note.

- Wharton, C., Rieman, J., Lewis, C., & Polson, P. (1994). The cognitive walkthrough method: A practitioner's guide. In *Usability Inspection Methods*. John Wiley & Sons.

## Appendices

**Appendix A, Consent.** Consent to take part and consent to be recorded are asked separately; for minors, from both the guardian and the participant. Recordings are for the group and lecturer only. Anyone can pause or stop at any time. Recordings are deleted after the course.

**Appendix B, Facilitator task sheet.** The session plan, setup checklist, the wording, route and hint rule for each task, the PASS / PARTIAL / FAIL rules, a record box per task (result, hints, time, wrong taps, tapped Home), and the participants' picture cards. File: `docs/week12/usability-test/2026-12-16-facilitator-task-list.pdf`.

**Appendix C, Method infographic.** Session steps, team roles and what was tracked. File: `docs/week12/usability-test/2026-12-16-testing-plan-infographic.webp`. \[ADD the corrected infographic as a figure: 6 participants, tasks C1 to C4.\]

**Appendix D, Child SUS questionnaire.** Read aloud; the participant points to one of five faces: 1 No way, 2 No, 3 Not sure, 4 Yes, 5 Yes, a lot. File: `docs/week12/usability-test/2026-12-16-child-sus-form.pdf`.

1.  I want to use this app again.

2.  This app was confusing.

3.  This app was easy to use.

4.  I needed someone to help me use this app.

5.  All the parts of this app fit together.

6.  Some parts of this app felt mixed up.

7.  Other kids could learn this app fast.

8.  This app was hard work to use.

9.  I knew what to do in this app.

10. I had to learn a lot before I could start.

**Appendix E, Expert review materials (in progress).** Heuristic sheet (Nielsen's 10 heuristics plus ASD checks, severity 0 to 4), the standard SUS, and these interview questions:

1.  What was the biggest problem you met, and where?

2.  How suitable is the app for an autistic child like Aiman or Lina? What would worry you?

3.  Was there any moment you did not know where you were or how to go back?

4.  What should we keep exactly as it is?

5.  If you could change one thing before release, what would it be?

**Appendix F, Raw data.** One folder per participant (A to F) in the Drive folder \[ADD LINK\]: the screen recording, the phone videos, the filled-in facilitator sheet and the SUS form.
