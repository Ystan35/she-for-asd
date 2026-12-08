// Builds docs/Week12-Report.docx: the full Week 12 report (concept, personas, task flows, interaction,
// UI consistency, prototype iterations, expert usability evaluation, appendices). A4, 12 pt body.
// Results are NOT invented: every result cell is a yellow [FILL IN] marker until the sessions are run.
// Run: NODE_PATH=<folder with docx in node_modules> node docs/build_week12_report.js
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType, WidthType,
  ShadingType, Footer, PageNumber, LevelFormat, BorderStyle, HeadingLevel, TableOfContents } = require('docx');
const D = __dirname;
const FONT = 'Arial', INK = '111827', MUTED = '4B5563', ACC = '2F3F9E';
const PW = 11906, PH = 16838, MARG = 1300, CW = PW - 2 * MARG, BODY = 24;

// ---------- helpers ----------
const FILL = '[FILL IN]';
// Split text on [ ... ] markers so every placeholder is highlighted yellow.
const runs = (t, o = {}) => String(t).split(/(\[[^\]]+\])/).filter(Boolean).map(s =>
  new TextRun({ text: s, font: FONT, size: o.size || BODY, bold: !!o.bold, italics: !!o.italics, color: o.color || INK,
    highlight: /^\[.*\]$/.test(s) && /FILL|ADD|NAME|LINK|DATE|ID|NO\.|GROUP/.test(s) ? 'yellow' : undefined }));
const P = (t, o = {}) => new Paragraph({ spacing: { after: 160, line: 300 }, alignment: o.align, children: runs(t, o) });
const B = (t, lvl = 0) => new Paragraph({ numbering: { reference: 'bul', level: lvl }, spacing: { after: 80, line: 290 }, children: runs(t) });
const N = (t, ref = 'num') => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 80, line: 290 }, children: runs(t) });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun(t)] });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const sp = () => new Paragraph({ spacing: { after: 120 }, children: [] });

let figN = 0, tabN = 0;
const png = f => { const b = fs.readFileSync(f); return { b, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
function figure(file, caption, maxH = 520) {
  const im = png(file), maxW = CW / 15; let w = maxW, h = w * im.h / im.w; if (h > maxH) { h = maxH; w = h * im.w / im.h; }
  figN++;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, keepNext: true, children: [new ImageRun({ type: 'png', data: im.b, transformation: { width: Math.round(w), height: Math.round(h) }, altText: { title: 'Figure ' + figN, description: caption, name: 'fig' + figN } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: 'Figure ' + figN + '. ', font: FONT, size: 20, bold: true }), new TextRun({ text: caption, font: FONT, size: 20, color: MUTED })] })];
}
const caption = t => { tabN++; return new Paragraph({ keepNext: true, spacing: { before: 120, after: 80 }, children: [new TextRun({ text: 'Table ' + tabN + '. ', font: FONT, size: 20, bold: true }), new TextRun({ text: t, font: FONT, size: 20, color: MUTED })] }); };
const bd = { style: BorderStyle.SINGLE, size: 4, color: '9CA3AF' }, borders = { top: bd, bottom: bd, left: bd, right: bd };
const cell = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 60, bottom: 60, left: 100, right: 100 },
  shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
  children: String(t).split('\n').map(line => new Paragraph({ spacing: { after: 0 }, children: runs(line, { size: 19, bold: o.bold }) })) });
// widths given as fractions of the content width
function table(fr, head, rows, title) {
  const tot = fr.reduce((a, b) => a + b, 0), w = fr.map(f => Math.floor(CW * f / tot)); w[w.length - 1] += CW - w.reduce((a, b) => a + b, 0);
  const t = new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: w, rows: [
    new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, w[i], { bold: true, fill: 'DCE3F5' })) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, w[i])) }))] });
  return title ? [caption(title), t, sp()] : [t, sp()];
}
const blankRows = (n, cols, first = i => '') => Array.from({ length: n }, (_, i) => [first(i), ...Array(cols - 1).fill('')]);

// ---------- shared data: the frozen task list (same as docs/make_flows.py, slides and the expert script) ----------
const TASKS = [
  ['T1', 'First-run setup: create the parent password, choose the child\'s gender and reading voice, hide a topic, reach Home.', 'Parent', 'Data-driven', 'Every answer is saved and decides what the child later sees and hears.', '3:00', 4],
  ['T2', 'Open the Traffic Light lesson (Module 2), read all 6 pages, then play "Green, Yellow or Red?" to the end.', 'Child', 'Both', 'Taps give instant feedback (event); results are saved for the Learning Report (data).', '4:00', 9],
  ['T3', 'Open Calm Down Tools (Module 3) and complete one Deep Breathing cycle.', 'Child', 'Event-driven', 'A timer drives breathe in / hold / out with voice. No stored data is needed.', '1:30', 4],
  ['T4', 'Open My Circles (Module 5), read the lesson and finish Level 1 of the practice game.', 'Child', 'Both', 'Tap-to-place gives instant feedback; the level reached is saved.', '3:00', 5],
  ['T5', 'As a parent, set "Changes for Boys" to "With parent", then, as the child, open it and pass the password gate.', 'Parent + Child', 'Both', 'The stored topic setting changes what the child\'s tap does.', '3:00', 6],
  ['T6', 'In the Learning Report, find the topic that needs the most practice.', 'Parent', 'Data-driven', 'Every number on the page is built from saved progress.', '1:30', 3],
  ['T7', 'Turn on Recording Mode and record your own voice for one lesson line, then play it back.', 'Parent', 'Both', 'Record / Stop are microphone events; the recording is saved and replaces the computer voice.', '3:00', 5]];

const S = [];
// ---------- cover ----------
S.push(
  new Paragraph({ spacing: { before: 1600, after: 120 }, children: runs('WIA2010 HUMAN COMPUTER INTERACTION  |  WEEK 12 REPORT', { bold: true, color: ACC, size: 22 }) }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('My Safety Island (SHE for ASD)')] }),
  P('Improved prototype, interface design and expert usability evaluation of a sexuality and body-safety learning app for autistic children.', { size: 30, color: MUTED }),
  sp(),
  ...table([1, 2.6], ['Item', 'Detail'], [
    ['Course', 'WIA2010 Human Computer Interaction'],
    ['Group', '[GROUP NAME / NO.]'],
    ['Members', '[NAME, MATRIC ID]\n[NAME, MATRIC ID]\n[NAME, MATRIC ID]\n[NAME, MATRIC ID]'],
    ['Lecturer', '[NAME]'],
    ['Submitted', '28 December 2026, via Spectrum'],
    ['Prototype', 'Web app, app/test-mini13.html. Live link: [ADD LINK]'],
    ['Evidence folder', 'Google Drive (Anyone with the link, Viewer): [ADD LINK]']]),
  new Paragraph({ pageBreakBefore: true, spacing: { after: 160 }, children: runs('Contents', { size: 36, bold: true }) }),
  new TableOfContents('Contents', { hyperlink: true, headingStyleRange: '1-2' }),
  P('Right-click the table above in Word and choose Update Field to fill in page numbers.', { size: 18, color: MUTED, italics: true }));

// ---------- 1. Concept ----------
S.push(H1('1. Introduction and System Concept'),
  H2('1.1 Problem'),
  P('Autistic children and young people are more likely than their peers to experience unwanted touch and abuse, and many miss the social cues other children pick up about privacy, boundaries and consent. Existing sexuality education is mostly text-heavy and assumes typical social understanding. Parents and teachers told us they lack calm, concrete material they can use at home.'),
  H2('1.2 Vision, target group and product'),
  ...table([1, 3], ['Item', 'Statement'], [
    ['Vision', 'Teach autistic children about sexual education and body safety, and build awareness so they can protect themselves.'],
    ['Target group', 'Autistic children and young people, used alone or with a parent, guardian or teacher.'],
    ['Product', 'My Safety Island: a user-friendly web app with text-to-speech, pictures, gentle games and parent controls, in English, Bahasa Melayu and Chinese.'],
    ['Business goals', '1 year: established in 4 cities in KL or Selangor with 500 users per city.\n5 years: expanded across Malaysia, Singapore and Indonesia with 150,000 users.']], 'Product concept summary.'),
  H2('1.3 What the app contains'),
  ...table([0.4, 2, 3], ['#', 'Module', 'Topics'], [
    ['1', 'Public vs Private Body Parts', 'Identifying private body parts; public vs private situations'],
    ['2', 'OK vs NOT OK to Touch', 'Types of touch; safe-touch traffic light; scenario practice; how to respond'],
    ['3', 'Recognising and Expressing Emotions', 'Naming emotions; body and emotion awareness; coping; calming tools'],
    ['4', 'Puberty Changes Awareness', 'Common changes; hygiene; boy-specific; girl-specific changes'],
    ['5', 'Relationships and Personal Boundaries', 'Relationship circles; boundary rules']], 'Learning modules.'),
  P('Around the lessons sit 22 tap-based mini-games with four levels, a Calm button with breathing tools, and a password-protected Parent Portal (topic controls, Learning Report, voice recording, Focus Mode, colour theme, backups). All learning data stays on the device.'));

// ---------- 2. Personas ----------
const PERS = [
  ['Aiman, 8, ASD', '"I want to know what is safe and what is not."', 'Body safety and private areas; saying "no" and getting help.', 'Simple visuals, repetition, routine. Undresses without regard to place. Tablet user, visual learner.', 'Picture-first lessons (Module 1), errorless game start, fixed screen layout.'],
  ['Siti, 18, ASD', '"I want to understand my body and make good choices."', 'Sexual health, consent, personal boundaries.', 'Hugs and kisses people freely; prefers audio and interactive games.', 'Read-aloud on every line, scenario games, Module 4 and 5 content.'],
  ['Daniel, 20, high-functioning autism', '"I want to be independent and protect myself."', 'Consent, risky situations and strangers, speaking up.', 'Touches people; enters female washrooms; logical learner on app and web.', 'Clear rules (traffic light), real-life scenario practice, step-by-step feedback.'],
  ['Lina, 14, ASD', '"I want to know how to say no."', 'Healthy relationships, avoiding harassment, control of her body.', 'Lets others touch her private parts; trusts easily; mobile user who values privacy.', 'My Circles boundary game, on-device data only, phone layout.']];
S.push(H1('2. User Personas'),
  P('Four personas were built from our survey and stakeholder interviews (Assignment [ADD REF]). They span ages 8 to 20 and different support needs, which is why the app pairs every lesson with pictures and voice and lets an adult control sensitive topics.'),
  ...table([1.1, 1.5, 1.6, 1.9, 1.9], ['Persona', 'Quote', 'Goals', 'Needs and behaviours', 'Design response in the app'], PERS, 'Personas and how the design answers them.'));

// ---------- 3. Tasks and flows ----------
S.push(H1('3. Core Task Flows and Interface Design'),
  P('Seven tasks were chosen that are new to users (none is "log in" or "open the app"). The same list is used in the slides, the flow diagrams, the expert evaluation script and this report.'),
  ...table([0.4, 3, 0.8, 0.9, 2.4], ['ID', 'Task', 'User', 'Type', 'Why this type'], TASKS.map(t => t.slice(0, 5)), 'Frozen user task list.'),
  P('Figures 1 to 8 show the interface flow for each task: every screen in order, in-between states (feedback, errors), every route into a screen, and the action on each arrow.'),
  ...figure(path.join(D, 'flow-legend.png'), 'Legend for the flow diagrams.', 160));
['First-run setup (parent).', 'Traffic Light lesson and game (child).', 'Calm Down Tools, Deep Breathing (child).', 'My Circles lesson and practice (child).', 'Lock a topic "With parent" and meet the gate (parent + child).', 'Find the weak topic in the Learning Report (parent).', 'Record your own voice for a lesson line (parent).']
  .forEach((c, i) => S.push(...figure(path.join(D, `flow-T${i + 1}.png`), `T${i + 1}: ${c}`, 560)));

// ---------- 4. Interactivity ----------
S.push(H1('4. Interactivity and Functionality'),
  H2('4.1 Event-driven behaviour'),
  B('Every tap gives instant visual and spoken feedback. Wrong answers show a calm "Try again" banner, never a failure screen.'),
  B('Idle hint: after a quiet spell (default 45 s) the screen softly dims and the next step is highlighted with a spoken "Tap here".'),
  B('"Show me" demo after 12 s of hesitation in games; timers drive the breathing tool.'),
  B('Tap safety options: ignore double taps, confirm before answer, or hold to select.'),
  H2('4.2 Data-driven behaviour'),
  B('Topic settings (Show / With parent / Hide) are read each time a module opens.'),
  B('Game level moves up only after two rounds at 80% independent accuracy; prompts fade from full highlight to none.'),
  B('The Learning Report is built from saved progress: time, active days, topics done, accuracy and most-missed questions.'),
  B('Parent voice recordings (IndexedDB) replace the computer voice line by line.'),
  H2('4.3 Feedback and error handling'),
  ...table([1.5, 3], ['Situation', 'System response'], [
    ['Wrong answer once', 'Hint and try again'], ['Wrong answer twice', 'Right answer is shown and explained'],
    ['Wrong parent password', 'Inline error, stays on the gate'], ['Microphone blocked', 'Plain explanation of how to allow it'],
    ['No progress yet', 'Empty-state message in the Learning Report'], ['Invalid backup file', 'Error colour and message, nothing overwritten']], 'Error and feedback states.'));

// ---------- 5. Consistency ----------
S.push(H1('5. UI/UX Consistency and Usability Design'),
  ...table([1.4, 3], ['Principle', 'How it is applied'], [
    ['Predictability', 'Back, language, Calm and the nav bar stay in the same place on every page. Pages only advance when the child taps.'],
    ['One idea per screen', 'Short lines, one picture, one main button. Focus Mode shows one card at a time.'],
    ['Colour meaning', 'One cool-blue theme (Warm optional). Warm colour is used only for hints, so warm always means help.'],
    ['Accessibility', 'WCAG AA contrast, 44 px minimum targets, screen-reader labels, follows reduce-motion.'],
    ['Multimodal', 'Every line can be read aloud; parents can record their own voice.'],
    ['Sensory comfort', 'Calm button everywhere, no flashing, Quiet preset, slower default timings.'],
    ['Responsive', 'Checked at 375 px (phone), 820 px (tablet) and 1366 px (laptop).']], 'Design principles applied.'));

// ---------- 6. Iterations ----------
S.push(H1('6. Prototype Iterations and Improvements'),
  ...table([1, 1.1, 3], ['Iteration', 'Date', 'Focus'], [
    ['1', '18 Nov 2026', 'Navigation structure and sitemap (Navigation Design Report).'],
    ['2', '27 Nov 2026', 'Design critique of the running app at laptop and phone sizes; 9 usability and 4 consistency findings.'],
    ['3', '28 Nov - 7 Dec 2026', 'Fixes from the critique, game scaffolding, guided setup, Focus Mode, cool/warm theme, progress summary.'],
    ['4', '[DATE]', 'Fixes from the expert evaluation in Section 7 [FILL IN].']], 'Prototype iterations.'),
  H2('6.1 Changes made from the design critique'),
  P('Status is taken from the project\'s commit history. Items marked "Check" must be confirmed in the app before submission.'),
  ...table([2.4, 0.9, 2.6, 0.9], ['Finding (27 Nov)', 'Severity', 'Change made', 'Status'], [
    ['Lesson feedback pop-up filled the whole screen', 'Critical', 'Pop-up excluded from full-height rule; dimmed backdrop', 'Fixed'],
    ['Body-part hotspots only 24 x 24 px', 'Critical', 'Larger invisible tap areas (44 px+)', 'Fixed'],
    ['Language pill overlapped content on phone', 'Minor', 'Compact mobile header, no overlap', 'Fixed'],
    ['Back button at different heights; overlapped breadcrumb', 'Consistency', 'One fixed Back position on all pages', 'Fixed'],
    ['Mixed icon styles and emoji', 'Consistency', 'One illustrated icon set for modules, nav bar and setup', 'Fixed'],
    ['Different colour themes per area', 'Consistency', 'Single cool theme from CSS variables, optional Warm', 'Fixed'],
    ['Pop-up text did not name the body part', 'Moderate', '[ADD]', 'Check'],
    ['Game answers below the fold on phone', 'Moderate', '[ADD]', 'Check'],
    ['"? Rule" button cut off on phone', 'Moderate', '[ADD]', 'Check'],
    ['Empty "Grown-up options" heading', 'Moderate', '[ADD]', 'Check'],
    ['Setup toast covered a topic card', 'Minor', '[ADD]', 'Check']], 'Critique findings and responses.'),
  H2('6.2 Before and after screens'),
  P('[ADD: 3-4 before/after screenshot pairs, e.g. lesson pop-up, home screen, game screen, Parent Portal.]'),
  ...figure(path.join(D, 'fig', 's4_lesson.png'), 'Lesson page in the current prototype (Back, Next, position strip, Calm).', 300),
  ...figure(path.join(D, 'fig', 's5_game.png'), 'My Circles practice game, Level 1.', 300));

// ---------- 7. Evaluation ----------
const STEPS = ['Recruit 5-8 experts (HCI/UX, software development, ideally one special-education or ASD practitioner).', 'Send a one-page brief with the personas and ASD context before the session.', 'Consent form (incl. screen and audio recording) and expert profile form.', 'Timed think-aloud walkthrough of tasks T1-T7 on the same laptop (1366 x 768).', 'Heuristic review: issues against Nielsen\'s 10 heuristics plus ASD criteria, severity 0-4.', 'Framework drawing: "Draw how this system is structured and how users move between screens."', 'SUS questionnaire (10 items).', 'Short semi-structured interview (5 questions).', 'Merge, analyse and prioritise issues; plan Iteration 4.'];
S.push(H1('7. Usability Evaluation'),
  H2('7.1 Method and justification'),
  P('We use a moderated, in-person expert evaluation that combines three standard methods: task-based testing with think-aloud, heuristic evaluation (Nielsen, 1994) and the System Usability Scale (Brooke, 1996). Experts also draw the system framework, which shows whether our structure matches their mental model.'),
  B('Ethics and safety: the content covers private body parts and unsafe touch. Testing it directly with autistic minors needs ethics approval, guardian consent and trained support we do not have this semester. Experts can judge the content and flow without exposing children to it.'),
  B('Coverage: timed tasks give completion rate, time-on-task and error rate; heuristics catch problems users may not voice; SUS gives a comparable score.'),
  B('Sample size: five evaluators find most usability problems (Nielsen and Landauer, 1993). We aim for 8 to allow for drop-outs.'),
  B('Target-user fit: experts review against the personas in Section 2 and ASD-specific criteria (predictability, sensory load, literal language, errorless learning).'),
  P('Limitation: experts are not autistic children. The results show interface problems, not learning outcomes, and SUS scores from experts are not end-user scores. A follow-up study with families is planned (Section 8).'),
  H2('7.2 Procedure'),
  ...STEPS.map(s => N(s)),
  P('Each session takes 40-50 minutes. One member moderates, one takes notes and times tasks. Screen and face/audio are recorded. A pilot with one senior or lecturer on [DATE] fixes the script and timing.'),
  H2('7.3 Test scenario and tasks'),
  P('Scenario given to every expert: "You are the parent of Aiman, an 8-year-old autistic boy. You have just installed My Safety Island and want to set it up, try a few lessons the way Aiman would, and later check how he is doing."'),
  ...table([0.4, 3.2, 0.8, 0.8, 2], ['ID', 'Task as read to the expert', 'Target time', 'Optimal screens', 'Success criterion'], TASKS.map(t => [t[0], t[1], t[5], String(t[6]), {
    T1: 'Home shown with settings saved', T2: 'Finish + reward screen reached', T3: 'One full breathing cycle completed', T4: 'Level 1 complete shown',
    T5: 'Lesson opens after password gate', T6: 'Expert names the correct weak topic', T7: 'Recording plays back in the lesson' }[t[0]]]), 'Task script with targets (targets to be confirmed in the pilot).'),
  H2('7.4 Metrics'),
  ...table([1.3, 3], ['Metric', 'Definition'], [
    ['Completion rate', 'Tasks finished without help / tasks attempted, per task and overall.'],
    ['Time-on-task', 'Seconds from reading the task to reaching the success screen (from screen recording).'],
    ['Error rate', 'Wrong taps or wrong turns off the optimal path in the Section 3 flows, per task.'],
    ['Assists', 'Times the moderator had to help. An assisted task counts as not completed.'],
    ['Heuristic severity', '0 = not a problem, 1 = cosmetic, 2 = minor, 3 = major, 4 = catastrophe (Nielsen).'],
    ['Priority', 'Average severity x number of experts who found the issue.'],
    ['SUS', 'Odd items: score - 1; even items: 5 - score; sum x 2.5 = 0-100. Benchmark 68 (Bangor et al., 2009).'],
    ['Framework match', 'Modules and links the expert drew correctly / those in our official framework.'],
    ['Qualitative', 'Time-stamped think-aloud quotes and interview answers, coded by theme.']], 'Evaluation metrics.'),
  H2('7.5 Participants'),
  ...table([0.5, 1.4, 1.4, 0.8, 1.2, 1], ['ID', 'Name / title', 'Field', 'Years', 'Organisation', 'Date'], blankRows(8, 6, i => 'E0' + (i + 1)).map(r => [r[0], FILL, FILL, FILL, FILL, FILL]), 'Expert profiles (with permission to name them).'),
  H2('7.6 Results: task performance'),
  ...table([0.5, 1, 1.1, 1, 1, 2], ['Task', 'Completed (n/N)', 'Mean time (s)', 'Errors (mean)', 'Assists', 'Main problem seen'], TASKS.map(t => [t[0], FILL, FILL, FILL, FILL, FILL]), 'Task results across experts.'),
  P('Overall completion rate: [FILL IN]%. Slowest task against its target: [FILL IN]. Task with most errors: [FILL IN]. [ADD a bar chart of time-on-task vs target per task.]'),
  H2('7.7 Results: SUS'),
  ...table([0.6, 3, 1], ['Expert', 'Item scores 1-10', 'SUS'], blankRows(8, 3, i => 'E0' + (i + 1)).map(r => [r[0], FILL, FILL]), 'SUS scores.'),
  P('Mean [FILL IN], minimum [FILL IN], maximum [FILL IN], compared with the 68 benchmark. With fewer than 10 respondents the mean is a rough indicator only.'),
  H2('7.8 Results: heuristic issues by severity'),
  P('Duplicate issues from different experts are merged. Issues are sorted by priority (severity x frequency).'),
  ...table([0.4, 2.2, 1.2, 0.9, 0.8, 0.8, 2], ['#', 'Issue', 'Heuristic', 'Screen / task', 'Found by', 'Avg sev.', 'Recommendation'], blankRows(6, 7, i => String(i + 1)).map(r => [r[0], FILL, FILL, FILL, FILL, FILL, FILL]), 'Merged usability issues.'),
  ...table([1.3, 1, 3], ['Severity band', 'Issues', 'Action'], [
    ['4 Catastrophe', FILL, 'Fix before release'], ['3 Major', FILL, 'Fix in Iteration 4'], ['2 Minor', FILL, 'Fix if time allows'], ['0-1 Cosmetic', FILL, 'Backlog']], 'Issues per severity band.'),
  P('[ADD charts: issues per heuristic (bar) and severity distribution.]'),
  H2('7.9 Results: framework drawings'),
  ...table([1.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6], ['Part of our framework', 'E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07', 'E08'], [
    'Setup / role choice', 'Home and Contents', '5 modules and lessons', 'Games inside modules', 'Calm tool (global)', 'Parent Portal', 'Topic lock (password gate)', 'Learning Report', 'Voice recording'].map(m => [m, '', '', '', '', '', '', '', '']), 'Framework parts each expert drew (tick / cross / ~ unclear).'),
  P('Mean match: [FILL IN]%. Parts most often missed: [FILL IN]. Where the experts\' picture differs from ours, the navigation is unclear there and is listed as an issue in Table ' + (tabN - 2) + '.'),
  H2('7.10 Qualitative findings'),
  ...table([0.7, 0.7, 3, 1.5], ['Expert', 'Time', 'Quote or observation', 'Linked issue #'], blankRows(6, 4).map(() => [FILL, FILL, FILL, FILL]), 'Selected think-aloud and interview quotes.'),
  H2('7.11 Analysis and design recommendations'),
  P('[FILL IN after the sessions: 3-5 paragraphs. For each top-priority issue, explain the cause (which design choice led to it), which persona it hurts most, the change proposed, and how it will be checked. Group issues by theme, e.g. navigation, feedback, content clarity, parent controls.]'),
  ...table([0.4, 2, 2.2, 0.9, 1], ['#', 'Issue', 'Recommended change', 'Effort', 'Iteration'], blankRows(5, 5, i => String(i + 1)).map(r => [r[0], FILL, FILL, FILL, FILL]), 'Action plan.'));

// ---------- 8. Conclusion ----------
S.push(H1('8. Conclusion and Future Work'),
  P('My Safety Island has gone through three design iterations, each driven by a review of the running prototype. The critique in Iteration 2 led to fixes for every critical issue and a single, predictable visual system. The expert evaluation in Section 7 [FILL IN: one sentence on the main result, e.g. completion rate and SUS mean].'),
  B('Apply the high-priority fixes from Table ' + tabN + ' and re-test the affected tasks.'),
  B('Run a small, ethics-approved study with 3-5 families and special-education teachers to measure real use.'),
  B('Test on more phones and tablets, and add missing Malay and Chinese voices.'),
  H1('References'),
  P('Bangor, A., Kortum, P., & Miller, J. (2009). Determining what individual SUS scores mean: Adding an adjective rating scale. Journal of Usability Studies, 4(3), 114-123.'),
  P('Brooke, J. (1996). SUS: A "quick and dirty" usability scale. In P. W. Jordan et al. (Eds.), Usability Evaluation in Industry (pp. 189-194). Taylor & Francis.'),
  P('Nielsen, J. (1994). Heuristic evaluation. In J. Nielsen & R. L. Mack (Eds.), Usability Inspection Methods. John Wiley & Sons.'),
  P('Nielsen, J., & Landauer, T. K. (1993). A mathematical model of the finding of usability problems. Proceedings of INTERCHI \'93, 206-213.'),
  P('Wharton, C., Rieman, J., Lewis, C., & Polson, P. (1994). The cognitive walkthrough method: A practitioner\'s guide. In Usability Inspection Methods. John Wiley & Sons.'),
  P('W3C (2018). Web Content Accessibility Guidelines (WCAG) 2.1.'));

// ---------- Appendices ----------
const SUS = ['I think that I would like to use this system frequently.', 'I found the system unnecessarily complex.', 'I thought the system was easy to use.', 'I think that I would need the support of a technical person to be able to use this system.', 'I found the various functions in this system were well integrated.', 'I thought there was too much inconsistency in this system.', 'I would imagine that most people would learn to use this system very quickly.', 'I found the system very cumbersome to use.', 'I felt very confident using the system.', 'I needed to learn a lot of things before I could get going with this system.'];
const HEUR = ['Visibility of system status', 'Match between system and the real world', 'User control and freedom', 'Consistency and standards', 'Error prevention', 'Recognition rather than recall', 'Flexibility and efficiency of use', 'Aesthetic and minimalist design', 'Help users recognise, diagnose and recover from errors', 'Help and documentation'];
S.push(H1('Appendix A: Consent Form'),
  P('Study: Expert evaluation of My Safety Island, WIA2010 group [GROUP NAME / NO.].'),
  ...['I have read the study brief and had the chance to ask questions.', 'I agree to the session being screen- and audio-recorded for analysis by the group and lecturer only.', 'I agree / do not agree (circle one) to my name and job title appearing in the report.', 'I understand I can stop at any time without giving a reason.', 'Recordings will be deleted after the course ends.'].map(s => B(s)),
  P('Name: ______________________   Signature: ______________   Date: __________'),
  H1('Appendix B: Expert Profile Form'),
  ...table([1.5, 3], ['Field', 'Answer'], [['Name and title', ''], ['Field of expertise', ''], ['Years of experience', ''], ['Organisation', ''], ['Experience with autism / special needs', ''], ['Devices used daily', '']]),
  H1('Appendix C: Moderator Script'),
  N('Welcome, thank the expert, explain the session takes about 45 minutes.', 'num2'),
  N('Collect the consent and profile forms. Start the recordings.', 'num2'),
  N('Read the scenario (Section 7.3). Ask the expert to think aloud.', 'num2'),
  N('Read each task T1-T7 from a card, start the timer, and do not help unless asked twice. Note the time, errors and assists.', 'num2'),
  N('Give the heuristic sheet (Appendix D) and 10 minutes to free-explore.', 'num2'),
  N('Give a blank A4 sheet: "Draw how you think this system is structured: the main parts, the screens, and how users move between them."', 'num2'),
  N('Give the SUS form (Appendix E), then the interview (Appendix F). Thank the expert and stop the recordings.', 'num2'),
  H1('Appendix D: Heuristic Evaluation Sheet'),
  ...table([0.4, 2.2, 2, 1.2, 0.7, 1.8], ['#', 'Heuristic (Nielsen)', 'Problem found', 'Screen', 'Sev. 0-4', 'Suggested fix'], HEUR.map((h, i) => [String(i + 1), h, '', '', '', ''])),
  P('ASD-specific checks: predictable layout; low sensory load; literal, short language; errorless prompts; a calm way out on every screen.'),
  H1('Appendix E: SUS Questionnaire'),
  P('1 = Strongly disagree, 5 = Strongly agree.'),
  ...table([0.4, 4, 0.4, 0.4, 0.4, 0.4, 0.4], ['#', 'Statement', '1', '2', '3', '4', '5'], SUS.map((s, i) => [String(i + 1), s, '', '', '', '', ''])),
  H1('Appendix F: Interview Questions'),
  ...['What was the biggest problem you met, and where?', 'How suitable is the app for an autistic child like Aiman or Lina? What would worry you?', 'Was there any moment you did not know where you were or how to go back?', 'What should we keep exactly as it is?', 'If you could change one thing before release, what would it be?'].map(q => N(q, 'num3')),
  H1('Appendix G: Raw Data and Evidence'),
  P('All raw files are in the Google Drive folder: [ADD LINK] (Anyone with the link, Viewer; checked in a private window on [DATE]).'),
  ...table([1.4, 3], ['Folder', 'Contents'], [['/Consent', 'Signed consent forms, E01-E08'], ['/Screen', 'E01_screen.mp4 ...'], ['/Face', 'E01_face.mp4 ...'], ['/Heuristic sheets', 'E01_heuristics.pdf ...'], ['/Framework drawings', 'E01_framework.jpg ...'], ['/SUS', 'Scanned forms and SUS.xlsx'], ['/Task logs', 'Per-expert time, errors and assists sheet']]),
  ...table([0.5, 0.5, 0.8, 0.7, 0.7, 2.5], ['Expert', 'Task', 'Time (s)', 'Errors', 'Assist', 'Notes'], blankRows(7, 6, i => 'E01').map((r, i) => [r[0], 'T' + (i + 1), '', '', '', '']), 'Raw task log, one table per expert (copy for E02-E08).'),
  P('[ADD photos of sessions and of every framework drawing.]'));

const doc = new Document({
  creator: 'WIA2010 group', title: 'My Safety Island: Week 12 Report', features: { updateFields: true },
  styles: { default: { document: { run: { font: FONT, size: BODY } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 60, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 36, bold: true, color: INK }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 28, bold: true, color: ACC }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true, color: INK }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 2 } }] },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 560, hanging: 280 } } } }] },
    ...['num', 'num2', 'num3'].map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 560, hanging: 320 } } } }] }))] },
  sections: [{ properties: { page: { size: { width: PW, height: PH }, margin: { top: MARG, bottom: MARG, left: MARG, right: MARG } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'My Safety Island  |  Week 12 Report  |  page ', font: FONT, size: 18, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: MUTED })] })] }) },
    children: S }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(D, 'Week12-Report.docx'), b); console.log('written', b.length, 'bytes, figures', figN, 'tables', tabN); });
