// Renders the still cards (title, expert placeholder, flow slides, findings, close) as 1920x1080 PNGs.
// Usage (app served on :8123): node docs/montage/render-cards.js
const path = require('path');
const { chromium } = require('playwright');
const URL = process.env.MSI_URL || 'http://localhost:8123/test-mini13.html';
const DIR = path.join(__dirname, 'cards');

const FLOWS = [
  ['T1', 'First-run parent setup', 'Data-driven'],
  ['T2', 'Traffic Light + "Green, Yellow or Red?"', 'Both'],
  ['T3', 'Calm Down Tools: Deep Breathing', 'Event-driven'],
  ['T4', 'My Circles practice game', 'Both'],
  ['T5', 'Topic set to "With parent" → password', 'Both'],
  ['T6', 'Learning Report: what needs practice', 'Data-driven'],
  ['T7', 'Record your own voice', 'Both']
];

(async () => {
  const b = await chromium.launch();
  // device screenshots of the Home screen for the title card
  for (const [name, w, h] of [['laptop', 1366, 768], ['tablet', 820, 1180], ['phone', 390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => {
      if (!localStorage.getItem('msiProfile')) localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
    });
    const p = await ctx.newPage();
    await p.goto(URL); await p.waitForTimeout(1500);
    await p.evaluate(() => showPage('welcome')); await p.waitForTimeout(800);
    await p.screenshot({ path: path.join(DIR, 'dev-' + name + '.png') });
    await ctx.close();
  }
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  const p = await ctx.newPage();
  await p.goto('file://' + path.join(DIR, 'cards.html')); await p.waitForTimeout(600);
  const shot = async (id, file, flow) => { await p.evaluate(([i, f]) => showCard(i, f), [id, flow]); await p.waitForTimeout(400); await p.screenshot({ path: path.join(DIR, file) }); };
  await shot('title', 'C01-title.png');
  await shot('expert', 'C12-expert.png');
  for (let i = 0; i < FLOWS.length; i++) {
    const [t, name, type] = FLOWS[i];
    await shot('flow', 'C12-flow-' + t + '.png', { t, name, type: type, img: '../../flow-' + t + '.png' });
  }
  await shot('findings', 'C12-findings.png');
  await shot('close', 'C13-close.png');
  await b.close();
  console.log('cards rendered');
})();
