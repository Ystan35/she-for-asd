// Builds docs/Navigation-Design-Report.docx: the full report, A4, large type (14 pt body), clean layout.
// Text pages are portrait; diagram pages are landscape so the diagrams stay large. Needs docx (npm).
// Run: NODE_PATH=<node_modules> node docs/build_report.js
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType, WidthType,
  ShadingType, PageOrientation, Footer, PageNumber, LevelFormat, BorderStyle, HeadingLevel } = require('docx');
const D = __dirname, M = JSON.parse(fs.readFileSync(path.join(D, 'fig/data.json'), 'utf8'));
const FONT = 'Arial', INK = '111827', MUTED = '374151', ACC = '2F3F9E';
const PW = 11906, PH = 16838, MARG = 1080;
const portraitW = PW - 2 * MARG, landW = PH - 2 * MARG; // DXA
const BODY = 28; // 14 pt

const png = f => { const b = fs.readFileSync(f); return { b, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
const T = (t, o = {}) => new TextRun({ text: t, font: FONT, size: BODY, color: INK, ...o });
const P = (t, o = {}) => new Paragraph({ spacing: { after: 200, line: 324 }, ...o.p, children: Array.isArray(t) ? t : [T(t, o.r)] });
const B = t => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 120, line: 324 }, children: [T(t)] });
const H1 = (t, brk) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !!brk, children: [new TextRun(t)] });
const H2 = (t, brk) => new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: !!brk, children: [new TextRun(t)] });
let figN = 0;
function figure(file, maxW, maxH, caption, alt) {
  const im = png(file); let w = maxW, h = w * im.h / im.w; if (h > maxH) { h = maxH; w = h * im.w / im.h; }
  figN++;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, keepNext: true, children: [new ImageRun({ type: 'png', data: im.b, transformation: { width: Math.round(w), height: Math.round(h) }, altText: { title: 'Figure ' + figN, description: alt, name: 'fig' + figN } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [T('Figure ' + figN + '. ', { size: 24, bold: true }), T(caption, { size: 24, color: MUTED })] })
  ];
}
const bd = { style: BorderStyle.SINGLE, size: 6, color: '9CA3AF' }, borders = { top: bd, bottom: bd, left: bd, right: bd };
const cell = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 90, bottom: 90, left: 130, right: 130 },
  shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
  children: [new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: String(t), font: FONT, size: 26, bold: !!o.bold, color: INK })] })] });
function table(widths, head, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows: [
    new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { bold: true, fill: 'E5E7EB' })) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { bold: r[0] === 'Total' })) }))] });
}
const sp = () => new Paragraph({ spacing: { after: 160 }, children: [] });
const pages = l => l[3].length, practise = l => l[3].filter(p => p[1]).length;
const kinds = l => { const g = l[3].filter(p => p[1] === 'game').length, t = l[3].filter(p => p[1] === 'tool').length; return [g ? g + ' game' + (g > 1 ? 's' : '') : '', t ? t + ' tool' + (t > 1 ? 's' : '') : ''].filter(Boolean).join(', ') || 'Learn only'; };
const totL = M.reduce((a, m) => a + m[2].length, 0), totP = M.reduce((a, m) => a + m[2].reduce((x, l) => x + pages(l), 0), 0), totG = M.reduce((a, m) => a + m[2].reduce((x, l) => x + practise(l), 0), 0);
const FG = f => path.join(D, f), FF = f => path.join(D, 'fig', f);
const PARTS = { 1: [[0, 1]], 2: [[0, 1], [2, 3]], 3: [[0], [1, 2, 3]], 4: [[0], [1], [2, 3]], 5: [[0, 1]] };
const portrait = { page: { size: { width: PW, height: PH }, margin: { top: MARG, bottom: MARG, left: MARG, right: MARG } } };
const landscape = { page: { size: { width: PW, height: PH, orientation: PageOrientation.LANDSCAPE }, margin: { top: 900, bottom: 900, left: MARG, right: MARG } } };
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'My Safety Island: Navigation Design Report   |   page ', font: FONT, size: 22, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22, color: MUTED })] })] });
const sections = [], sec = (props, children) => sections.push({ properties: props, footers: { default: footer }, children });
const PWPX = portraitW / 15, LWPX = landW / 15; // content width in px
const SHOT = 600;

// ---- portrait: title, purpose, structure, lessons at a glance ----
sec(portrait, [
  new Paragraph({ spacing: { before: 400, after: 120 }, children: [T('NAVIGATION DESIGN REPORT', { size: 26, bold: true, color: ACC })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('My Safety Island')] }),
  P('How children and their adults get around an app that teaches autistic children about body safety, feelings, growing up and relationships.', { r: { size: 32, color: MUTED }, p: { spacing: { after: 320, line: 336 } } }),
  table([2700, 7046], ['Item', 'Detail'], [
    ['Version', 'Branch feat/autism-ux-core, 18 November 2026'],
    ['Learners', 'Autistic children, used with a parent, guardian or teacher, or alone'],
    ['Languages', 'English, Bahasa Melayu, Chinese'],
    ['Main screen', 'Laptop, 1366 x 768. Phone is secondary.'],
    ['Method', 'Structure read from the app\'s own data. Screens captured from the running build in English.']]),
  H1('1. Purpose', true),
  P('This report shows how a child, and the adult helping them, get around My Safety Island. It lists what is in the app and how it is grouped, the controls that move people between screens, and the places where finding the way could be easier.'),
  P('Figure 1 shows the whole structure on one page. Figures 2 to 8 show the main screens. Figures 9 to 17 show each module in detail.'),
  H1('2. What is in the app'),
  P('The app has five modules. Each module holds two to four lessons, and each lesson is a short run of pages. A page is a learn page (look, read, listen), a game (the child answers) or a tool (a calming or skill practice). It is four levels deep: Home, Contents, module menu, then the lesson pages.'),
  table([5300, 1400, 1400, 1646], ['Module', 'Lessons', 'Pages', 'Practice'], [...M.map(m => [`${m[0]}. ${m[1]}`, m[2].length, m[2].reduce((x, l) => x + pages(l), 0), m[2].reduce((x, l) => x + practise(l), 0)]), ['Total', totL, totP, totG]]),
  sp(),
  P('Two lessons open with a parent by default: 4-2 (Changes for Boys) and 4-3 (Changes for Girls). A parent can set any topic to show, with parent or hide. When the user is "Myself", they open directly.'),
  H1('Lessons at a glance', true),
  table([900, 4100, 1000, 1900, 1846], ['Lesson', 'Name', 'Pages', 'Practice', 'Access'], M.flatMap(m => m[2].map(l => [l[0], l[1], pages(l), kinds(l), l[2] ? 'With parent' : 'Open'])))
]);

// ---- landscape: overview map ----
sec(landscape, [
  H1('3. The whole app on one page'),
  ...figure(FG('sitemap-simple.png'), LWPX, 400, 'Home leads to Setup, Contents and Parent Portal. Contents leads to five modules.', 'Hierarchy map: Home, then Setup, Contents and Parent Portal, then five coloured module boxes with lesson and page counts.'),
  P('The middle is the path a child follows. The left branch is the one-off setup and the right branch is the adult area. Colour shows the module.')
]);

// ---- portrait: navigation system ----
sec(portrait, [
  H1('4. How people move around'),
  H2('4.1 Controls that stay put'),
  P('These controls stay in the same place on every page, so a child only has to learn where they are once.'),
  table([2900, 2300, 4546], ['Control', 'Where', 'What it does'], [
    ['Sidebar', 'Left, wide screens', 'Home, Contents and Parent Portal from anywhere.'],
    ['Back', 'Top left', 'Goes up one level.'],
    ['Language menu', 'Top right', 'Switches language at once.'],
    ['Lesson position', 'Bottom left, lessons', 'Shows "Lesson n of N" with dots.'],
    ['Calm button', 'Bottom right, lessons', 'Opens a breathing screen. Escape closes it.']]),
  H2('4.2 Setup, Home and Contents', true),
  P('On the first visit a setup screen asks the language and who is setting up the app (Figure 2). Home then offers one Start button and a row of topic shortcuts (Figure 3). Start leads to Contents (Figure 4). Home and Contents are two routes to the same five modules.'),
  ...figure(FF('s0_setup.png'), SHOT, 185, 'Setup: language, then who is setting this up.', 'First-visit setup screen.'),
  ...figure(FF('s1_welcome.png'), SHOT, 185, 'Home: one Start button and a topic row.', 'Home screen.'),
  ...figure(FF('s2_contents.png'), SHOT, 185, 'Contents: the five modules.', 'Contents screen.'),
  H2('4.3 Module menu and lesson pages', true),
  P('A module opens a menu of its lessons (Figure 5). A lesson opens its first page. Inside a lesson the child sees one idea at a time, with a Next button and a position strip (Figure 6). Each text card has a speaker button.'),
  ...figure(FF('s3_module.png'), SHOT, 340, 'Module menu for My Feelings.', 'Module menu with four lessons.'),
  ...figure(FF('s4_lesson.png'), SHOT, 340, 'A lesson page with Back, Next, "Lesson 1 of 4" and Calm.', 'A lesson page.'),
  H2('4.4 Games', true),
  P('Nothing advances by itself. The child presses Next person, Next level or Next. A wrong answer shows a calm "Try again" banner and a short explanation, never a failure screen. After repeated tries the right choice is highlighted. The relationship game (Figure 7) grows from two circles to five.'),
  ...figure(FF('s5_game.png'), SHOT, 250, 'My Circles practice, level 1 of 3.', 'The circles game at level 1.'),
  H2('4.5 Parent Portal'),
  P('The portal (Figure 8) is the adult area: Learning Report, Parent Handbook, Topics, Voice, My photos and Feedback. It also holds "Who is using this app?" and Comfort and routine, with options such as larger text, softer colours and a confirm step. A password is needed to switch to the Parent, Guardian or Teacher role.'),
  ...figure(FF('s6_portal.png'), SHOT, 250, 'Parent Portal.', 'The Parent Portal.')
]);

// ---- landscape: one figure per module part ----
const modKids = [H1('5. Module maps')]; let firstFig = true;
M.forEach(m => {
  const [n, title, lessons] = m, parts = PARTS[n];
  parts.forEach((idx, i) => {
    const suffix = parts.length === 1 ? '' : 'abc'[i];
    modKids.push(H2(`Module ${n}: ${title}` + (parts.length === 1 ? '' : ` (${i + 1} of ${parts.length})`), !firstFig));
    if (i === 0) modKids.push(P(`${lessons.length} lessons, ${lessons.reduce((x, l) => x + pages(l), 0)} pages. Yellow pages are games, green pages are tools, grey pages are learn pages.`));
    modKids.push(...figure(FG(`sitemap-module-${n}${suffix}.png`), LWPX, 400, 'Lessons and their pages, in order.', `Module ${n} map: ${idx.map(j => lessons[j][1]).join(', ')}, each with its pages in order.`));
    firstFig = false;
  });
});
sec(landscape, modKids);

// ---- portrait: principles, findings, next steps ----
sec(portrait, [
  H1('6. What the navigation already does'),
  B('The global controls never move, lessons always run in the same order, and Next and Back work the same way in lessons and games.'),
  B('No pop-up interrupts a lesson. A wrong answer gets an explanation, and after repeated tries the right choice is highlighted.'),
  B('Pages and games move on only when the child presses a button. The Calm button is always there.'),
  B('The adult chooses who uses the app, which sensitive topics appear and the comfort settings, all in the Parent Portal.'),
  B('Tap targets are 48 px or larger on a laptop, checked on every page at 1366 x 768.'),
  H1('7. Where finding the way could be easier'),
  P('My own assessment from reading the build, not user-test results.', { r: { color: MUTED } }),
  table([2900, 6846], ['Finding', 'What it means'], [
    ['No breadcrumb', 'Position shows only inside a topic. Games and pages show Back but not where it leads.'],
    ['Two routes to modules', 'Home has Start and a topic row. Both reach the same five modules. Decide which is main.'],
    ['Games sit deepest', 'Home, Contents, module menu, then the game. A Practice link in the lesson menu would shorten the path.'],
    ['No global voice control', 'Pages read aloud on their own. There is no Listen or Stop bar and no switch to turn auto-read off.'],
    ['Phone less tested', 'The sidebar becomes a bottom bar on narrow screens. The laptop view is the tested one.'],
    ['Voices missing', 'Some laptops have no Malay or Chinese voice. The portal warns the adult, but the child hears nothing.']]),
  H1('8. Next steps', true),
  B('Watch two or three autistic learners and their carers use the app. Note when they hunt for Back, Next or Calm.'),
  B('Add a breadcrumb and a Practice entry in the lesson menu.'),
  B('Add a Listen and Stop control and an auto-read switch.'),
  B('Test the phone layout on real devices.'),
  sp(),
  P('The diagrams are made by docs/make_sitemap.py. The screens were captured from the build at 1366 x 768 in English.', { r: { size: 24, color: MUTED } })
]);

if (figN !== 17) throw new Error('figure count changed: ' + figN + ' (text says 17)');
const doc = new Document({
  creator: 'My Safety Island project', title: 'My Safety Island: Navigation Design Report',
  styles: { default: { document: { run: { font: FONT, size: BODY } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 76, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 44, bold: true, color: INK }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, bold: true, color: ACC }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } }] },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 600, hanging: 300 } } } }] }] },
  sections
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(D, 'Navigation-Design-Report.docx'), b); console.log('written', b.length, 'figures', figN); });
