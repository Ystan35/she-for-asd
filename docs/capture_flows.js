// Retakes the screenshots used by docs/make_flows.py (docs/fig/flows/<code>.png) by clicking through the real app.
// Each task is walked through with real taps where the app allows it, so a broken route fails here (checklist B5).
// Usage: serve the app first (cd app && python3 -m http.server 8123), then
//   node docs/capture_flows.js          (all tasks)
//   node docs/capture_flows.js T2 T5    (only these tasks)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const URL = process.env.MSI_URL || 'http://localhost:8123/test-mini13.html';
const OUT = path.join(__dirname, 'fig', 'flows');
const W = 1366, H = 768;
const wait = (p, ms) => p.waitForTimeout(ms);
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const log = [];
function note(code, msg) { log.push(code + ': ' + msg); console.log('  ' + code + ': ' + msg); }

async function snap(p, code, { full = false } = {}) {
  await wait(p, 450);
  await p.screenshot({ path: path.join(OUT, code + '.png'), fullPage: full });
  console.log('  saved', code);
}
async function click(p, target, post = 700) {
  const loc = typeof target === 'string' ? vis(p, target) : target;
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  await loc.click({ timeout: 6000 });
  await wait(p, post);
}

// Lesson progress with some wrong answers, so the Learning Report has something to show.
function demoProgress() {
  const day = 86400000, now = Date.now(), days = {};
  for (let i = 0; i < 9; i++) { const d = new Date(now - i * day * 1.6); days[d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()] = 600000; }
  const SUB = { '1-1': ['bodyPartsPage'], '2-2': ['greenLightPage', 'greenLightPage2', 'yellowLightPage', 'yellowLightPage2', 'redLightPage', 'redLightPage2'],
    '2-3': ['scenarioPage'], '3-1': ['emotionHappyPage', 'emotionMatchPage'], '3-4': ['deepBreathingPage', 'groundingPage'],
    '5-1': ['relationshipCategorisationPage', 'relationshipPracticePage'], '5-2': ['boundariesRulesPage'] };
  const subs = {};
  Object.keys(SUB).forEach((id, i) => { const pages = {}; SUB[id].forEach((pg) => { pages[pg] = 1; }); subs[id] = { pages, ms: (3 + (i * 7) % 9) * 60000, last: now - (i % 6) * day, task: 1 }; });
  return { subs, days,
    quiz: { '2-3': { a: 15, c: 9 }, '3-1': { a: 8, c: 7 }, '5-1': { a: 12, c: 10 }, '5-2': { a: 6, c: 3 } },
    miss: { '2-3': { '2.2 hug too long.jpg': 3, '2.2 yellow hug.jpg': 2, '2.2 pinch.jpg': 1 }, '5-2': { '5.2 shower.jpg': 2, '5.2 reject.jpg': 1 } } };
}

let browser, setupState;
async function newPage(state, { hints = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, permissions: ['microphone'] });
  await ctx.addInitScript(([st, hints]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.clear();
    if (st) Object.keys(st).forEach((k) => localStorage.setItem(k, st[k]));
    if (st && !hints) localStorage.setItem('msiIdleHints', '0'); // no surprise idle hints in the shots
  }, [state || null, hints]);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('   page error:', e.message));
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.goto(URL); await wait(p, 1400);
  return p;
}
const close = (p) => p.context().close();

// The real first-run wizard: Parent, password 1234, Boy, Female voice.
async function wizard(p, shots) {
  if (shots) await snap(p, 'T1-01');
  await click(p, '.sw-grid .sw-opt >> nth=0', 700);
  await p.fill('#swPass', '1234');
  if (shots) {
    await p.fill('#swPass2', '12');
    await click(p, '.sw-opt:has-text("Boy")', 200);
    await click(p, '.sw-opt:has-text("Female")', 200);
    await snap(p, 'T1-02');
    await click(p, '#swStart', 600);
    await snap(p, 'T1-02b');
  }
  await p.fill('#swPass2', '1234');
  if (!shots) { await click(p, '.sw-opt:has-text("Boy")', 200); await click(p, '.sw-opt:has-text("Female")', 200); }
  await click(p, '#swStart', 1500);
}
async function grabState(p) {
  return p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
}
async function home(p) { await p.evaluate(() => { showPage('welcome'); window.scrollTo(0, 0); }); await wait(p, 700); }
async function navTo(p, label) { await click(p, p.locator('nav a, nav button, .side-nav a, .side-nav button, aside a, aside button, [class*="nav"] button, [class*="nav"] a').filter({ hasText: label }).filter({ visible: true }).first(), 900); }

const TASKS = {
  async T1() {
    const p = await newPage(null);
    await wizard(p, true);
    await snap(p, 'T1-03');
    const go = p.locator('button').filter({ hasText: /Start learning/i }).filter({ visible: true }).first();
    if (await go.count()) { await click(p, go, 600); await snap(p, 'T1-04'); } else note('T1-03', 'no "Start learning" button found');
    setupState = await grabState(p);
    await close(p);
  },

  async T2() {
    const p = await newPage(setupState);
    await home(p);
    await snap(p, 'T2-01');
    await snap(p, 'G-01');
    await navTo(p, 'Contents'); await snap(p, 'T2-02');
    await click(p, '.menu-card[data-module="2"]', 900); await snap(p, 'T2-03');
    await click(p, p.locator('#subModuleList .submenu-card').filter({ hasText: /Traffic Light/i }).first(), 1200);
    await snap(p, 'T2-04');
    // 6 lesson pages, each with a few cards; Next walks the cards, then the pages
    for (let i = 0; i < 40; i++) {
      const pg = await p.evaluate(() => (document.body.innerText.match(/Page (\d) of 6/) || [])[1]);
      if (pg === '6') break;
      const nx = p.locator('button').filter({ hasText: /^\s*Next/ }).filter({ visible: true }).first();
      if (!(await nx.count())) { note('T2-04', 'Next missing at step ' + i); break; }
      await click(p, nx, 450);
    }
    await snap(p, 'T2-05');
    await p.evaluate(() => window.scrollTo(0, 0));
    const crumb = p.locator('header *, nav *, [class*="crumb"] *').filter({ hasText: /^OK and Not OK Touch$/ }).filter({ visible: true }).first();
    if (await crumb.count()) await click(p, crumb, 900);
    if (!(await vis(p, '#subModuleList').count())) { note('T2-05', 'breadcrumb did not return to Module 2; used Contents'); await navTo(p, 'Contents'); await click(p, '.menu-card[data-module="2"]', 900); }
    await click(p, p.locator('#subModuleList .submenu-card').filter({ hasText: /Games/i }).first(), 900);
    await snap(p, 'T2-06');
    await click(p, p.locator('#gamesListPage *:visible, [id*="gamesList"] *:visible').filter({ hasText: /^Green, Yellow or Red\?$/ }).last(), 1500);
    await snap(p, 'T2-07a');
    const got = p.locator('button').filter({ hasText: /Got it/ }).filter({ visible: true }).first();
    if (await got.count()) await click(p, got, 1200);
    await snap(p, 'T2-07');
    const ans = async () => p.evaluate(() => { const c = document.querySelector('#gamePlayPage .sort-card'); return c && c.dataset.answer; });
    const bucket = (b) => p.locator('#gamePlayPage .sort-bucket[data-bucket="' + b + '"]').filter({ visible: true }).first();
    const all = await p.evaluate(() => [...document.querySelectorAll('#gamePlayPage .sort-bucket')].map((b) => b.dataset.bucket));
    let a = await ans();
    if (!a) { note('T2-07', 'no data-answer on the card; buckets ' + all.join(',')); }
    else {
      const wrong = all.find((b) => b !== a);
      await click(p, bucket(wrong), 1600); await snap(p, 'T2-09');
      const wrong2 = all.find((b) => b !== a && b !== wrong) || wrong;
      await click(p, bucket(wrong2), 1800); await snap(p, 'T2-09b');
      for (let r = 0; r < 12; r++) {
        const nx = p.locator('#gamePlayPage button, #feedbackPopup button').filter({ hasText: /Next|Continue|Finish/ }).filter({ visible: true }).first();
        if (await nx.count()) { await click(p, nx, 1300); }
        if (await p.locator('text=/Well done|Great job|All done|You finished|complete/i').filter({ visible: true }).count()) break;
        a = await ans(); if (!a) break;
        if (await bucket(a).count()) { await click(p, bucket(a), 1500); if (r === 0) await snap(p, 'T2-08'); }
      }
      await snap(p, 'T2-10');
    }
    await close(p);
    // idle hint state on a fresh game
    const q = await newPage(setupState, { hints: true });
    await q.evaluate(() => { msiGames.open('2-1-sort'); }); await wait(q, 1500);
    const g2 = q.locator('button').filter({ hasText: /Got it/ }).filter({ visible: true }).first(); if (await g2.count()) await click(q, g2, 900);
    await q.evaluate(() => window.msiIdleShowNow && msiIdleShowNow()); await wait(q, 1800);
    await snap(q, 'T2-11');
    await close(q);
  },

  async T3() {
    const p = await newPage(setupState);
    await navTo(p, 'Contents');
    await click(p, '.menu-card[data-module="3"]', 900); await snap(p, 'T3-01');
    await click(p, p.locator('#subModuleList .submenu-card').filter({ hasText: /Calm Down/i }).first(), 1200);
    await snap(p, 'T3-02');
    await click(p, p.locator('#deepBreathingPage button').filter({ hasText: 'Use my breath' }).first(), 1000);
    await snap(p, 'T3-03');
    const mic = p.locator('#deepBreathingPage button').filter({ hasText: /Start microphone/ }).filter({ visible: true }).first();
    if (await mic.count()) { await click(p, mic, 1500); await snap(p, 'T3-03b'); } else note('T3-03', 'no Start microphone button');
    const bal = vis(p, '#deepBreathingPage .bb-balloon');
    const b = await bal.boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down();
    await wait(p, 2200); await snap(p, 'T3-04');
    await wait(p, 2600); await p.mouse.up(); await wait(p, 600);
    await snap(p, 'T3-05');
    // the floating Calm button opens the same balloon in a dialog
    await p.evaluate(() => openSubModule('1-1')); await wait(p, 900);
    const calm = p.locator('button').filter({ hasText: /^\s*\S*\s*Calm\s*$/ }).filter({ visible: true }).last();
    if (await calm.count()) { await click(p, calm, 1200); await snap(p, 'T3-06');
      const bb = vis(p, '#calmBalloonBtn'); if (await bb.count()) { await click(p, bb, 1000); await snap(p, 'T3-06b'); } else note('T3-06', 'no balloon button in the Calm dialog'); }
    else note('T3-06', 'no Calm button found');
    await close(p);
  },

  async T4() {
    const p = await newPage(setupState);
    await navTo(p, 'Contents');
    await click(p, '.menu-card[data-module="5"]', 900); await snap(p, 'T4-01');
    await click(p, p.locator('#subModuleList .submenu-card').filter({ hasText: /Kinds of People/i }).first(), 1200);
    await snap(p, 'T4-02');
    for (let i = 0; i < 5; i++) await click(p, '#rcNext', 500);
    await wait(p, 800);
    const got = p.locator('#relationshipPracticePage button').filter({ hasText: /Got it/ }).filter({ visible: true }).first();
    await snap(p, 'T4-03');
    const chips = () => p.locator('#rpChips [data-ring]').filter({ visible: true });
    const n = await chips().count();
    let first = true;
    for (let guard = 0; guard < 60; guard++) {
      if (await vis(p, '#rpGo').count()) break;
      if (await vis(p, '#rpNext').count()) { await click(p, '#rpNext', 900); continue; }
      let placed = false;
      for (let k = 0; k < n && !placed; k++) {
        await click(p, chips().nth(k), 900);
        if (await vis(p, '#rpNext').count()) placed = true;
        else if (first) { await snap(p, 'T4-04'); first = false; }
      }
      if (!placed) { note('T4', 'could not place a person'); break; }
    }
    await snap(p, 'T4-05');
    await close(p);
  },

  async T5() {
    const p = await newPage(setupState);
    await navTo(p, 'Parent Portal');
    await snap(p, 'T5-01');
    const pw = vis(p, 'input[type="password"]');
    await pw.fill('9999');
    await click(p, p.locator('button').filter({ hasText: /^\s*(Enter|OK|Unlock)\s*$/ }).filter({ visible: true }).first(), 800);
    await snap(p, 'T5-01b');
    await pw.fill('1234');
    await click(p, p.locator('button').filter({ hasText: /^\s*(Enter|OK|Unlock)\s*$/ }).filter({ visible: true }).first(), 1000);
    await snap(p, 'T5-02');
    await click(p, p.locator('#parentPortal button, #parentPortal a, #parentPortal [role="button"], #parentPortal div').filter({ hasText: /^Topics$/ }).filter({ visible: true }).last(), 1000);
    const g = '#parentTopicsPage button[onclick="msiSetTopic(\'4-2\',\'guided\')"]';
    await p.locator(g).scrollIntoViewIfNeeded();
    await p.evaluate((sel) => window.scrollBy(0, document.querySelector(sel).getBoundingClientRect().top - 330), g);
    await click(p, g, 700);
    await snap(p, 'T5-03');
    await navTo(p, 'Contents');
    await click(p, '.menu-card[data-module="4"]', 900); await p.evaluate(() => window.scrollTo(0, 0)); await snap(p, 'T5-04');
    await click(p, p.locator('#subModuleList .submenu-card').filter({ hasText: /Boys/ }).first(), 1200);
    await snap(p, 'T5-05');
    await vis(p, 'input[type="password"]').fill('1234');
    await click(p, p.locator('button').filter({ hasText: /^\s*(Enter|OK|Unlock)\s*$/ }).filter({ visible: true }).first(), 1500);
    await snap(p, 'T5-07');
    // Hide: the topic is gone from Module 4
    await p.evaluate(() => { msiSetTopic('4-2', 'hide'); showPage('contents'); }); await wait(p, 600);
    await click(p, '.menu-card[data-module="4"]', 900); await p.evaluate(() => window.scrollTo(0, 0)); await snap(p, 'T5-06');
    await close(p);
  },

  async T6() {
    const st = Object.assign({}, setupState, { msiProgress: JSON.stringify(demoProgress()) });
    const e = await newPage(setupState);
    await e.evaluate(() => showPage('progressReport')); await wait(e, 900); await snap(e, 'T6-04'); await close(e);
    const p = await newPage(st);
    await navTo(p, 'Parent Portal');
    await vis(p, 'input[type="password"]').fill('1234');
    await click(p, p.locator('button').filter({ hasText: /^\s*(Enter|OK|Unlock)\s*$/ }).filter({ visible: true }).first(), 1000);
    await snap(p, 'T6-01');
    await click(p, p.locator('#parentPortal button, #parentPortal a, #parentPortal [role="button"], #parentPortal div').filter({ hasText: /^Learning Report$/ }).filter({ visible: true }).last(), 1200);
    await snap(p, 'T6-02');
    await p.evaluate(() => window.scrollBy(0, 560)); // per-topic progress below the summary
    await snap(p, 'T6-03');
    const rs = p.locator('button').filter({ hasText: /Reset/i }).filter({ visible: true }).first();
    if (await rs.count()) { await click(p, rs, 900); await snap(p, 'T6-05'); } else note('T6-05', 'no Reset button on the report');
    await close(p);
  },

  async T7() {
    const p = await newPage(setupState);
    await navTo(p, 'Parent Portal');
    await vis(p, 'input[type="password"]').fill('1234');
    await click(p, p.locator('button').filter({ hasText: /^\s*(Enter|OK|Unlock)\s*$/ }).filter({ visible: true }).first(), 1000);
    await click(p, p.locator('#parentPortal button, #parentPortal a, #parentPortal [role="button"], #parentPortal div').filter({ hasText: /^Voice$/ }).filter({ visible: true }).last(), 1000);
    await snap(p, 'T7-01');
    await p.locator('#vRecMode').scrollIntoViewIfNeeded();
    await p.locator('#vRecMode').click({ force: true }); await wait(p, 900);
    await snap(p, 'T7-02');
    await navTo(p, 'Contents');
    await click(p, '.menu-card[data-module="2"]', 900);
    await click(p, p.locator('#subModuleList .submenu-card').filter({ hasText: /Traffic Light/i }).first(), 1200);
    const sp = p.locator('#greenLightPage button[aria-label="Listen"], #greenLightPage button:has-text("🔊")').filter({ visible: true }).first();
    if (await sp.count()) await click(p, sp, 900); else note('T7-03', 'no speaker button on the lesson');
    await snap(p, 'T7-03');
    await click(p, '#rbRec', 1500); await snap(p, 'T7-04');
    await click(p, '#rbRec', 1200); await snap(p, 'T7-05');
    await close(p);
  },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const want = process.argv.slice(2);
  const names = Object.keys(TASKS);
  if (want.length && !want.includes('T1')) { const p = await newPage(null); await wizard(p, false); setupState = await grabState(p); await close(p); }
  for (const n of names) {
    if (want.length && !want.includes(n)) continue;
    console.log(n);
    try { await TASKS[n](); } catch (e) { process.exitCode = 1; note(n, 'FAILED ' + e.message.split('\n')[0]); }
  }
  await browser.close();
  console.log('\nNotes:\n' + log.join('\n'));
})();
