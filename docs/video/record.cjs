// Records one phone-sized clip per scene of docs/video/script.md.
// Files are served straight from app/ (no server needed). Run:
//   cd tests && node ../docs/video/record.cjs [sceneNumber...]
// Output: docs/video/clips/NN-name.webm + offsets.json (seconds to trim from each clip's start).
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve('node_modules/playwright'));
const APP_URL = 'http://msi.localhost/test-mini13.html';
const APP = path.resolve(__dirname, '../../app');
async function serveApp(ctx) {
  await ctx.route('http://msi.localhost/**', (r) => {
    const f = path.join(APP, decodeURIComponent(new URL(r.request().url()).pathname));
    return f.startsWith(APP) && fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
  });
}
const OUT = path.resolve(__dirname, 'clips');
const VP = { width: 1440, height: 810 }, SCALE = 1; // desktop view
const PASS = 'island2026'; // demo-only password, lives in the throwaway recording profile

// a soft tap ripple, because headless Chromium draws no cursor
const TAP_CSS = `.__tap{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(46,112,140,.35);
  border:3px solid rgba(46,112,140,.85);pointer-events:none;z-index:2147483647;animation:__tp .7s ease-out forwards}
  @keyframes __tp{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.5);opacity:0}}`;

async function seedState(browser) {
  const ctx = await browser.newContext({ viewport: VP });
  await serveApp(ctx);
  const p = await ctx.newPage();
  await p.goto(APP_URL, { waitUntil: 'domcontentloaded', timeout: 30000 }); await p.waitForTimeout(1200);
  await p.evaluate(async (pass) => {
    localStorage.clear();
    localStorage.setItem('msiProfile', JSON.stringify({ role: 'user', child: 'boy', voice: 'male', hideOpp: true, setupDone: true, lang: 'en' }));
    await msiPwSet(pass);
    localStorage.setItem('msi_watched', JSON.stringify({ '2-3-match': 1, '2-4-pick': 1, '2-1-sort': 1, '3-1-face': 1, '3-5-calm': 1 }));
  }, PASS);
  await p.reload(); await p.waitForTimeout(600);
  // walk the real pages of finished topics so the report counts them, then add believable time and quiz numbers
  const done = ['1-1', '2-1', '2-2', '2-3', '3-1', '3-2', '3-3', '5-1', '5-2'];
  await p.evaluate(async (done) => {
    for (const sub of done) {
      for (const pg of (msiSubPages[sub] || [])) { showPage(pg.replace(/Page(\d*)$/, '$1')); await new Promise((r) => setTimeout(r, 30)); }
      msiTaskDone(sub);
    }
    showPage('welcome');
  }, done);
  await p.waitForTimeout(300);
  await p.evaluate((done) => {
    const P = JSON.parse(localStorage.getItem('msiProgress'));
    const day = (n) => { const d = new Date(Date.now() - n * 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    P.days = {}; [0, 1, 3, 4, 6].forEach((n, i) => { P.days[day(n)] = (9 + i * 3) * 60000; });
    done.forEach((s, i) => { if (P.subs[s]) { P.subs[s].ms = (4 + (i % 4) * 2) * 60000; P.subs[s].last = Date.now() - (i % 5) * 864e5; } });
    P.quiz = { 'g:2-3-match': { a: 24, c: 20 }, 'g:2-4-pick': { a: 18, c: 13 }, 'g:3-1-face': { a: 20, c: 16 }, 'g:5-1-people': { a: 12, c: 9 }, 'g:2-1-sort': { a: 16, c: 13 } };
    P.miss = { 'g:2-3-match': { '2.2 hug stranger.jpg': 3, '2.2 hush.jpg': 2 }, 'g:2-4-pick': { '2.4 tell mom.jpg': 2 }, 'g:3-1-face': { '3.1 angry 2.jpg': 2 } };
    localStorage.setItem('msiProgress', JSON.stringify(P));
  }, done);
  const state = await ctx.storageState();
  await ctx.close();
  return state;
}

function helpers(p) {
  const pause = (ms) => p.waitForTimeout(ms);
  async function tap(target, hold = 550) {
    const loc = typeof target === 'string' ? p.locator(target).first() : target;
    // centre it so the fixed bottom nav never covers the target
    await loc.evaluate((e) => { const r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 110) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    await pause(500);
    const b = await loc.boundingBox();
    if (!b) throw new Error('not visible: ' + target);
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.className = '__tap'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 800); }, [x, y]);
    await pause(180);
    await p.mouse.click(x, y);
    await pause(hold);
  }
  async function scroll(dy, steps = 30) { for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, dy / steps); await pause(28); } }
  return { pause, tap, scroll };
}

// Each scene: setup (not kept) then act (kept). The clip is trimmed to start at act.
const scenes = {
  '02-home': {
    setup: async (p) => { await p.evaluate(() => showPage('welcome')); },
    act: async (p, { pause, tap, scroll }) => {
      await pause(3200); await tap('#startBtn', 2000);
      await p.mouse.move(VP.width / 2, VP.height / 2); await scroll(400); await pause(2500); await scroll(-400); await pause(3000);
    },
  },
  '03-lesson': {
    setup: async (p) => { await p.evaluate(() => showPage('greenLight')); },
    act: async (p, { pause, tap }) => {
      await pause(1500);
      const spk = p.locator('#greenLightPage button[aria-label*="ead" i], #greenLightPage .speaker-btn, #greenLightPage button:has-text("🔊")').first();
      if (await spk.count()) await tap(spk, 4500); else await pause(4500);
      await p.evaluate(() => showPage('yellowLight')); await pause(5500);
      await p.evaluate(() => showPage('redLight')); await pause(6500);
    },
  },
  '04-game': {
    // "Green, Yellow or Red?" at Stage 0 with the Errorless preset: the right answer glows with a "Tap here" badge
    setup: async (p) => { await p.evaluate(() => { msiUxPreset('errorless'); msiGames.open('2-1-sort'); }); },
    act: async (p, { pause, tap }) => {
      const answer = async () => {
        const t = p.locator('#gamePlayHost .g-prompt-target').first();
        if (await t.count()) await tap(t, 2200); else await pause(1500);
        const next = p.locator('#gamePlayHost button:has-text("Next")').first();
        if (await next.isVisible().catch(() => false)) await tap(next, 1200);
      };
      await pause(2500); await answer(); await answer();
      await p.evaluate(() => msiIdleShowNow()); await pause(4500); // gentle idle hint: blur + "Tap here"
      await answer();
    },
  },
  '05-emotions': {
    setup: async (p) => { await p.evaluate(() => showPage('emotionMatch')); },
    act: async (p, { pause, tap }) => {
      await pause(1500);
      for (const n of [1, 4, 2]) await tap(`#emotionMatchPage img[src$="happy ${n}.jpg"]`, 900);
      await pause(800);
      await tap('#calmBtn', 5500);
    },
  },
  '06-parent': {
    setup: async (p) => { await p.evaluate(() => showPage('contents')); },
    act: async (p, { pause, tap, scroll }) => {
      await pause(1000);
      await tap(p.getByText('Parent Portal', { exact: true }).filter({ visible: true }).first(), 900);
      await p.locator('#enterPassword').pressSequentially(PASS, { delay: 70 }); await pause(300);
      await tap('#verifyPasswordBtn', 1800);
      await p.evaluate(() => showPage('parentTopics')); await pause(1200);
      await p.mouse.move(VP.width / 2, VP.height / 2); await scroll(450); await pause(1800);
      await p.evaluate(() => showPage('progressReport')); await pause(1800);
      await scroll(500); await pause(2000); await scroll(400); await pause(1500);
      await p.evaluate(() => showPage('parentPortal')); await pause(600);
      const ft = p.locator('label[for="focusToggle"]');
      if (await ft.count()) { await ft.scrollIntoViewIfNeeded(); await pause(800); await tap(ft, 1800); }
      await p.evaluate(() => showPage('parentVoice')); await pause(1500); await scroll(500); await pause(2000);
    },
  },
  '07-language': {
    setup: async (p) => { await p.evaluate(() => showPage('welcome')); },
    act: async (p, { pause, tap }) => {
      await pause(1500);
      await tap('#langBtn', 800); await tap('.lang-option[data-lang="my"]', 2200);
      await tap('#langBtn', 800); await tap('.lang-option[data-lang="zh"]', 2200);
      await tap('#langBtn', 800); await tap('.lang-option[data-lang="en"]', 1500);
    },
  },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const want = process.argv.slice(2);
  const browser = await chromium.launch();
  const state = await seedState(browser);
  const offsetsFile = path.join(OUT, 'offsets.json');
  const offsets = fs.existsSync(offsetsFile) ? JSON.parse(fs.readFileSync(offsetsFile, 'utf8')) : {};
  for (const [name, sc] of Object.entries(scenes)) {
    if (want.length && !want.some((w) => name.startsWith(w.padStart(2, '0')))) continue;
    const ctx = await browser.newContext({ viewport: VP, deviceScaleFactor: SCALE, storageState: state,
      recordVideo: { dir: OUT, size: { width: VP.width * SCALE, height: VP.height * SCALE } } });
    await serveApp(ctx);
    await ctx.addInitScript((css) => { addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }); }, TAP_CSS);
    const p = await ctx.newPage(); p.setDefaultTimeout(5000);
    const t0 = Date.now();
    p.on('pageerror', (e) => console.log(`  [${name}] page error: ${e.message}`));
    await p.goto(APP_URL, { waitUntil: 'domcontentloaded', timeout: 30000 }); await p.waitForTimeout(1500);
    await sc.setup(p); await p.waitForTimeout(700);
    const start = (Date.now() - t0) / 1000;
    try { await sc.act(p, helpers(p)); } catch (e) { console.log(`  [${name}] FAILED: ${e.message.split('\n')[0]}`); }
    const len = (Date.now() - t0) / 1000 - start;
    const vid = p.video();
    await ctx.close();
    const dest = path.join(OUT, name + '.webm');
    if (fs.existsSync(dest)) fs.unlinkSync(dest);
    await vid.saveAs(dest); await vid.delete();
    offsets[name] = { start: +start.toFixed(2), length: +len.toFixed(2) };
    console.log(`✓ ${name}  start ${start.toFixed(1)}s  length ${len.toFixed(1)}s`);
  }
  fs.writeFileSync(offsetsFile, JSON.stringify(offsets, null, 2));
  await browser.close();
})();
