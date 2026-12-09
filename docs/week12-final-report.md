# She for ASD: Final Report (Week 12)

Draft, 9 December 2026. Editable copy: the Claude Doc "She for ASD: Final Report (Week 12)".

My Safety Island (SHE for ASD) is a calm, picture-led web app that teaches autistic children about body safety, feelings, growing up and boundaries, with a parent in control. This report covers the improved prototype, its task flows and interface design, and the expert usability evaluation. Text in **\[square brackets\]** is a placeholder for the team to fill in; no evaluation results have been collected yet.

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

The report follows the six required sections of the Week 12 brief (I1 to I6). The same nine tasks, T1 to T9, appear in the slides, the flow diagrams, the expert script and this report.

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

Nine tasks were chosen that are new to users; none is "log in" or "open the app". Each is labelled by what drives it. Data-driven means stored data decides what the screen shows. Event-driven means the screen reacts to events as they happen (a tap, a timer, the microphone). Both means an event triggers the step and stored data decides or records the result.

### 3.1 User task list

The list is split by who does the task, and numbered in the order the experts do them: setup first, then the child tasks, then the parent tasks.

#### Child tasks

| ID  | Task                                                                                                                                                                                                                                               | Type         | Why this type                                                                                                                                                                                        | Why it is new to the user                                                                              |
|-----|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| T2  | Learn the Touch Traffic Light (Module 2), then play "Green, Yellow or Red?" and judge each touch scene                                                                                                                                             | Both         | Taps and hints are events; each answer is saved, help fades, misses go to the Learning Report                                                                                                        | A traffic-light rule for touch, and judging scenes rather than facts                                   |
| T3  | Open Calm Down Tools (Module 3, My Feelings), tap "Use my breath" to start Balloon Breath, then fill one balloon until the counter shows "Balloons: 1", by blowing into the microphone or, with no microphone, by pressing and holding the balloon | Event-driven | Only live events drive it: the microphone sound level (or the press-and-hold), plus a timer that paces "breathe in / blow". No setting or progress is read or saved, and the sound is never recorded | Learning apps rarely ask a child to calm down by blowing up an on-screen balloon with their own breath |
| T4  | Learn My Circles (Module 5), then put each person in the right circle, Level 1 of 3                                                                                                                                                                | Both         | Taps give instant feedback; answers are saved and the next level unlocks from stored progress                                                                                                        | Sorting people into closeness circles is a new way to think about relationships                        |
| T5  | Open Stop! Hand Sign (Module 2), tap Start camera, and hold up an open palm for one second in each of the 3 scenes until "You can say STOP!" appears. With no camera, show the sign and press "I showed STOP"                                      | Both         | The live camera (hand detection) or the button press moves the scene back; finishing marks the topic done in the Learning Report                                                                     | Practising a real body response (the STOP hand) rather than only choosing an answer on screen          |
| T6  | Open Emotion Mirror (Module 3), tap Start camera, pick a face (Happy, Sad, Angry or Scared) and copy it until the meter fills and the app praises you; repeat for all four                                                                         | Event-driven | The live camera reading of the child's face fills the meter; nothing is saved, and the photos are deleted on leaving the page                                                                        | Copying feeling faces in a camera mirror, with live feedback on how close the face is                  |

#### Parent tasks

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

Each flow diagram shows every screen in order, in-between states (feedback, errors, empty states), every route into a screen, and the action on each arrow. All routes were confirmed on 8 December 2026 by an automated script that taps through the real app at 1366 × 768.

| Task | Main path                                                                                                                                    | Key in-between states                                                                      | Data written or read                                           |
|------|----------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| T1   | Who is setting up? → password, child, voice, profile → Parent Portal → Start learning → Home                                                 | Passwords do not match; child or voice not picked                                          | Role, password, gender, voice, profile, hide setting, language |
| T2   | Contents → Module 2 → Traffic Light pages 1 to 6 → Games → Green, Yellow or Red? → 5 rounds → Well done                                      | Watch first example; wrong once gives a hint; wrong twice shows the answer; idle hint      | Each answer, misses, clean rounds                              |
| T3   | Module 3 → Calm Down Tools → Use my breath → Start microphone → blow about 4 s → Balloons: 1                                                 | Mic blocked falls back to press-and-hold; Calm button on any page is a second way in       | Nothing saved; "Your sound is never recorded"                  |
| T4   | Module 5 → Kinds of People I Know → circles 1 to 5 → Practice → Level 1 complete                                                             | Try again with the circle's rule; wrong twice outlines the right circle                    | Each answer; level unlock                                      |
| T5   | Module 2 → Stop! Hand Sign → Start camera → open palm 1 s → scene steps back, "Say: Stop, I don't like that!" → 3 scenes → You can say STOP! | Camera not ready or blocked: show the sign and press "I showed STOP"                       | Topic 2-5 marked done for the Learning Report; no frames saved |
| T6   | Module 3 → Emotion Mirror → Start camera → pick Happy, Sad, Angry or Scared → copy until the meter fills → praise → all four → My faces      | "Move your face into the box"; hint per face; camera not ready: copy the face with the app | Nothing saved; photos deleted on leaving                       |
| T7   | Parent: Portal → Topics → With parent. Child: Module 4 → Changes for Boys → Learn together → password → lesson                               | Wrong password; Cancel returns to Module 4; Hide removes the topic                         | Topic state read each time Module 4 opens                      |
| T8   | Portal → Learning Report → needs more practice, often-wrong pictures → per-topic progress                                                    | Empty state "nothing flagged yet"; reset confirmation                                      | Everything on the page                                         |
| T9   | Portal → Voice → Recording Mode → any lesson → Record → Stop → Listen → Finish                                                               | Microphone blocked message; Re-take or Delete                                              | One recording per line and language                            |

Figures 1 to 11 (end of this section) show the legend, the nine flow diagrams and the official framework diagram. Each flow reads top to bottom, one screen per row, with the action on the arrow between rows; the two longest flows (T2 and T7) are split into two parts. The framework diagram is the answer key for the experts' drawings in Section 6.

![Legend: routes that work from almost every screen](flow-legend.png)

*Figure 1. Legend for the flow diagrams and the global routes.*

![T1 flow](flow-T1.png)

*Figure 2. T1: first-run setup (parent).*

![T2 flow, part 1: lesson](flow-T2-part1.png)

![T2 flow, part 2: game](flow-T2-part2.png)

*Figure 3. T2: Traffic Light lesson (part 1) and "Green, Yellow or Red?" game (part 2) (child).*

![T3 flow](flow-T3.png)

*Figure 4. T3: calm down with Balloon Breath (child).*

![T4 flow](flow-T4.png)

*Figure 5. T4: My Circles lesson and practice (child).*

![T5 flow](flow-T5.png)

*Figure 6. T5: show the Stop! hand sign to the camera (child). The camera picture is Chrome's test camera; the hand detection was simulated for the screenshots.*

![T6 flow](flow-T6.png)

*Figure 7. T6: copy a feeling face in Emotion Mirror (child). The camera picture is Chrome's test camera; the face detection was simulated for the screenshots.*

![T7 flow, part 1: parent](flow-T7-part1.png)

![T7 flow, part 2: child](flow-T7-part2.png)

*Figure 8. T7: lock a topic "With parent" (part 1, parent) and meet the password gate (part 2, child).*

![T8 flow](flow-T8.png)

*Figure 9. T8: find the topic that needs practice in the Learning Report (parent).*

![T9 flow](flow-T9.png)

*Figure 10. T9: record your own voice for a lesson line (parent).*

![Official system framework](framework-official.png)

*Figure 11. Official system framework, the answer key for the experts' drawings.*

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
| 5         | \[DATE\]             | Fixes from the expert evaluation in Section 6 \[FILL IN\]                                                                                          |

### 5.3 Recent usability improvements

- **Getting Dressed Privately:** the scene pictures used several different-looking children. They were redrawn so one cartoon child, from a character reference sheet, appears in every step, with a girl version for the bedroom and bathroom scenes. A child who relies on visual sameness no longer has to work out whether it is the same person.

- **Password fields:** every password input now has an eye button to check what was typed, and the hint label floats to the upper left while typing instead of disappearing, so the parent keeps the instruction in view.

- **Known open issue for the expert review:** with Recording Mode on, a lesson on a laptop shows a large empty panel to the left of the cards.

\[ADD 3 to 4 before/after screenshot pairs, e.g. dressing game, password field, lesson pop-up, phone game layout.\]

## 6. Usability Evaluation: Expert Review (I6)

**Status: not yet run.** The method below is planned; every result in 6.5 to 6.10 is a placeholder to be filled from the sessions. Do not submit with placeholder rows.

### 6.1 Method and justification

We use a moderated, in-person expert evaluation in place of end-user testing. It combines a cognitive walkthrough of tasks T1 to T9 with think-aloud, heuristic evaluation against Nielsen's 10 heuristics (severity 0 to 4), a framework drawing, the System Usability Scale (SUS) and a short interview.

- **Ethics and safety:** the content covers private body parts and unsafe touch. Testing it with autistic minors needs ethics approval, guardian consent and trained support we do not have this semester. Experts can judge content and flow without exposing children to it.

- **Sample size:** five evaluators find most usability problems (Nielsen and Landauer, 1993). We are recruiting 8 to 10 so that at least 5 complete.

- **Coverage:** timed tasks give completion, time and errors; heuristics catch problems users may not voice; SUS gives a comparable score; the framework drawing shows whether our structure matches the expert's mental model.

- **Target-user fit:** experts review against the personas in Section 2 and ASD criteria: predictable layout, low sensory load, literal language, errorless prompts, a calm way out on every screen.

- **Limitation:** experts are not autistic children. Results show interface problems, not learning outcomes, and expert SUS scores are not end-user scores.

\[CONFIRM with the lecturer: number of experts, whether SUS is required, whether remote sessions are allowed.\]

### 6.2 Procedure

1.  Recruit 8 to 10 experts: HCI/UX lecturers, software developers, UX designers, ideally one special-education or ASD practitioner.

2.  Send a one-page system brief and the personas before the session.

3.  Consent (including recording and permission to name them) and expert profile form.

4.  Walk through T1 to T9 on the same laptop (1366 × 768) with a working webcam and microphone, timed, thinking aloud, with screen and face recorded.

5.  Heuristic sheet: issues against the 10 heuristics plus ASD checks, severity 0 to 4.

6.  Framework drawing on blank A4: "Draw how you think this system is structured: main modules, screens, and how users move between them."

7.  SUS questionnaire (10 items).

8.  Five-question interview.

9.  Merge, analyse and prioritise issues; plan the next iteration.

#### Task time budget (15 minutes in total)

The nine tasks are timed to fit about 15 minutes of walkthrough per expert. Targets are first estimates for the pilot to confirm; a task that runs past 1.5 times its target is stopped and counted as not completed.

| Task                                                               | Role played    | Target time                            |
|--------------------------------------------------------------------|----------------|----------------------------------------|
| T1 First-run setup                                                 | Parent         | 2:00                                   |
| T2 Traffic Light lesson and game (skim the 6 pages, play 5 rounds) | Child          | 2:30                                   |
| T3 Balloon Breath, one balloon                                     | Child          | 1:00                                   |
| T4 My Circles, Level 1                                             | Child          | 1:30                                   |
| T5 Stop! Hand Sign, 3 scenes                                       | Child          | 1:30                                   |
| T6 Emotion Mirror, all four faces                                  | Child          | 2:00                                   |
| T7 Lock a topic and meet the gate                                  | Parent + Child | 1:30                                   |
| T8 Find the weak topic in the Learning Report                      | Parent         | 1:00                                   |
| T9 Record and play back one line                                   | Parent         | 1:30                                   |
| Total                                                              |                | 14:30, plus about 30 s of task reading |

Experts do the tasks in number order: the child tasks come together after setup, so the expert switches role only twice, and T8 runs after the child tasks so the Learning Report has real answers to show.

Each session takes about 40 minutes: 5 for consent and briefing, 15 for the tasks, 10 for the heuristic sheet and framework drawing, and 10 for SUS and the interview. One member moderates, one takes notes and times tasks. A pilot with one lecturer or senior on \[DATE\] fixes timing. Scenario read to every expert: "You are the parent of Aiman, an 8-year-old autistic boy. You have just installed My Safety Island and want to set it up, try a few lessons the way Aiman would, and later check how he is doing."

### 6.3 Metrics

| Metric             | Definition                                                                          |
|--------------------|-------------------------------------------------------------------------------------|
| Completion rate    | Tasks finished without help ÷ tasks attempted                                       |
| Time on task       | Seconds from reading the task to the success screen, from the recording             |
| Errors             | Wrong taps or turns off the expected path in Section 3                              |
| Assists            | Times the moderator helped; an assisted task counts as not completed                |
| Heuristic severity | 0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 catastrophe                        |
| Priority           | Average severity × number of experts who found the issue                            |
| SUS                | Odd items: score − 1; even items: 5 − score; sum × 2.5 gives 0 to 100; benchmark 68 |
| Framework match    | Parts of the official framework the expert drew correctly ÷ 9 parts                 |

### 6.4 Participants

| ID  | Name and title | Field       | Years       | Organisation | Date        |
|-----|----------------|-------------|-------------|--------------|-------------|
| E01 | \[FILL IN\]    | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]  | \[FILL IN\] |
| E02 | \[FILL IN\]    | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]  | \[FILL IN\] |
| E03 | \[FILL IN\]    | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]  | \[FILL IN\] |
| E04 | \[FILL IN\]    | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]  | \[FILL IN\] |
| E05 | \[FILL IN\]    | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]  | \[FILL IN\] |

\[Add rows E06 to E10 as sessions are completed.\]

### 6.5 Results: task performance

| Task | Completed (n/N) | Mean time (s) | Mean errors | Assists     | Main problem seen |
|------|-----------------|---------------|-------------|-------------|-------------------|
| T1   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T2   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T3   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T4   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T5   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T6   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T7   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T8   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |
| T9   | \[FILL IN\]     | \[FILL IN\]   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]       |

Overall completion rate: \[FILL IN\]%. Slowest task: \[FILL IN\]. Most errors: \[FILL IN\]. \[ADD chart of time on task per task.\]

### 6.6 Results: SUS

Per-expert SUS: \[FILL IN\]. Mean \[FILL IN\], minimum \[FILL IN\], maximum \[FILL IN\], against the 68 benchmark. With fewer than 10 respondents the mean is a rough indicator only.

### 6.7 Results: heuristic issues

Duplicate issues are merged and sorted by priority (severity × frequency).

| \#  | Issue       | Heuristic   | Screen / task | Found by (n) | Avg severity | Recommendation |
|-----|-------------|-------------|---------------|--------------|--------------|----------------|
| 1   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]   | \[FILL IN\]  | \[FILL IN\]  | \[FILL IN\]    |
| 2   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]   | \[FILL IN\]  | \[FILL IN\]  | \[FILL IN\]    |
| 3   | \[FILL IN\] | \[FILL IN\] | \[FILL IN\]   | \[FILL IN\]  | \[FILL IN\]  | \[FILL IN\]    |

\[ADD charts: issues per heuristic and severity distribution.\]

### 6.8 Results: framework drawings

Each drawing is scored against the official framework (Figure 11) on 9 parts: tick = understood, cross = missed, ~ = unclear.

| Part of our framework          | E01 | E02 | E03 | E04 | E05 |
|--------------------------------|-----|-----|-----|-----|-----|
| Setup                          |     |     |     |     |     |
| Home                           |     |     |     |     |     |
| Contents                       |     |     |     |     |     |
| 5 modules                      |     |     |     |     |     |
| Topic pages                    |     |     |     |     |     |
| Games                          |     |     |     |     |     |
| Password gate (Learn together) |     |     |     |     |     |
| Parent Portal and its tiles    |     |     |     |     |     |
| Global navigation              |     |     |     |     |     |
| Match (%)                      |     |     |     |     |     |

Mean match: \[FILL IN\]%. Parts most often missed: \[FILL IN\]. Where an expert's picture differs from ours, navigation is unclear there and is added to 6.7. \[ADD photos of all drawings side by side.\]

### 6.9 Results: recorded behaviour and quotes

| Expert      | Time stamp  | Quote or observation | Task        | Linked issue \# |
|-------------|-------------|----------------------|-------------|-----------------|
| \[FILL IN\] | \[FILL IN\] | \[FILL IN\]          | \[FILL IN\] | \[FILL IN\]     |

### 6.10 Analysis and action plan

\[FILL IN after the sessions: for each top-priority issue, the cause, which persona it hurts most, the change, and how it will be checked.\]

| \#  | Issue       | Recommended change | Effort      | Iteration   |
|-----|-------------|--------------------|-------------|-------------|
| 1   | \[FILL IN\] | \[FILL IN\]        | \[FILL IN\] | \[FILL IN\] |

Evidence (consent forms, recordings, heuristic sheets, drawings, SUS) is in the Drive folder: \[ADD LINK\], organised as /Consent, /Screen, /Face, /Heuristic sheets, /Framework drawings, /SUS.

## 7. Conclusion and Future Work

My Safety Island has gone through four design iterations, each driven by a review of the running prototype. The design critique led to fixes for every critical issue and a single, predictable visual system, and the latest iteration made characters and password fields consistent across the app. The expert evaluation in Section 6 \[FILL IN: one sentence on the main result, e.g. completion rate, SUS mean and the top issue\].

- Apply the high-priority fixes from 6.10 and re-test the affected tasks.

- Run a small, ethics-approved study with 3 to 5 families and special-education teachers to measure real use.

- Test on more real phones and tablets, including real-microphone Balloon Breath and the camera activities.

- Add the missing Malay and Chinese voices.

## References

- Bangor, A., Kortum, P., & Miller, J. (2009). Determining what individual SUS scores mean: Adding an adjective rating scale. *Journal of Usability Studies, 4*(3), 114–123.

- Brooke, J. (1996). SUS: A "quick and dirty" usability scale. In P. W. Jordan et al. (Eds.), *Usability Evaluation in Industry* (pp. 189–194). Taylor & Francis.

- Nielsen, J. (1994). Heuristic evaluation. In J. Nielsen & R. L. Mack (Eds.), *Usability Inspection Methods*. John Wiley & Sons.

- Nielsen, J., & Landauer, T. K. (1993). A mathematical model of the finding of usability problems. *Proceedings of INTERCHI '93*, 206–213.

- Steinbrenner, J. R., et al. (2020). *Evidence-based practices for children, youth, and young adults with autism*. FPG Child Development Institute, UNC (NCAEP).

- Wharton, C., Rieman, J., Lewis, C., & Polson, P. (1994). The cognitive walkthrough method: A practitioner's guide. In *Usability Inspection Methods*. John Wiley & Sons.

- W3C (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*.

## Appendices

**Appendix A, Consent form.** Study brief read; consent to screen and audio recording for the group and lecturer only; agree or not to be named with job title; free to stop at any time; recordings deleted after the course. Name, signature, date.

**Appendix B, Expert profile form.** Name and title; field; years of experience; organisation; experience with autism or special needs; devices used daily.

**Appendix C, Heuristic sheet.** For each of Nielsen's 10 heuristics: problem found, screen, severity 0 to 4, suggested fix. ASD checks: predictable layout, low sensory load, literal short language, errorless prompts, a calm way out on every screen.

**Appendix D, SUS questionnaire.** The standard 10 items, rated 1 (strongly disagree) to 5 (strongly agree).

**Appendix E, Interview questions.**

1.  What was the biggest problem you met, and where?

2.  How suitable is the app for an autistic child like Aiman or Lina? What would worry you?

3.  Was there any moment you did not know where you were or how to go back?

4.  What should we keep exactly as it is?

5.  If you could change one thing before release, what would it be?

**Appendix F, Raw data.** Per-expert task logs (time, errors, assists, notes for T1 to T9), scanned forms and drawings, in the Drive folder \[ADD LINK\].
