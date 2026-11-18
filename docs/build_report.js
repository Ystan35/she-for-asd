// Builds docs/Navigation-Design-Report.docx from docs/fig/*.png and docs/fig/data.json
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, HeadingLevel, AlignmentType,
  WidthType, ShadingType, PageOrientation, Footer, PageNumber, LevelFormat, BorderStyle } = require('docx');
const D = __dirname, M = JSON.parse(fs.readFileSync(path.join(D, 'fig/data.json'), 'utf8'));
const FONT = 'Arial', INK = '1D2433', MUTED = '5B6578', ACC = '3F51B5';
const MC = { 1: '7E57C2', 2: '26A69A', 3: 'FF7043', 4: '42A5F5', 5: 'EC407A' };
const PW = 11906, PH = 16838, MARG = 1080;
const portraitW = PW - 2 * MARG, landW = PH - 2 * MARG; // DXA content widths

function png(file) { const b = fs.readFileSync(file); return { b, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
const P = (t, o = {}) => new Paragraph({ spacing: { after: 120, line: 276 }, ...o.p, children: Array.isArray(t) ? t : [new TextRun({ text: t, font: FONT, size: 21, color: INK, ...o.r })] });
const B = (t) => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 60, line: 264 }, children: Array.isArray(t) ? t : [new TextRun({ text: t, font: FONT, size: 21, color: INK })] });
const R = (t, o = {}) => new TextRun({ text: t, font: FONT, size: 21, color: INK, ...o });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
let figN = 0;
function fig(file, maxWpx, maxHpx, caption) {
  const im = png(file); let w = maxWpx, h = w * im.h / im.w; if (h > maxHpx) { h = maxHpx; w = h * im.w / im.h; }
  figN++;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, keepNext: true, children: [new ImageRun({ type: 'png', data: im.b, transformation: { width: Math.round(w), height: Math.round(h) }, altText: { title: 'Figure ' + figN, description: caption, name: 'fig' + figN } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: 'Figure ' + figN + '. ', bold: true, font: FONT, size: 19, color: INK }), new TextRun({ text: caption, font: FONT, size: 19, color: MUTED })] })
  ];
}
const bd = { style: BorderStyle.SINGLE, size: 4, color: 'C9CEDA' }, borders = { top: bd, bottom: bd, left: bd, right: bd };
function cell(t, w, o = {}) {
  return new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 70, bottom: 70, left: 100, right: 100 },
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
    children: [new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: String(t), font: FONT, size: 19, bold: !!o.bold, color: o.color || INK })] })] });
}
function table(widths, head, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows: [
    new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { bold: true, fill: 'E8EBF2' })) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i])) }))] });
}
const sp = () => new Paragraph({ spacing: { after: 120 }, children: [] });
const pages = l => l[3].length, practise = l => l[3].filter(p => p[1]).length;
const kinds = l => { const g = l[3].filter(p => p[1] === 'game').length, t = l[3].filter(p => p[1] === 'tool').length; return [g ? g + ' game' + (g > 1 ? 's' : '') : '', t ? t + ' tool' + (t > 1 ? 's' : '') : ''].filter(Boolean).join(', ') || 'Learn only'; };
const totL = M.reduce((a, m) => a + m[2].length, 0), totP = M.reduce((a, m) => a + m[2].reduce((x, l) => x + pages(l), 0), 0), totG = M.reduce((a, m) => a + m[2].reduce((x, l) => x + practise(l), 0), 0);

const FG = f => path.join(D, f), FF = f => path.join(D, 'fig', f);
const portrait = { page: { size: { width: PW, height: PH }, margin: { top: MARG, bottom: MARG, left: MARG, right: MARG } } };
const landscape = { page: { size: { width: PW, height: PH, orientation: PageOrientation.LANDSCAPE }, margin: { top: 900, bottom: 900, left: MARG, right: MARG } } };
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'My Safety Island: Navigation Design Report  |  page ', font: FONT, size: 16, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: MUTED })] })] });
const sections = [];
const sec = (props, children) => sections.push({ properties: props, footers: { default: footer }, children });

// ---------- Section 1: title, purpose, structure ----------
sec(portrait, [
  new Paragraph({ spacing: { before: 600, after: 80 }, children: [new TextRun({ text: 'NAVIGATION DESIGN REPORT', font: FONT, size: 20, bold: true, color: ACC, characterSpacing: 40 })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('My Safety Island')] }),
  P('Site map, navigation system and open issues for an autism-friendly learning app on body safety, feelings, growing up and relationships.', { r: { size: 24, color: MUTED }, p: { spacing: { after: 240, line: 300 } } }),
  table([2400, 7346], ['Item', 'Detail'], [
    ['Version described', 'Branch feat/autism-ux-core, commit 308e86a, 18 November 2026'],
    ['Learners', 'Autistic children; used with a Parent, Guardian or Teacher, or alone (role "Myself")'],
    ['Languages', 'English, Bahasa Melayu, Chinese'],
    ['Primary screen', 'Laptop (1366 x 768); phone layout is secondary'],
    ['Method', 'Structure read from the app\'s own data. Screens captured from the running build in English. Diagrams generated from the same data (docs/make_sitemap.py).']]),
  sp(),
  H1('1. Purpose and scope'),
  P('This report describes how a learner, and the adult supporting them, moves through My Safety Island. It covers the information architecture (what exists and how it is grouped), the navigation system (the controls that move people between screens) and the places where navigation could be clearer. Figure 1 shows the whole structure on one page. Figures 2 to 8 show the main screens. Figures 9 to 13 show one module each.'),
  H1('2. Information architecture'),
  P('The app has five modules. Each module holds two to four lessons, and each lesson is a short sequence of pages. A page is either a learn page (look, read, listen), a game (the child answers) or a tool (a calming or skill practice). The structure is four levels deep: Home, Contents, Module, then the lesson pages.'),
  table([3300, 1400, 1400, 3646], ['Module', 'Lessons', 'Pages', 'Games and tools'], [
    ...M.map(m => [`${m[0]}. ${m[1]}`, m[2].length, m[2].reduce((x, l) => x + pages(l), 0), m[2].reduce((x, l) => x + practise(l), 0)]),
    ['Total', totL, totP, totG]]),
  sp(),
  P([R('Two lessons are gated. ', { bold: true }), R('Lessons 4-2 (Changes for Boys) and 4-3 (Changes for Girls) open "with parent" by default. A parent can set any topic to show, with parent, or hide. The learner role "Myself" opens them directly, and the topic for the other gender can be hidden.')]),
  P('The whole map is in Figure 1 on the next page. Module-level detail, with every page in order, is in section 5.')
]);

// ---------- Section 2: overview map (landscape) ----------
sec(landscape, [
  H1('3. Overview map'),
  ...fig(FG('sitemap-overview.png'), 960, 430, 'Hierarchy of the whole app. Home leads to Setup, Contents and Parent Portal. Contents leads to five modules and sixteen lessons. Lesson and page counts come from the app data.'),
  P('How to read it: boxes in the middle are the learner path. The left branch is the one-off setup. The right branch is the adult area. Colour marks the module. "To practise" counts pages that ask the child to answer or do something.', { r: { size: 20, color: MUTED } })
]);

// ---------- Section 3: navigation system (portrait) ----------
const S = 640, SH = 360;
sec(portrait, [
  H1('4. Navigation system'),
  H2('4.1 Global controls'),
  P('Four controls are in the same place on every page. A learner who learns where they are does not need to look for them again.'),
  table([2600, 2300, 4846], ['Control', 'Where', 'What it does'], [
    ['Sidebar: Home, Contents, Parent Portal', 'Left (wide screens)', 'Jumps to the three top-level places from anywhere.'],
    ['Back', 'Top left', 'Goes up one level (page to module menu, menu to Contents).'],
    ['Language menu', 'Top right', 'Switches English, Bahasa Melayu or Chinese at once.'],
    ['Lesson position', 'Bottom left, lessons only', 'Shows "Lesson n of N" with dots for the current topic.'],
    ['Calm button', 'Bottom right, lessons only', 'Opens a breathing screen. It is outside the lesson order and can be closed with Escape.']]),
  sp(),
  H2('4.2 Entry: setup, Home and Contents'),
  P('On the first visit a setup screen asks the language and who is setting up the app (Figure 2). After that, Home offers one large Start button and a row of topic shortcuts (Figure 3). Start leads to Contents (Figure 4). Home and Contents therefore give two routes to the same five modules.'),
  ...fig(FF('s0_setup.png'), S, SH, 'First-visit setup: language, then who is setting this up (Parent, Guardian, Teacher, Myself).'),
  ...fig(FF('s1_welcome.png'), S, SH, 'Home: one Start button and a "Choose a topic" row that opens a module directly.'),
  ...fig(FF('s2_contents.png'), S, SH, 'Contents: the five modules, one card each, with the sidebar and language menu.'),
  H2('4.3 Module menu and lesson pages'),
  P('A module opens a menu of its lessons (Figure 5). A lesson opens its first page. Inside a lesson the learner sees one idea at a time, with a Next button and a position strip (Figure 6). The title, picture and text stay in the same arrangement from page to page, and each text card has a speaker button.'),
  ...fig(FF('s3_module.png'), S, SH, 'Module menu for My Feelings: four lessons shown with the names the learner sees.'),
  ...fig(FF('s4_lesson.png'), S, SH, 'A lesson page: Back, language menu, Next, "Lesson 1 of 4" strip (bottom left) and Calm button (bottom right).'),
  H2('4.4 Games'),
  P('Games follow the same pattern as lessons so they feel familiar. Nothing advances by itself: the child presses Next person, Next level or Next. A wrong answer shows a calm "Try again" banner and a short explanation, never a failure screen. After repeated wrong tries the right choice is highlighted. The relationship game (Figure 7) rises from two circles to all five across three levels.'),
  ...fig(FF('s5_game.png'), S, SH, 'My Circles practice: tap a circle for the person shown. Level 1 of 3 uses two circles.'),
  H2('4.5 Parent Portal'),
  P('The Parent Portal (Figure 8) is the adult area: Learning Report, Parent Handbook, Topics (show, with parent or hide), Voice, My photos and Feedback. It also holds "Who is using this app?" and the Comfort and routine settings, such as larger text, softer colours and a confirm step before answers count. A password is needed to switch to the Parent, Guardian or Teacher role.'),
  ...fig(FF('s6_portal.png'), S, SH, 'Parent Portal: six tiles, the user role, and Comfort and routine settings.')
]);

// ---------- Module sections ----------
M.forEach((m, mi) => {
  const [n, title, lessons] = m, f = FG(`sitemap-module-${n}.png`), im = png(f), tall = im.h / im.w > 0.62;
  const props = tall ? portrait : landscape, W = tall ? portraitW : landW;
  const kids = [
    ...(mi === 0 ? [H1('5. Module views')] : []),
    H2(`5.${n} Module ${n}: ${title}`),
    P(`Module ${n} has ${lessons.length} lessons and ${lessons.reduce((x, l) => x + pages(l), 0)} pages. Figure ${figN + 1} lists every page in the order the learner sees it. Yellow pages are games, green pages are tools, grey pages are learn pages.`),
    ...fig(f, tall ? 640 : 960, tall ? 560 : 330, `Module ${n}, ${title}: lessons and pages in order.`)];
  const cw = tall ? [900, 3400, 1100, 1700, 2646] : [1100, 5200, 1400, 2200, 4778];
  kids.push(table(cw, ['Lesson', 'Name shown to the learner', 'Pages', 'Practice', 'Access'], lessons.map(l => [l[0], l[1], pages(l), kinds(l), l[2] ? 'With parent by default' : 'Open'])));
  sec(props, kids);
});

// ---------- Final section ----------
sec(portrait, [
  H1('6. Navigation principles in this build'),
  B([R('Predictable. ', { bold: true }), R('Global controls never move. Lessons always run in the same order. The same Next and Back pattern is used in lessons and games.')]),
  B([R('Calm by default. ', { bold: true }), R('No pop-up interrupts a lesson. Wrong answers are explained, not punished, and the right choice is shown after repeated tries.')]),
  B([R('Learner in control. ', { bold: true }), R('Pages and games advance only when the child presses a button. The Calm button is always available.')]),
  B([R('Adult in control of access. ', { bold: true }), R('The adult sets who uses the app, which sensitive topics show, and comfort settings, in one place.')]),
  B([R('Large targets. ', { bold: true }), R('Tap targets are 48 px or larger on laptop, checked on every page at 1366 x 768.')]),
  H1('7. Findings and open issues'),
  P('These are my own assessment from reading the build, not user-test results.', { r: { italics: true, color: MUTED } }),
  table([600, 3300, 5846], ['#', 'Finding', 'Why it matters and what to try'], [
    ['1', 'No breadcrumb', 'Position is shown only inside a topic ("Lesson n of N"). On pages and games the learner sees Back but not where Back leads. Try a short "Feelings > Name the Feeling" line.'],
    ['2', 'Two routes to modules', 'Home offers both Start (to Contents) and a topic row. Both reach the same modules. Decide which is primary and describe the other as a shortcut.'],
    ['3', 'Four levels to a game', 'Home, Contents, Module menu, then the game. Games are the deepest screens. Consider a "Practice" link from the lesson menu.'],
    ['4', 'No global voice control', 'Pages read aloud automatically and each card has a speaker. There is no global Listen or Stop bar and no setting to turn auto-read off.'],
    ['5', 'Phone navigation is less tested', 'The sidebar becomes a bottom bar on narrow screens. Laptop is the tested view; phone needs a real-device pass.'],
    ['6', 'Lesson names differ from internal titles', 'The learner sees short names such as "Name the Feeling". Keep documents and parent materials on the same names to avoid confusion.'],
    ['7', 'Malay and Chinese voices', 'Some laptops have no Malay or Chinese voice. The portal warns the adult, but the learner hears nothing in that case.']]),
  sp(),
  H1('8. Suggested next steps'),
  B('Test with two or three autistic learners and their carers, watching for moments of looking for Back, Next or Calm.'),
  B('Add the breadcrumb and a Practice entry (findings 1 and 3), then re-check the map.'),
  B('Add a global Listen and Stop control and an auto-read switch (finding 4).'),
  B('Run the phone pass on real devices and update Figures 1 and 9 to 13 if the structure changes.'),
  sp(),
  P('Regenerating the figures: run docs/make_sitemap.py for the diagrams. The screenshots were captured from the build at 1366 x 768 in English.', { r: { size: 18, color: MUTED } })
]);

const doc = new Document({
  creator: 'My Safety Island project', title: 'My Safety Island: Navigation Design Report',
  styles: { default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 64, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 32, bold: true, color: INK }, paragraph: { spacing: { before: 320, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 25, bold: true, color: ACC }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } }] },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(D, 'Navigation-Design-Report.docx'), b); console.log('written', b.length, 'figures', figN); });
