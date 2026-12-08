// Records the screen-capture shots for the 2-minute montage (landscape, 1366x768 window).
// Usage: serve the app first (cd app && python3 -m http.server 8123), then
//   node docs/montage/record.js            (all shots)
//   node docs/montage/record.js S04 S08    (only these shots)
// Output: docs/montage/raw/<shot>.webm and raw/manifest.json (start offset of the action in each clip).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const URL = process.env.MSI_URL || 'http://localhost:8123/test-mini13.html';
const RAW = path.join(__dirname, 'raw');
const W = 1366, H = 768;
const WATCHED = { '1-2-place': 1, '2-1-types': 1, '2-1-sort': 1, '3-1-face': 1, '3-2-body': 1, '4-1-change': 1, '5-1-people': 1, '5-1-touch': 1, '2-3-match': 1, '2-2-order': 1, '4-1a-hygiene': 1, '1-2-order': 1 };

// ---------- demo progress so the Learning Report has something to show (labelled "demo data" in the video) ----------
function demoProgress() {
  const SUB_PAGES = {
    '1-1': ['bodyPartsPage'], '1-2': ['situationsPage', 'toiletPage', 'showerPage', 'underwearPage', 'discussPage', 'picturePage', 'videoPage'], '1-3': ['privacyHousePage'],
    '2-1': ['typesOfTouchPage'], '2-2': ['greenLightPage', 'greenLightPage2', 'yellowLightPage', 'yellowLightPage2', 'redLightPage', 'redLightPage2'], '2-3': ['scenarioPage'],
    '2-4': ['skillTrainerPage'], '3-1': ['emotionHappyPage', 'emotionMatchPage', 'emotionSadPage', 'emotionSadMatchPage', 'emotionAngryPage', 'emotionAngryMatchPage', 'emotionScaredPage', 'emotionScaredMatchPage'],
    '3-4': ['deepBreathingPage', 'groundingPage'], '5-1': ['relationshipCategorisationPage', 'relationshipPracticePage'], '5-2': ['boundariesRulesPage']
  };
  const day = 86400000, now = Date.now(), subs = {}, days = {};
  Object.keys(SUB_PAGES).forEach((id, i) => {
    const pages = {}; SUB_PAGES[id].forEach((p, j) => { if (id !== '2-4' || j === 0) pages[p] = 1; });
    subs[id] = { pages, ms: (3 + (i * 7) % 9) * 60000, last: now - (i % 6) * day, task: 1 };
  });
  for (let i = 0; i < 9; i++) { const d = new Date(now - i * day * 1.6); days[d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()] = 600000; }
  return {
    subs, days,
    quiz: { '1-2': { a: 14, c: 12 }, '2-3': { a: 15, c: 9 }, '3-1': { a: 8, c: 7 }, '5-1': { a: 12, c: 10 }, '5-2': { a: 6, c: 3 } },
    miss: { '2-3': { '2.2 hug too long.jpg': 3, '2.2 yellow hug.jpg': 2, '2.2 pinch.jpg': 1 }, '5-2': { '5.2 shower.jpg': 2, '5.2 reject.jpg': 1 } }
  };
}

// ---------- helpers ----------
const wait = (p, ms) => p.waitForTimeout(ms);
async function cursor(p) {
  await p.evaluate(() => {
    if (window.__cur) return;
    const c = document.createElement('div');
    c.style.cssText = 'position:fixed;z-index:2147483647;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.6);border:3px solid #1d3b53;box-shadow:0 2px 8px rgba(0,0,0,.35);pointer-events:none;transform:translate(-50%,-50%);left:-60px;top:-60px;transition:left .3s ease,top .3s ease';
    document.documentElement.appendChild(c);
    window.__cur = (x, y) => { c.style.left = x + 'px'; c.style.top = y + 'px'; };
    window.__ripple = (x, y) => {
      const r = document.createElement('div');
      r.style.cssText = 'position:fixed;z-index:2147483646;left:' + x + 'px;top:' + y + 'px;width:22px;height:22px;border-radius:50%;border:3px solid #2b7bb9;transform:translate(-50%,-50%) scale(1);opacity:1;pointer-events:none;transition:transform .5s ease-out,opacity .5s ease-out';
      document.documentElement.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = 'translate(-50%,-50%) scale(3.2)'; r.style.opacity = '0'; });
      setTimeout(() => r.remove(), 600);
    };
  });
}
async function point(p, loc) {
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const b = await loc.boundingBox();
  if (!b) return null;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await cursor(p);
  await p.evaluate(([x, y]) => window.__cur(x, y), [x, y]);
  await wait(p, 320);
  return { x, y };
}
async function tap(p, sel, { post = 650 } = {}) {
  const loc = typeof sel === 'string' ? p.locator(sel).filter({ visible: true }).first() : sel;
  const pt = await point(p, loc);
  if (pt) await p.evaluate(([x, y]) => window.__ripple(x, y), [pt.x, pt.y]);
  await loc.click({ timeout: 5000 });
  await wait(p, post);
}
async function smoothScroll(p, dy, ms) {
  await p.evaluate(([dy, ms]) => new Promise((res) => {
    const y0 = window.scrollY, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms); window.scrollTo(0, y0 + dy * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  }), [dy, ms]);
}

let browser, baseState;
async function newCtx(video, state) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: H }, deviceScaleFactor: 1, permissions: ['camera', 'microphone'],
    recordVideo: video ? { dir: path.join(RAW, 'tmp'), size: { width: W, height: H } } : undefined
  });
  await ctx.addInitScript(([st, w]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    if (st) { localStorage.clear(); Object.keys(st).forEach((k) => localStorage.setItem(k, st[k])); }
    const watched = JSON.parse(localStorage.getItem('msi_watched') || '{}'); Object.assign(watched, w); localStorage.setItem('msi_watched', JSON.stringify(watched));
    const hs = JSON.parse(localStorage.getItem('msiHowSeen') || '{}');
    ['privacy-house', 'stop-sign', 'emotion-mirror'].forEach((k) => { hs['open_' + k] = 1; });
    localStorage.setItem('msiHowSeen', JSON.stringify(hs));
  }, [state || null, WATCHED]);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('   page error:', e.message));
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  return { ctx, p };
}
async function setupWizard(p, typed) {
  await tap(p, '.sw-grid .sw-opt >> nth=0', { post: 600 });
  if (typed) {
    await tap(p, '.sw-lang:has-text("Bahasa Melayu")', { post: 900 });
    await tap(p, '.sw-lang:has-text("中文")', { post: 900 });
    await tap(p, '.sw-lang:has-text("English")', { post: 500 });
  }
  await tap(p, '#swPass', { post: 100 }); await p.keyboard.type('1234', { delay: typed ? 110 : 0 });
  await tap(p, '#swPass2', { post: 100 }); await p.keyboard.type('1234', { delay: typed ? 110 : 0 });
  await tap(p, '.sw-opt:has-text("Boy")', { post: 300 });
  await tap(p, '.sw-opt:has-text("Female")', { post: 400 });
  await tap(p, '#swStart', { post: 1400 });
}
async function makeBaseState() {
  const { ctx, p } = await newCtx(false, null);
  await p.goto(URL); await wait(p, 1200);
  await setupWizard(p, false);
  const st = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  await ctx.close();
  st.msiProgress = JSON.stringify(demoProgress());
  st.msiFocus = '0';
  st.msiIdleHints = '0'; // no surprise hints in the clips; S07a turns them back on
  return st;
}

// ---------- shots ----------
// each shot: open(p) runs before the clip's "action start" mark; act(p) is the part that goes into the video.
const SHOTS = {
  // T1 first-run setup, with the language flip
  S02: { fresh: true, open: async (p) => { await p.goto(URL); await wait(p, 1400); }, act: async (p) => { await setupWizard(p, true); } },

  // Home -> Contents -> a lesson with read-aloud
  S03: {
    open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('welcome')); await wait(p, 500); },
    act: async (p) => {
      await wait(p, 600);
      await tap(p, p.getByText('Contents', { exact: true }).filter({ visible: true }).first(), { post: 900 });
      await tap(p, '.menu-card[data-module="1"]', { post: 900 });
      await tap(p, p.locator('#subModuleList .submenu-card').first(), { post: 900 });
      await wait(p, 1200);
    }
  },

  // T2 judge a touch scene + Privacy House
  S04: {
    open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => openSubModule('2-3')); await wait(p, 900); },
    act: async (p) => {
      const ans = await p.evaluate(() => shuffledScenarios[currentScenarioIndex].answer);
      await tap(p, '#' + ans + 'Option', { post: 2200 });
      await p.evaluate(() => { window.scrollTo(0, 0); openSubModule('1-3'); }); await wait(p, 900);
      for (let n = 0; n < 2; n++) {
        const label = (await p.textContent('#phCard')).toLowerCase();
        await tap(p, '#phCard', { post: 500 });
        if (/eating|reading/.test(label)) { await tap(p, '#phRoom-living', { post: 1500 }); continue; }
        const room = /shower|toilet/.test(label) ? 'bathroom' : 'bedroom';
        await tap(p, '#phDoor-' + room, { post: 500 });
        await tap(p, '#phRoom-' + room, { post: 1600 });
      }
    }
  },

  // NEW camera activities (stand-in until the real-device clips are dropped in)
  S05: {
    open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => openSubModule('2-5')); await wait(p, 900); },
    act: async (p) => {
      await tap(p, '#stopSignPage .howto-replay', { post: 4200 }).catch(() => wait(p, 3000));
      await p.evaluate(() => openSubModule('3-5')); await wait(p, 900);
      await tap(p, p.locator('#emotionMirrorPage .em-face').nth(1), { post: 700 }).catch(() => {});
      await tap(p, '#emotionMirrorPage .howto-replay', { post: 3800 }).catch(() => wait(p, 3000));
    }
  },

  // T3 Balloon Breath (press-and-hold works without a mic) + Calm button
  S06: {
    open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => openSubModule('3-4')); await wait(p, 900); },
    act: async (p) => {
      await tap(p, p.locator('#deepBreathingPage button').filter({ hasText: 'Use my breath' }).first(), { post: 900 });
      const bal = p.locator('.bb-balloon').filter({ visible: true }).first();
      const pt = await point(p, bal);
      await p.mouse.move(pt.x, pt.y); await p.mouse.down();
      await wait(p, 4600);
      await p.mouse.up(); await wait(p, 1600);
    }
  },

  // ASD design rapid cuts
  S07a: { state: { msiIdleHints: '1' }, open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => openSubModule('1-1')); await wait(p, 900); },
          act: async (p) => { await p.evaluate(() => msiIdleShowNow()); await wait(p, 2600); } },
  S07b: { focus: true, open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => openSubModule('2-2')); await wait(p, 1500); },
          act: async (p) => { const nx = p.locator('#greenLightPage button').filter({ hasText: 'Next' }).filter({ visible: true }).first(); await tap(p, nx, { post: 900 }); await tap(p, nx, { post: 900 }); } },
  S07c: { open: async (p) => {
            await p.goto(URL); await wait(p, 800);
            await p.evaluate(() => { const u = JSON.parse(localStorage.getItem('msiUx') || '{}'); Object.assign(u, { gamePreset: 'errorless', promptMode: 'errorless0s', textDensity: 'compact', motorGuard: 'debounce', tierControl: 'stage0' }); localStorage.setItem('msiUx', JSON.stringify(u)); });
            await p.reload(); await wait(p, 1200); await p.evaluate(() => msiGames.showList(1)); await wait(p, 500); },
          act: async (p) => {
            await p.evaluate(() => msiGames.open('1-2-place')); await wait(p, 1500);
            const ans = await p.evaluate(() => { const c = document.querySelector('#gamePlayPage .sort-card'); return c && c.dataset.answer; });
            if (ans) await tap(p, '#gamePlayPage .sort-bucket[data-bucket="' + ans + '"]', { post: 1200 }); else await wait(p, 1500);
          } },
  S07d: { open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => openSubModule('5-1')); await wait(p, 900); },
          act: async (p) => { for (let i = 0; i < 4; i++) await tap(p, '#rcNext', { post: 550 }); await wait(p, 400); } },

  // T5 topic lock: "With parent" -> the child taps it -> password gate
  S08: {
    state: { msiTopics: JSON.stringify({ '4-2': 'show', '4-3': 'hide' }) },
    open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('parentTopics')); await wait(p, 700); },
    act: async (p) => {
      const g = '#parentTopicsPage button[onclick="msiSetTopic(\'4-2\',\'guided\')"]';
      const y = await p.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().top - 330, g);
      await smoothScroll(p, y, 1100); await wait(p, 300);
      await tap(p, g, { post: 900 });
      await p.evaluate(() => { showPage('contents'); window.scrollTo(0, 0); }); await wait(p, 700);
      await tap(p, '.menu-card[data-module="4"]', { post: 900 });
      await tap(p, p.locator('#subModuleList .submenu-card').filter({ hasText: /Boys/ }).first(), { post: 1200 });
      const pw = p.locator('input[type="password"]').filter({ visible: true }).first();
      await tap(p, pw, { post: 100 });
      await p.keyboard.type('1234', { delay: 120 }); await wait(p, 300);
      await tap(p, p.locator('button').filter({ hasText: /^\s*Enter\s*$/ }).filter({ visible: true }).first(), { post: 1600 });
    }
  },

  // T6 Learning Report (demo data)
  S09: {
    open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('progressReport')); await wait(p, 900); },
    act: async (p) => { await wait(p, 1500); await smoothScroll(p, 330, 2200); await wait(p, 1800); await smoothScroll(p, 520, 2000); await wait(p, 900); }
  },

  // T7 Recording Mode: record a line with the parent's voice (fake mic in the recording)
  S10: {
    open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('parentVoice')); await wait(p, 800); },
    act: async (p) => {
      await tap(p, '#vRecMode', { post: 900 });
      await p.evaluate(() => { if (document.getElementById('recBar').style.display === 'none') return; });
      await p.evaluate(() => openSubModule('2-2')); await wait(p, 1200);
      await tap(p, p.locator('#greenLightPage [aria-label="Listen"], #greenLightPage button:has-text("🔊")').filter({ visible: true }).first(), { post: 900 }).catch(() => {});
      await tap(p, '#rbRec', { post: 2200 }).catch((e) => console.log('   rbRec', e.message));
      await tap(p, '#rbRec', { post: 1200 }).catch(() => {});
      await wait(p, 800);
    }
  },

  // Parent Portal quick cuts
  S11a: { open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('parentPortal')); await wait(p, 600);
            await p.evaluate(() => { const h = [...document.querySelectorAll('h3')].find((e) => /Game learning profile/.test(e.textContent)); window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 400); }); await wait(p, 500); },
          act: async (p) => { await smoothScroll(p, 330, 900); await wait(p, 300);
            const pre = p.locator('#parentPortal button, #parentPortalPage button, #parentPortal [role="radio"], #parentPortalPage [role="radio"]').filter({ hasText: /Errorless/ }).filter({ visible: true }).first();
            if (await pre.count()) await tap(p, pre, { post: 900 }); else await wait(p, 900); } },
  S11b: { open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('parentPhotos')); await wait(p, 600); },
          act: async (p) => { await wait(p, 600); await smoothScroll(p, 330, 1300); await wait(p, 500); } },
  S11c: { open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('welcome')); await wait(p, 600); },
          act: async (p) => { await wait(p, 500); await p.evaluate(() => { document.documentElement.setAttribute('data-msi-theme', 'warm'); }); await wait(p, 1300); } },
  S11d: { open: async (p) => { await p.goto(URL); await wait(p, 1200); await p.evaluate(() => showPage('parentFeedback')); await wait(p, 600); },
          act: async (p) => { await tap(p, '#parentFeedbackPage textarea', { post: 100 }); await p.keyboard.type('The breathing balloon really helps!', { delay: 35 }); await wait(p, 500); } }
};

(async () => {
  fs.mkdirSync(path.join(RAW, 'tmp'), { recursive: true });
  const want = process.argv.slice(2);
  const ids = Object.keys(SHOTS).filter((k) => !want.length || want.includes(k));
  browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  baseState = await makeBaseState();
  const manFile = path.join(RAW, 'manifest.json');
  const manifest = fs.existsSync(manFile) ? JSON.parse(fs.readFileSync(manFile, 'utf8')) : {};
  for (const id of ids) {
    const s = SHOTS[id];
    process.stdout.write(id + ' ... ');
    const st = s.fresh ? null : Object.assign({}, baseState, s.focus ? { msiFocus: '1' } : {}, s.state || {});
    const { ctx, p } = await newCtx(true, st);
    const t0 = Date.now();
    try {
      await s.open(p);
      // the app may restore the Parent Portal on reload and ask for the password: close that prompt first
      const cancel = p.locator('#enterPasswordModal button, #enterPasswordModal a').filter({ hasText: 'Cancel' }).filter({ visible: true });
      if (await cancel.count()) { await cancel.first().click(); await wait(p, 400); }
      await cursor(p);
      const start = (Date.now() - t0) / 1000;
      await s.act(p);
      const end = (Date.now() - t0) / 1000;
      await p.screenshot({ path: path.join(RAW, id + '-end.png') });
      const vid = p.video();
      await ctx.close();
      const out = path.join(RAW, id + '.webm');
      fs.renameSync(await vid.path(), out);
      manifest[id] = { start: +start.toFixed(2), end: +end.toFixed(2) };
      console.log('ok', manifest[id]);
    } catch (e) {
      console.log('FAILED', e.message.split('\n')[0]);
      await p.screenshot({ path: path.join(RAW, id + '-fail.png') }).catch(() => {});
      await ctx.close();
    }
  }
  fs.writeFileSync(manFile, JSON.stringify(manifest, null, 2));
  await browser.close();
})();
