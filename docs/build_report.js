// Builds docs/Navigation-Design-Report-Large-Print.docx: 16:9 pages, large type, one idea per page, for presenting.
// Needs docx (npm). Run: NODE_PATH=<node_modules> node docs/build_report.js
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType, WidthType,
  ShadingType, PageOrientation, Footer, PageNumber, LevelFormat, BorderStyle, HeadingLevel } = require('docx');
const D = __dirname, M = JSON.parse(fs.readFileSync(path.join(D, 'fig/data.json'), 'utf8'));
const FONT = 'Arial', INK = '111827', MUTED = '374151', ACC = '2F3F9E';
// 16:9 page, 13.33 x 7.5 in. docx-js swaps width/height for landscape, so pass them portrait-style.
const PAGE_W = 19200, PAGE_H = 10800, MX = 864, MY = 720, CW = PAGE_W - 2 * MX;
const PX = CW / 15; // content width in px (96 dpi)

const png = f => { const b = fs.readFileSync(f); return { b, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
const T = (t, o = {}) => new TextRun({ text: t, font: FONT, size: 48, color: INK, ...o });
const P = (t, o = {}) => new Paragraph({ spacing: { after: 200, line: 312 }, ...o.p, children: Array.isArray(t) ? t : [T(t, o.r)] });
const B = t => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 240, line: 312 }, children: [T(t)] });
let first = true, figN = 0;
const H1 = t => { const p = new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !first, children: [new TextRun(t)] }); first = false; return p; };
function img(file, maxW, maxH, alt) {
  const im = png(file); let w = maxW, h = w * im.h / im.w; if (h > maxH) { h = maxH; w = h * im.w / im.h; }
  figN++;
  return { run: new ImageRun({ type: 'png', data: im.b, transformation: { width: Math.round(w), height: Math.round(h) }, altText: { title: 'Figure ' + figN, description: alt, name: 'fig' + figN } }), n: figN };
}
const cap = (n, t) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 0 }, children: [T('Figure ' + n + '. ', { size: 34, bold: true }), T(t, { size: 34, color: MUTED })] });
function figure(file, maxH, caption, alt) {
  const i = img(file, PX, maxH, alt);
  return [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, keepNext: true, children: [i.run] }), cap(i.n, caption)];
}
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, noB = { top: none, bottom: none, left: none, right: none };
// text on the left, screenshot on the right
function split(textParas, file, alt, caption) {
  const i = img(file, 640, 360, alt), L = 7100, R = CW - L;
  return [new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [L, R], rows: [new TableRow({ children: [
    new TableCell({ width: { size: L, type: WidthType.DXA }, borders: noB, margins: { right: 300 }, children: textParas }),
    new TableCell({ width: { size: R, type: WidthType.DXA }, borders: noB, children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [i.run] }), cap(i.n, caption)] })] })] })];
}
const bd = { style: BorderStyle.SINGLE, size: 6, color: '9CA3AF' }, bds = { top: bd, bottom: bd, left: bd, right: bd };
const cell = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: bds, margins: { top: 120, bottom: 120, left: 160, right: 160 },
  shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
  children: [new Paragraph({ spacing: { after: 0 }, alignment: o.right ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [T(String(t), { size: 40, bold: !!o.bold })] })] });
function table(widths, head, rows, rightFrom = 99) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows: [
    new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { bold: true, fill: 'E5E7EB', right: i >= rightFrom })) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { right: i >= rightFrom, bold: r[0] === 'Total' })) }))] });
}
const pages = l => l[3].length;
const totL = M.reduce((a, m) => a + m[2].length, 0), totP = M.reduce((a, m) => a + m[2].reduce((x, l) => x + pages(l), 0), 0);
const FG = f => path.join(D, f), FF = f => path.join(D, 'fig', f);
const PARTS = { 1: [[0, 1]], 2: [[0, 1], [2, 3]], 3: [[0], [1, 2, 3]], 4: [[0], [1], [2, 3]], 5: [[0, 1]] };

const kids = [];
// 1 title
kids.push(new Paragraph({ spacing: { before: 1500, after: 160 }, children: [T('NAVIGATION DESIGN REPORT', { size: 40, bold: true, color: ACC })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('My Safety Island')] }),
  P('How children and their adults get around an app that teaches autistic children about body safety, feelings, growing up and relationships.', { r: { size: 52, color: MUTED }, p: { spacing: { after: 400, line: 312 } } }),
  P('Version of 18 November 2026', { r: { size: 40, color: MUTED } }));
first = false; // the title page needs no break before it; every later H1 gets one
// 2 structure
kids.push(H1('Five modules, sixteen lessons, sixty pages'),
  table([9000, 3736, 4736], ['Module', 'Lessons', 'Pages'], [...M.map(m => [`${m[0]}. ${m[1]}`, m[2].length, m[2].reduce((x, l) => x + pages(l), 0)]), ['Total', totL, totP]], 1),
  P('Four levels deep: Home, Contents, module menu, lesson pages.', { r: { size: 44 }, p: { spacing: { before: 280, after: 0 } } }));
// 3 overview
kids.push(H1('The whole app on one page'), ...figure(FG('sitemap-simple.png'), 440, 'Home leads to Setup, Contents and Parent Portal. Contents leads to five modules.', 'Hierarchy map: Home, then Setup, Contents and Parent Portal, then five coloured module boxes with lesson and page counts.'));
// 4 controls
kids.push(H1('Controls stay where they are'), ...split([
  B('Back: top left, goes up one level'), B('Language: top right'), B('Home, Contents, Parent Portal: sidebar'), B('Lesson n of N: bottom left'), B('Calm button: bottom right')],
  FF('s4_lesson.png'), 'A lesson page with Back, language menu, Next button, lesson position strip and Calm button.', 'A lesson page.'));
// 5 games
kids.push(H1('Games never rush or punish'), ...split([
  B('The child presses Next. Nothing moves on its own.'), B('A wrong answer gets a calm explanation, never a failure screen.'), B('After repeated tries the right choice is highlighted.'), B('Levels grow from two circles to five.')],
  FF('s5_game.png'), 'The My Circles practice game at level 1: tap one of two circles for the person shown.', 'The circles game, level 1.'));
// 6 portal
kids.push(H1('The Parent Portal is for the adult'), ...split([
  B('Learning Report and Parent Handbook'), B('Topics: show, with parent, hide'), B('Voice and My photos'), B('Who is using this app'), B('Comfort and routine: larger text, softer colours, confirm step')],
  FF('s6_portal.png'), 'Parent Portal with six tiles, the user role and comfort settings.', 'The Parent Portal.'));
// modules
M.forEach(m => {
  const [n, title, lessons] = m, parts = PARTS[n];
  parts.forEach((idx, i) => {
    const suffix = parts.length === 1 ? '' : 'abc'[i];
    const head = `Module ${n}: ${title}` + (parts.length === 1 ? '' : ` (${i + 1} of ${parts.length})`);
    kids.push(H1(head), ...figure(FG(`sitemap-module-${n}${suffix}.png`), 450, 'Lessons and their pages in order. Yellow is a game, green is a tool.',
      `Module ${n} map: ${idx.map(j => lessons[j][1]).join(', ')}, each with its pages in order.`));
  });
});
// findings
kids.push(H1('Where finding the way could be easier'),
  table([5200, CW - 5200], ['Finding', 'What it means'], [
    ['No breadcrumb', 'Position shows only inside a topic. Games and pages show Back but not where it leads.'],
    ['Two routes to modules', 'Home has Start and a topic row. Both reach the same five modules.'],
    ['Games sit deepest', 'Home, Contents, module menu, then the game.'],
    ['No global voice control', 'Pages read aloud on their own. There is no Listen or Stop bar and no switch to turn auto-read off.']]),
  P('My own assessment from reading the build, not user-test results.', { r: { size: 36, color: MUTED }, p: { spacing: { before: 240, after: 0 } } }));
// next steps
kids.push(H1('Next steps'),
  B('Watch two or three autistic learners and their carers use the app. Note when they hunt for Back, Next or Calm.'),
  B('Add a breadcrumb and a Practice entry in the lesson menu.'),
  B('Add a Listen and Stop control and an auto-read switch.'),
  B('Test the phone layout on real devices.'));

const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 32, color: MUTED })] })] });
const doc = new Document({
  creator: 'My Safety Island project', title: 'My Safety Island: Navigation Design Report',
  styles: { default: { document: { run: { font: FONT, size: 48 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 136, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 76, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 280 }, keepNext: true, outlineLevel: 0 } }] },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{ properties: { page: { size: { width: PAGE_H, height: PAGE_W, orientation: PageOrientation.LANDSCAPE }, margin: { top: MY, bottom: MY, left: MX, right: MX } } }, footers: { default: footer }, children: kids }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(D, 'Navigation-Design-Report-Large-Print.docx'), b); console.log('written', b.length, 'figures', figN); });
