# SHE for ASD — Remaining 26 Marks Checklist (due Week 12)

Presentation & Interface Design **10** + Expert Evaluation (replaces Usability Testing) **10** + Report **6**.
Golden rule (marker's cross-check): **the same task list** appears in the slides, the flows, the expert review, and the report.

> Change: our group does **expert evaluation** instead of 20-user testing.
> 5–10 experts (HCI / UX / software dev) review the app and **draw the framework of our system** as they understand it.
> Assumption: the old rubric weights (2 method + 4 fieldwork + 4 recorded-evidence analysis) still guide marking. Confirm with the lecturer (see K1).

---

## Phase 1 — Before Week 10: decide and design

### A. User Task List (Presentation C3 — 3 marks)
- [ ] A1. Pick 5–8 tasks that are **new to the users** (no "log in" or "open app")
- [ ] A2. Write each task as one action sentence (e.g. "Play game 3.3 and pick the right reaction")
- [ ] A3. Label each: **Data-driven** / **Event-driven** / **Both**
- [ ] A4. One-line **justification** per label
- [ ] A5. One-line "why this is new to the user" per task
- [ ] A6. Freeze the list → the experts walk through exactly these tasks

### B. Interface Flow (Presentation C4 — 3 marks)
- [ ] B1. One flow diagram **per task** (reuse `docs/sitemap-*.svg`)
- [ ] B2. Every screen in order, incl. in-between states (feedback pop-up, success, error)
- [ ] B3. **All** routes to each screen: home card, nav bar, back button, shortcuts, "next game"
- [ ] B4. Arrows labelled with the action ("tap Start", "timer ends")
- [ ] B5. Click through the real app once to confirm each flow matches
- [ ] B6. Keep a clean "official framework" diagram — this is the answer key you compare the experts' drawings against (G4)

### C. Evaluation method + infographic (method — 2 marks)
- [ ] C1. State the method: **Moderated, in-person expert review** (heuristic evaluation + cognitive walkthrough of the tasks + framework drawing)
- [ ] C2. Remote only if allowed (rule: remote is for O3G3 only)
- [ ] C3. Infographic flow: recruit experts → consent → brief on ASD users & personas → walk through tasks (recorded, think-aloud) → rate issues with Nielsen's 10 heuristics + severity 0–4 → **draw the system framework** → SUS/questionnaire → interview → analyse
- [ ] C4. Make it visual (icons, numbered steps), not a text wall
- [ ] C5. Prepare kit:
  - [ ] consent form (incl. recording + permission to use their name/title)
  - [ ] expert profile form (name, role, years of experience, field — proves they are real experts)
  - [ ] task script (from A)
  - [ ] heuristic checklist sheet (10 heuristics × issue / location / severity 0–4 / fix)
  - [ ] **framework drawing sheet** (blank A4 + prompt: "Draw how you think this system is structured: main modules, screens, and how users move between them")
  - [ ] SUS form (10 questions, 1–5) — optional but adds numbers
  - [ ] 4–5 interview questions (biggest problem, ASD-suitability, what to keep, what to change)
- [ ] C6. Recording: screen recorder + phone/webcam for face & think-aloud
- [ ] C7. Google Drive folder, sharing **"Anyone with the link — Viewer"**, test in incognito
- [ ] C8. Pilot with 1 lecturer/senior to fix timing (aim 30–45 min per expert)

### D. Montage video (Presentation C2 — 2 marks)
- [ ] D1. Storyboard (60–90 s): problem → app features → experts reviewing it
- [ ] D2. Record app screen clips now

### E0. Start recruiting experts NOW (this is the slow part)
- [ ] E0a. List candidates: HCI/UX lecturers, software dev lecturers, industry devs/UX designers, (bonus) special-ed / ASD therapist
- [ ] E0b. Send invites with date options — aim to book **8–10** so you end with at least 5
- [ ] E0c. Share personas + 1-page system brief before the session

---

## Phase 2 — Week 10 to 11: expert sessions and analysis

### E. Expert sessions (fieldwork — 4 marks)
- [ ] E1. Run **5–10 expert** sessions (target ≥ 5 completed, ideally 8)
- [ ] E2. Each session: consent → profile form → tasks (recorded, think-aloud) → heuristic sheet → **framework drawing** → SUS → short interview
- [ ] E3. Evidence: signed consents, expert profile table, photos of sessions, scanned/photographed framework drawings
- [ ] E4. Upload right away to Drive, named `E01_screen.mp4`, `E01_face.mp4`, `E01_framework.jpg`, `E01_heuristics.pdf`

### F. Heuristic results (numbers)
- [ ] F1. Merge all issues into one table: issue / heuristic broken / screen / # experts who found it / avg severity
- [ ] F2. Remove duplicates; rank by severity × frequency
- [ ] F3. Chart: issues per heuristic (bar) + severity distribution
- [ ] F4. If SUS used: per-expert score (odd = score − 1, even = 5 − score, sum × 2.5), mean/min/max, compare with 68 benchmark (note: small sample, experts not end users)

### G. Framework drawing analysis (the new key part)
- [ ] G1. Put all expert drawings side by side (one slide/page)
- [ ] G2. For each drawing, note: modules they identified, links they drew, what they missed or got wrong
- [ ] G3. Table: module/screen × expert → ✓ understood / ✗ missed / ~ unclear
- [ ] G4. Compare against our official framework (B6): % of modules each expert got right
- [ ] G5. Conclusion: where the experts' mental model ≠ our design → navigation is unclear there → fix

### H0. Recorded behaviour analysis (recorded evidence — 4 marks)
- [ ] H0a. From screen recordings: task completion time per expert per task, errors, wrong turns vs expected path (B)
- [ ] H0b. From face/think-aloud: timestamped reactions and quotes (e.g. "E03 04:10 'where's the back button?'")
- [ ] H0c. Link each observation to a heuristic issue (F1) and a proposed fix
- [ ] H0d. Summary table: task → avg time, success, errors, main issue, fix
- [ ] H0e. Drive organised: `/Screen`, `/Face`, `/Framework drawings`, `/Heuristic sheets`, `/SUS`, `/Consent`

---

## Phase 3 — Week 12: present and submit

### H. Presentation slides (Presentation C1 — 2 marks)
- [ ] H1. Order: context → personas → task list (A) → flows (B) → expert method infographic (C) → expert profiles → heuristic findings (F) → framework drawings vs ours (G) → behaviour data (H0) → fixes
- [ ] H2. Clean slides, big text, one idea per slide
- [ ] H3. Finish montage (D) with expert-session clips, captions, clean audio
- [ ] H4. Embed video + local backup copy
- [ ] H5. Rehearse ≥ 2 times with a timer

### I. Report (6 marks) — all 6 sections, start from `docs/Navigation-Design-Report.docx`
- [ ] I1. System Concept (survey / stakeholder interview / existing-system analysis)
- [ ] I2. Persona Creation
- [ ] I3. Core Task Flows & Interface Design (= A + B)
- [ ] I4. Interactivity & Functionality
- [ ] I5. UI/UX Consistency & Usability Design
- [ ] I6. Usability Evaluation = expert evaluation (C + E + F + G + H0, expert profile table, Drive link)
- [ ] I7. Proofread, figure captions, table of contents
- [ ] I8. Submit **both .docx and .pdf**

### K. Final checks
- [ ] K1. Confirm with lecturer: number of experts, whether SUS is still needed, and whether remote experts are allowed
- [ ] K2. Same tasks in slides, flows, expert review and report
- [ ] K3. Drive link opens in incognito
- [ ] K4. Expert count (≥ 5) and their credentials shown in report and slides
- [ ] K5. Video plays on the presentation laptop
