// Builds docs/Design-Report.docx: midterm design report (system functions + what is done for autistic learners).
// Needs docx (npm). Run: NODE_PATH=<node_modules> node docs/build_design_report.js
// Screenshots live in docs/fig/report (captured from the running app); sitemap comes from docs/.
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType, WidthType,
  ShadingType, Footer, PageNumber, LevelFormat, BorderStyle, HeadingLevel } = require('docx');
const D = __dirname, M = JSON.parse(fs.readFileSync(path.join(D, 'fig/data.json'), 'utf8'));
const FONT = 'Arial', INK = '111827', MUTED = '4B5563', ACC = '2F6F8F';
const PW = 11906, PH = 16838, MARG = 1134, CW = PW - 2 * MARG, CWPX = CW / 15;
const BODY = 28;
const R = f => path.join(D, 'fig/report', f);

const png = f => { const b = fs.readFileSync(f); return { b, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
const T = (t, o = {}) => new TextRun({ text: t, font: FONT, size: BODY, color: INK, ...o });
const P = (t, o = {}) => new Paragraph({ spacing: { after: 140, line: 340 }, ...o.p, children: Array.isArray(t) ? t : [T(t, o.r)] });
const B = (t, bold) => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 100, line: 330 },
  children: bold ? [T(bold + ' ', { bold: true }), T(t)] : [T(t)] });
const H1 = (t, brk) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !!brk, children: [new TextRun(t)] });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
let figN = 0;
function figure(file, maxW, maxH, caption, alt) {
  const im = png(file); let w = maxW, h = w * im.h / im.w; if (h > maxH) { h = maxH; w = h * im.w / im.h; }
  figN++;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 40 }, keepNext: true, children: [new ImageRun({ type: 'png', data: im.b, transformation: { width: Math.round(w), height: Math.round(h) }, altText: { title: 'Figure ' + figN, description: alt, name: 'fig' + figN } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [T('Figure ' + figN + '. ', { size: 22, bold: true }), T(caption, { size: 22, color: MUTED })] })
  ];
}
const bd = { style: BorderStyle.SINGLE, size: 4, color: '9CA3AF' }, borders = { top: bd, bottom: bd, left: bd, right: bd };
const cell = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 60, bottom: 60, left: 100, right: 100 },
  shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
  children: [new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: String(t), font: FONT, size: 24, bold: !!o.bold, color: INK })] })] });
function table(widths, head, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows: [
    new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { bold: true, fill: 'E5EEF3' })) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { bold: i === 0 && r.bold })) }))] });
}
const KEY = (label, t) => new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], rows: [new TableRow({ cantSplit: true, children: [new TableCell({ width: { size: CW, type: WidthType.DXA },
  borders: { top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, left: { style: BorderStyle.SINGLE, size: 36, color: ACC } },
  shading: { type: ShadingType.CLEAR, fill: 'E5EEF3', color: 'auto' }, margins: { top: 110, bottom: 110, left: 200, right: 160 },
  children: [new Paragraph({ spacing: { after: 0, line: 340 }, children: [new TextRun({ text: label + ' ', font: FONT, size: 28, bold: true, color: ACC }), new TextRun({ text: t, font: FONT, size: 28, bold: true, color: INK })] })] })] })] });
const sp = () => new Paragraph({ spacing: { after: 120 }, children: [] });
const pages = l => l[3].length;
const totL = M.reduce((a, m) => a + m[2].length, 0), totP = M.reduce((a, m) => a + m[2].reduce((x, l) => x + pages(l), 0), 0);

const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'My Safety Island: Design Report   |   page ', font: FONT, size: 22, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22, color: MUTED })] })] });

const kids = [];
const add = (...x) => x.flat().forEach(e => kids.push(e));

// ---- title ----
add(
  new Paragraph({ spacing: { before: 300, after: 100 }, children: [T('MIDTERM DESIGN REPORT', { size: 22, bold: true, color: ACC })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('My Safety Island: SHE for ASD')] }),
  P('A web app that teaches autistic children about body safety, feelings, growing up and relationships, with the adult in control of the pace.', { r: { size: 30, color: MUTED }, p: { spacing: { after: 240, line: 340 } } }),
  table([2400, CW - 2400], ['Item', 'Detail'], [
    ['Stage', 'Midterm: working build, plan for the second half'],
    ['Learners', 'Autistic children, used with a parent, guardian or teacher, or alone'],
    ['Languages', 'English, Bahasa Melayu, Chinese'],
    ['Platform', 'Browser app that works offline once loaded (laptop first, phone supported). Data stays on the device.'],
    ['Size', '5 modules, ' + totL + ' lessons, ' + totP + ' pages, 22 mini-games'],
    ['Checks', '108 automated browser tests (Playwright), run on every change'],
    ['Code', 'github.com/Ystan35/she-for-asd']]),
  sp(),
  P('How to read this report. Sections 1 to 3 say who the app is for and what the design must do. Sections 4 and 5 say what the system is and does. Section 6 is the core: what we explicitly do for the autistic learner. Section 7 shows how the build improved since the first version. Sections 8 and 9 give honest limits and the plan for the second half.', { r: { size: 24, color: MUTED } })
);

// ---- 1 problem ----
add(
  H1('1. The problem and who it is for', true),
  P('Autistic children need clear, concrete teaching about their bodies, feelings, safe and unsafe touch, and growing up. Parents and teachers often have little material that fits the child. Most learning apps are built for speed and surprise: timers, sounds that start without warning, lots of text, and rewards for fast answers. For many autistic children that creates anxiety, not learning.'),
  P('The app has two kinds of users, and the design serves both:'),
  B('uses the app to learn. Needs predictable screens, one idea at a time, no failure, and calm if things get hard.', 'The child'),
  B('chooses what the child sees, how fast, and how much help is given, and needs a clear view of progress. Needs to adapt the app to this child, not the other way around.', 'The parent, guardian or teacher'),
  P('The design goal is: the child can practise safely at their own pace, and the adult can see what is working and change the settings without technical skill.'),
  sp(),
  KEY('Key point:','The app slows down and removes pressure, and the adult stays in control.'),
  sp()
);

// ---- 2 needs -> principles ----
add(
  H1('2. What autistic learners need, and the principle we took from it'),
  P('The principles below come from the desk research in docs/research (an NCAEP evidence review and a game-fit review). They are design inputs, not proof that the app works. No children have tested it yet (see section 8).'),
  table([2500, 3600, CW - 6100], ['Need', 'Design principle', 'Source'], [
    ['Learn without failing', 'Errorless start, help that fades slowly, no fail screen', 'Prompting and fading: 140 studies, NCAEP 2020. Most-to-least prompting gives fewer errors (F2).'],
    ['Know what comes next', 'Fixed layout, one action per screen, visible plan', 'Intolerance of uncertainty links to anxiety, r = 0.62 (F6). Visual supports: 65 studies.'],
    ['Learn steps in order', 'Short lessons, ordered steps, show before ask', 'Task analysis, social narratives, video modelling (NCAEP).'],
    ['Avoid sensory overload', 'Calm colours, no surprise sound, reduced motion, quiet mode', 'Accessibility guidance: no sudden events, separate sound controls (F8).'],
    ['Use what they learn in real life', 'Own voice, own photos, practice with a grown-up', 'Training on several examples helps generalisation, but it stays weak (F3). Safety rules often do not transfer (F4).'],
    ['Learn at their own speed', 'Level up only after repeated success, caregiver can lock the level', 'Spaced practice beat massed practice (F7). Own pace avoids pressure (F6).'],
    ['Reduce reading and listening load', 'Picture-first and quiet presets, three languages', 'Visual supports and technology-aided instruction (NCAEP).']]),
  P('The research notes also name what to avoid: timers, scores against others, streak loss and surprise sounds. The app has none of these.', { p: { spacing: { before: 140, after: 140 } } }),
  sp(),
  KEY('Key point:','Every feature traces to a need. No timers, no scores, no surprises.'),
  sp()
);

// ---- 3 flow summary: the design response in one view
add(
  H1('3. The design response in one view'),
  P('Every decision in this report follows one loop, shown below. The app starts at the child\'s level with help on, fades the help as the child succeeds, moves up only after repeated success, and gives the adult the evidence to adjust.'),
  table([1000, 3200, CW - 4200], ['Step', 'What happens', 'What the child or adult experiences'], [
    ['1', 'Adult picks a preset (Errorless Starter, Picture-first, Quiet or Standard)', 'The app opens already set up for this child.'],
    ['2', 'Child sees a calm check-in, then one activity at a time', '"How do I feel right now?" and a plan: "Activity 1 of 3, then a break".'],
    ['3', 'Stage 0: the right answer is marked from the start', 'No wrong answers. The child learns the pattern.'],
    ['4', 'Help fades: at once, then after 2 s, then after 5 s', 'The child answers on their own more often.'],
    ['5', 'Level goes up after two good rounds in a row', 'The challenge grows slowly. A wrong round never drops the child back unfairly.'],
    ['6', 'Any time: Calm button, hint after 45 s idle, "Show me" demo', 'The child can stop, breathe, or be shown what to do.'],
    ['7', 'Adult reads the one-page summary and adjusts', 'Independent accuracy (no prompt) is reported, not just correct answers.']]),
  sp()
);

// ---- 4 system overview ----
add(
  H1('4. The system: what it is'),
  P('My Safety Island is a static web app. It has no account, no server database and no tracking. All progress, settings, voice recordings and photos are stored in the browser on the child\'s own device. A service worker caches the pages so it runs offline after the first load.'),
  sp(),
  KEY('Key point:','Private by design: no account and no tracking. Data stays on the device.'),
  sp(),
  table([2500, CW - 2500], ['Part', 'What it is'], [
    ['Learning content', 'Five modules: My Body (public and private), OK and Not OK Touch, My Feelings, Growing Up, People and Boundaries. ' + totL + ' lessons, ' + totP + ' pages. Each page is a learn page, a game or a tool.'],
    ['Mini-games', '22 games built from five templates: Sort, Pick, Order, Match and Meter. Four levels each, from Stage 0 (errorless) to Level 3.'],
    ['Calm tools', 'Calm button with a breathing circle, 5-4-3-2-1 grounding, feelings check-in.'],
    ['Parent Portal', 'Learning report, handbook, topic controls, own voice, own photos, comfort and routine settings, learner profiles, feedback.'],
    ['Offline and backup', 'Works offline. A parent can export and restore a backup file of settings, voice and photos.'],
    ['Technology', 'Plain HTML, CSS and JavaScript (app/js modules), no framework. Optional small server only for the feedback form.']]),
  sp(),
  ...figure(path.join(D, 'sitemap-p-overview.png'), CWPX * 0.45, 330, 'Whole-app map. Home leads to Setup, Contents and the Parent Portal. Contents leads to the five modules.', 'Hierarchy map of the app.'),
  ...figure(R('r_theme_c_cool.png'), CWPX * 0.7, 230, 'Contents: the five modules. Cool blue is the default colour.', 'Contents screen with five module cards.')
);

// ---- 5 system functions ----
add(
  H1('5. System functions'),
  H2('5.1 For the child'),
  B('Pages show one idea with a picture and a speaker button. Nothing advances by itself; the child presses Next.', 'Lessons.'),
  B('Sort, Pick, Order, Match and Meter. A wrong answer shows a calm hint and a retry. After repeated tries the right answer is highlighted. There is no fail state and no timer.', 'Games.'),
  B('A Calm button sits in the same corner on every lesson page. It opens a breathing circle and says "Nothing is lost".', 'Calm.'),
  B('A plan strip says "Activity n of t, then a break". After the set number of activities a break screen appears.', 'Plan and breaks.'),
  B('"How do I feel right now?" at the start. If the feeling is big, the app offers a calm break first.', 'Feelings check-in.'),
  ...figure(R('r_module.png'), CWPX * 0.7, 215, 'A module menu: lessons and a Games entry. Breadcrumb at the top, Back button below it.', 'Module menu for My Feelings.'),
  H2('5.2 For the parent, guardian or teacher'),
  B('Show, With parent or Hide for each topic. The boy and girl puberty topics default to With parent.', 'Topic control.'),
  B('Presets and fine control of prompts, text density, silent mode, tap safety and level.', 'Learner profile.'),
  B('Replace the computer voice with the parent\'s own voice per phrase, and replace everyday scene pictures with photos of the child\'s own places. Body and unsafe-touch pictures are locked.', 'Own voice and own photos.'),
  B('Learning report with the most-missed questions, trends, and a one-page summary to print, copy or download as CSV.', 'Progress.'),
  B('Language, larger text, softer colours, Focus Mode, gentle hints, reduced motion.', 'Comfort and routine.'),
  ...figure(R('r_portal_top.png'), CWPX * 0.7, 215, 'Parent Portal: reports, handbook, topics, voice, photos and game progress.', 'Parent Portal home.')
);

// ---- 6 ASD core ----
add(
  H1('6. What we explicitly do for the autistic learner', true),
  P('This section lists each design decision, what the child experiences, and why. Every item exists in the build today. File names are in the table at the end of the section.'),
  sp(),
  KEY('Key point:','Help starts full and fades. Levels rise slowly. Colour is calm. The adult can tune everything.'),
  sp(),
  H2('6.1 Learning without failing: errorless start and fading prompts'),
  P('In Stage 0 (Errorless Starter) the right answer is marked from the first moment with a ring and a "Tap here" tag. The child cannot get it wrong. Help then fades in steps: shown at once, after 2 seconds, then after 5 seconds. The step goes up after every two good rounds. The report counts independent accuracy (right the first time, with no prompt) separately, so a parent can see real learning and not just prompted success.'),
  ...figure(R('r_errorless.png'), CWPX * 0.7, 235, 'Stage 0 in Green, Yellow or Red: the badge says "Stage 0 (Starter)" and the right answer is marked.', 'Game with a starter badge and a ringed Red answer.'),
  H2('6.2 A slower pace and no pressure'),
  B('A level goes up only after two good rounds in a row at 80% independent accuracy.', 'Slow level-up.'),
  B('A caregiver can lock any game to one level.', 'Level lock.'),
  B('No scores against others, no streak loss, no surprise sounds.', 'No timers.'),
  B('After 45 seconds with no tap the app highlights the target, up to three times. After 12 seconds on a new game it can show a "Show me" demo. Both can be adjusted or switched off.', 'Gentle help.'),
  H2('6.3 Predictability and calm'),
  B('Back, language, Hear page and Calm are always in the same place.', 'Fixed layout.'),
  B('Nothing moves until the child acts.', 'One idea per page.'),
  B('It tells the child how many activities remain before a break.', 'Plan strip.'),
  B('Calm button, grounding and check-in give a way out of a hard moment without losing progress.', 'Way out.'),
  ...figure(R('c_calm_mood.png'), CWPX * 0.85, 230, 'Left: Calm screen (breathing circle, "Nothing is lost", softer-screen option). Right: feelings check-in at the start, with a Skip button.', 'Calm dialog and five-face mood check-in side by side.'),
  H2('6.4 Sensory comfort: cool blue with warm used only for hints'),
  P('The default colours are a cool blue and grey. Warm orange is reserved for help only (hint rings, "Tap here", the hint badge), so that warm means "this is where to look". A parent can switch to a warm earth-tone theme. Other comfort options: softer colours, larger text, reduced motion (also honours the device setting), Focus Mode (one card at a time, no animation) and quiet mode (speech only when the speaker button is pressed).'),
  ...figure(R('c_theme_pair.png'), CWPX * 0.9, 190, 'Left: the cool default. Right: the optional warm theme.', 'Home screen in cool blue and in warm earth tones.'),
  H2('6.5 Tap safety for motor difficulty'),
  P('Four tap modes are available: standard, debounce (extra spacing and a cooldown), two-tap confirm ("Tap again to confirm"), and hold-to-select (press and hold for 0.6 seconds, with a filling indicator). Touch targets are at least 44 px, and a contrast guard checks WCAG AA.'),
  H2('6.6 Less reading, less listening, own language'),
  B('Text density: full words with picture, compact, or symbol only.'),
  B('Presets: Errorless Starter, Picture-first (non-reader), Quiet / Visual-first (non-listener), Standard, or custom.'),
  B('English, Bahasa Melayu and Chinese. Presets and settings are translated.'),
  B('Every text line has a speaker button. A parent can record their own voice per phrase, which a child may find more familiar than a computer voice.'),
  H2('6.7 Carry learning into real life: own photos and grown-up practice'),
  P('Research says safety rules often do not carry over from a screen to real places (F4). The app lets a parent replace everyday scene pictures with photos from the child\'s own home and school, and it reports coverage of own voice and own photos in the summary. Sensitive pictures (body, toilet, shower, puberty, unsafe touch) cannot be replaced.'),
  H2('6.8 The adult stays in control'),
  B('Presets set up a whole profile in one tap.'),
  B('Topic control hides or limits sensitive topics.'),
  B('A one-page summary (print or PDF, copy, CSV) shows rounds, level, independent accuracy, current settings and own-voice and photo coverage. It contains no name or photos.'),
  B('A password protects the Parent Portal.'),
  ...figure(R('r_presets.png'), CWPX * 0.7, 215, 'Game learning profile: four presets and fine controls for prompt timing, card style, tap safety and level.', 'Game learning profile card in the Parent Portal.'),
  ...figure(R('c_summary.png'), CWPX * 0.5, 280, 'One-page summary for a caregiver or therapist (sample data).', 'Learning progress summary dialog.'),
  H2('6.9 Mapping: feature, need, where it lives'),
  table([2500, 2600, 2300, CW - 7400], ['Feature', 'Need it answers', 'Source', 'Code'], [
    ['Errorless Stage 0', 'Learn without failing', 'NCAEP prompting; F2', 'app/games.js'],
    ['Prompt fading 0, 2, 5 s', 'Reduce prompt dependence', 'NCAEP prompting; F1', 'app/games.js'],
    ['Two good rounds to level up', 'Own pace; no pressure', 'F6, F7', 'app/games.js'],
    ['Independent vs prompted accuracy', 'Show real learning', 'F1, F2', 'games.js, caregiver-summary.js'],
    ['Idle hint 45 s; demo 12 s', 'Support without pressure', 'F2, F8', 'guidance-and-navigation.js, game-guides.js'],
    ['Plan strip, break, check-in', 'Predictability', 'F6; visual supports', 'comfort-core.js'],
    ['Calm button, grounding', 'Emotional regulation', 'F8', 'comfort-core.js'],
    ['Cool theme, warm hints only', 'Sensory comfort', 'F8', 'new-ui.css, comfort-core.js'],
    ['Debounce, confirm, hold-to-select', 'Motor difficulty', 'F8', 'comfort-core.js, games.js'],
    ['Symbol-only, quiet, presets', 'Reading and listening load', 'Visual supports', 'comfort-core.js'],
    ['Own voice and own photos', 'Generalisation', 'F3, F4', 'parent-controls.js, photos-and-review.js'],
    ['Topic control, summary, backup', 'Adult in control', 'F4, F8', 'parent-controls.js, caregiver-summary.js']])
);

// ---- 7 add-ons ----
add(
  H1('7. How the build improved: the add-ons'),
  P('After the first build we ran review and improvement rounds. Each one answered a gap found by review, by the research notes, or by looking at the screens. They are the "what we added to make it better" for this midterm.'),
  sp(),
  KEY('Key point:','Eight rounds of add-ons moved the build from working to autism-aware.'),
  sp(),
  table([700, 2900, CW - 3600], ['#', 'Round', 'What changed'], [
    ['1', 'Multi-part code review', 'Reviewed by area (games, comfort, Parent Portal, navigation). Fixed real errors, for example hint highlights that did not clear and a settings value read before it existed.'],
    ['2', 'Pacing for autistic learners', 'Two good rounds in a row to level up (was one). Prompt fading steps. Idle hint default 45 s and auto-demo 12 s (both slowed down). Independent accuracy reported.'],
    ['3', 'Calm colour theme', 'Cool blue default. Warm colour used only for hints. A Warm/Cool toggle in Comfort settings, saved and included in backups.'],
    ['4', 'Caregiver progress summary', 'One-page summary to print or save as PDF, copy as text, or download as CSV, in three languages.'],
    ['5', 'Voice and photo coverage', 'The summary shows how much of the content is in the parent\'s own voice or photos.'],
    ['6', 'Visual pass', 'Several reviewers checked every main screen: spacing, contrast, overlapping text, the mobile header, chart labels, the invalid-backup message, speaker buttons.'],
    ['7', 'New icon set', 'App and PWA icons redrawn in the cool-blue style so the brand matches the theme.'],
    ['8', 'Tests and docs', '108 automated browser tests, including themes, summary and coverage. README rewritten. Offline cache version bumped so updates reach devices.']]),
  sp(),
  P('Mobile: the header was reduced on narrow screens so the Back button no longer covers titles.'),
  ...figure(R('r_mobile.png'), 170, 330, 'Phone layout (375 px wide): compact header, bottom navigation.', 'Contents on a phone.')
);

// ---- 8 evaluation ----
add(
  H1('8. What we checked, and what we have not'),
  H2('Checked'),
  B('Automated: 108 browser tests. They load every page in every language, run the quizzes, and cover presets, tap safety, backup, themes, the summary and offline caching.'),
  B('Accessibility: 44 px targets and WCAG AA contrast are checked by code. Reduced motion is respected.'),
  B('Design critique (docs/design-critique-2026-11-27.md) and the later visual pass found problems; the main ones were fixed.'),
  H2('Not yet done (honest limits)'),
  B('No autistic learner has used the app yet. We do not know whether the prompts are understood in all three languages or whether fading hints frustrate anyone.'),
  B('Pictures mix cartoon, 3D and photo styles. In the Green, Yellow or Red game, the picture style can hint at the answer. A fix is planned (docs/research image style plan).'),
  B('Several research-suggested items are not built: a grown-up practice card, special-interest reward themes, varied picture pools per concept, a break button with a session cap.'),
  B('Known open issues: on phones the module dropdown in the breadcrumb is hard to reach; one automated test fails about one run in three for a reason not yet found; some screens have small spacing flaws.'),
  B('Real-voice audio and symbol pictograms need a human voice and an illustrator.')
);

// ---- 9 plan ----
add(
  H1('9. Plan for the second half'),
  P('The proposal for the assessor. Order follows value: first learn from real users, then build what they need.'),
  sp(),
  KEY('Key point:','Next, test with real learners before building more.'),
  sp(),
  table([1000, 3200, 2500, CW - 6700], ['Step', 'Work', 'Output', 'Risk and answer'], [
    ['1', 'Validate with 5 learners and 3 parents or teachers (plan in docs/research)', 'Observation notes, prompt-timing findings', 'Ethics and consent first; adult present; stop at any distress.'],
    ['2', 'Fix what step 1 shows, plus open issues (mobile breadcrumb, flaky test)', 'Updated build, 108+ tests green', 'Keep fixes small; re-run all tests.'],
    ['3', 'Add: break button with session cap, grown-up practice card', 'Two new calm features', 'Must not feel like homework; keep opt-in.'],
    ['4', 'Add: varied picture pools and a mastery gate on unseen pictures', 'Better generalisation', 'New pictures need safety review and one style.'],
    ['5', 'Optional: special-interest reward theme (off by default), symbol pictograms, real voice', 'Personalisation', 'Can distract; test before default.'],
    ['6', 'Expert evaluation and final report', 'Final report and presentation', 'Leave time for revisions.']]),
  sp(),
  P('Success looks like: a parent can set up the app for a child in under five minutes; the child can finish a session without distress; independent accuracy rises over sessions on the same level; and the assessor can trace each ASD-specific feature to a need and a source.')
);

// ---- appendix ----
add(
  H1('Appendix A. Modules and lessons', true),
  table([700, CW - 700 - 1100, 1100], ['No.', 'Lesson', 'Pages'], M.flatMap(m => [Object.assign([m[0] + '', m[1], ''], { bold: true }), ...m[2].map(l => [l[0], l[1], pages(l)])])),
  H1('Appendix B. Presets'),
  table([2500, CW - 2500], ['Preset', 'What it sets'], [
    ['Standard', 'Prompts after a mistake only, full words with picture, standard tap, level adjusts at 80% independent accuracy.'],
    ['Errorless Starter', 'Stage 0 with prompts shown at once and then fading, compact cards, debounce tap safety, level locked to Stage 0 until the adult changes it.'],
    ['Picture-first (non-reader)', 'Symbol-only cards, prompt after 2 seconds, level adjusts automatically.'],
    ['Quiet / Visual-first (non-listener)', 'Compact cards, silent mode (speech only when the speaker button is pressed), prompt after 2 seconds.'],
    ['Custom', 'Any mix of the controls above.']]),
  H1('Appendix C. Glossary'),
  table([2500, CW - 2500], ['Term', 'Meaning'], [
    ['Errorless learning', 'Teaching so the learner gets the answer right from the start, with help that is removed step by step.'],
    ['Prompt fading', 'Reducing help over time: first shown at once, then after 2 seconds, then after 5.'],
    ['Independent accuracy', 'Answers right the first time with no prompt.'],
    ['NCAEP', 'National Clearinghouse on Autism Evidence and Practice; source of the 28 evidence-based practices.'],
    ['Dwell / hold-to-select', 'A tap counts only after a short press-and-hold.'],
    ['Generalisation', 'Using what was learned in a new place, with new people or pictures.']]),
  P('Sources: docs/research/2026-11-23-asd-evidence-review.md (Hume et al. 2021, NCAEP third-generation review) and docs/research/2026-11-25-autistic-learner-game-fit.md (findings F1 to F8). The research notes state which parts are verified and which are not.', { r: { size: 22, color: MUTED } })
);

const doc = new Document({
  creator: 'My Safety Island project', title: 'My Safety Island: Design Report',
  styles: { default: { document: { run: { font: FONT, size: BODY } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 72, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 140 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 42, bold: true, color: INK }, paragraph: { spacing: { before: 280, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, bold: true, color: ACC }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true, outlineLevel: 1 } }] },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 260 } } } }] }] },
  sections: [{ properties: { page: { size: { width: PW, height: PH }, margin: { top: MARG, bottom: MARG, left: MARG, right: MARG } } }, footers: { default: footer }, children: kids }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(D, 'Design-Report.docx'), b); console.log('written', b.length, 'figures', figN); });
