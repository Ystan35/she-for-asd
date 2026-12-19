// Test script for My Safety Island. Run:  cd tests && npm install && npx playwright install chromium && npm test
// Part 1: feedback API (app/api/feedback.js) against an in-memory fake of Upstash Redis.
// Part 2: the web app (app/test-mini13.html) in a real browser: data checks, every page in every language, quizzes.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const APP_FILE = path.join(ROOT, 'app', 'test-mini13.html');
// the page plus every local script and stylesheet it links, in order (the code no longer lives inside the HTML)
function appSource() {
  const html = fs.readFileSync(APP_FILE, 'utf8'), dir = path.dirname(APP_FILE);
  const files = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+|[\w-]+\.js)"/g)].map((m) => m[1]);
  return html + '\n' + files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
}
let passed = 0, failed = 0;
const failures = [];

async function test(name, fn) {
  try { await fn(); passed++; console.log('  ✓ ' + name); }
  catch (e) { failed++; failures.push(name + ': ' + e.message); console.log('  ✗ ' + name + '\n      ' + e.message); }
}
function eq(a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || 'not equal') + ': got ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b)); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }

// ---------------------------------------------------------------- Part 1: API
function fakeRedis() {
  const lists = {}, hashes = {}, counters = {};
  const run = (c) => {
    const [cmd, key, ...a] = c;
    switch (cmd) {
      case 'PING': return 'PONG';
      case 'GET': return counters[key] !== undefined ? String(counters[key]) : null;
      case 'INCR': counters[key] = (counters[key] || 0) + 1; return counters[key];
      case 'EXPIRE': return 1;
      case 'LPUSH': (lists[key] = lists[key] || []).unshift(a[0]); return lists[key].length;
      case 'LTRIM': lists[key] = (lists[key] || []).slice(+a[0], +a[1] + 1); return 'OK';
      case 'LRANGE': return (lists[key] || []).slice(+a[0], +a[1] + 1);
      case 'LLEN': return (lists[key] || []).length;
      case 'HSET': (hashes[key] = hashes[key] || {})[a[0]] = a[1]; return 1;
      case 'HDEL': if (hashes[key]) a.forEach((f) => delete hashes[key][f]); return 1;
      case 'HMGET': return a.map((f) => (hashes[key] && Object.prototype.hasOwnProperty.call(hashes[key], f) ? hashes[key][f] : null));
      case 'HGETALL': return Object.entries(hashes[key] || {}).flat();
      default: throw new Error('fake redis: unsupported ' + cmd);
    }
  };
  return http.createServer((req, res) => {
    let d = ''; req.on('data', (c) => d += c);
    req.on('end', () => {
      const out = JSON.parse(d).map((c) => ({ result: run(c) }));
      res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(out));
    });
  });
}

function request(port, method, body, headers) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : (typeof body === 'string' ? body : JSON.stringify(body));
    const r = http.request({ port, method, path: '/api/feedback?limit=200', headers: { 'content-type': 'application/json', ...headers } }, (res) => {
      let t = ''; res.on('data', (c) => t += c);
      res.on('end', () => { let j = {}; try { j = JSON.parse(t); } catch (e) {} resolve({ status: res.statusCode, body: j }); });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

async function apiTests() {
  console.log('\nFeedback API');
  const redis = fakeRedis();
  await new Promise((r) => redis.listen(0, r));
  process.env.KV_REST_API_URL = 'http://127.0.0.1:' + redis.address().port;
  process.env.KV_REST_API_TOKEN = 'x';
  process.env.FEEDBACK_ADMIN_KEY = 'team-secret';
  delete process.env.TELEGRAM_BOT_TOKEN; delete process.env.GMAIL_USER; delete process.env.GMAIL_APP_PASSWORD;
  const handler = require(path.join(ROOT, 'app', 'api', 'feedback.js'));
  const srv = http.createServer((req, res) => {
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
    req.query = Object.fromEntries(new URL(req.url, 'http://x').searchParams);
    handler(req, res).catch((e) => { res.statusCode = 500; res.end(e.message); });
  });
  await new Promise((r) => srv.listen(0, r));
  const port = srv.address().port, team = { 'x-admin-key': 'team-secret' };

  await test('GET without key is 401; wrong key is 401; right key is 200', async () => {
    eq((await request(port, 'GET')).status, 401);
    eq((await request(port, 'GET', undefined, { 'x-admin-key': 'nope' })).status, 401);
    eq((await request(port, 'GET', undefined, team)).status, 200);
  });
  await test('POST with no comment and no rating is 400', async () => {
    eq((await request(port, 'POST', { kind: 'general' })).status, 400);
  });
  await test('POST saves a message and the team can list it', async () => {
    const r = await request(port, 'POST', { kind: 'general', category: 'idea', comment: 'More colours please', lang: 'en', version: 'v1' });
    eq(r.status, 200); ok(r.body.stored, 'stored');
    const list = await request(port, 'GET', undefined, team);
    ok(list.body.items.some((i) => i.comment === 'More colours please'), 'message listed');
  });
  await test('Control characters are stripped, newlines kept, and long text is cut to 2000', async () => {
    await request(port, 'POST', { comment: 'a\u0000b\nc' + 'x'.repeat(3000) });
    const it = (await request(port, 'GET', undefined, team)).body.items.find((i) => i.comment.startsWith('a b\nc'));
    ok(it, 'found'); eq(it.comment.length, 2000);
  });
  await test('Multi-byte UTF-8 characters split across streamed chunks decode cleanly', async () => {
    const payload = Buffer.from(JSON.stringify({ comment: '课程很有用👍😊' }), 'utf8');
    const splitAt = payload.indexOf(Buffer.from('用', 'utf8')) + 1; // split mid-character
    await new Promise((resolve, reject) => {
      const q = http.request({ port, method: 'POST', path: '/api/feedback', headers: { 'content-type': 'application/json' } }, (res) => { res.resume(); res.on('end', resolve); });
      q.on('error', reject);
      q.write(payload.subarray(0, splitAt));
      setTimeout(() => { q.write(payload.subarray(splitAt)); q.end(); }, 15);
    });
    const it = (await request(port, 'GET', undefined, team)).body.items.find((i) => i.comment.includes('课程很有用'));
    ok(it && it.comment === '课程很有用👍😊', 'UTF-8 preserved: ' + (it && it.comment));
  });
  await test('Unknown kind falls back to general; bad rating is ignored', async () => {
    await request(port, 'POST', { kind: 'hack', rating: 'sideways', comment: 'kindcheck' });
    const it = (await request(port, 'GET', undefined, team)).body.items.find((i) => i.comment === 'kindcheck');
    eq(it.kind, 'general'); eq(it.rating, '');
  });
  await test('Filled hidden "website" box is saved but flagged as spam', async () => {
    await request(port, 'POST', { comment: 'spamcheck', website: 'http://spam' });
    const it = (await request(port, 'GET', undefined, team)).body.items.find((i) => i.comment === 'spamcheck');
    eq(it.spam, true);
  });
  await test('Parent email is masked in the team list and canReply is set', async () => {
    await request(port, 'POST', { comment: 'mailcheck', contact: 'ines@example.com' });
    const it = (await request(port, 'GET', undefined, team)).body.items.find((i) => i.comment === 'mailcheck');
    eq(it.contact, 'i***@example.com'); eq(it.canReply, true);
  });
  await test('Multi-address or malformed contact cannot be replied to', async () => {
    await request(port, 'POST', { comment: 'multimail', contact: 'a@x.com,evil@y.com' });
    await request(port, 'POST', { comment: 'badmail', contact: 'a,b@c..com' });
    const items = (await request(port, 'GET', undefined, team)).body.items;
    eq(items.find((i) => i.comment === 'multimail').canReply, false);
    eq(items.find((i) => i.comment === 'badmail').canReply, false);
  });
  await test('Reply: needs team key; fails cleanly when email is not set up', async () => {
    const list = (await request(port, 'GET', undefined, team)).body.items;
    const id = list.find((i) => i.comment === 'mailcheck').id;
    eq((await request(port, 'POST', { action: 'reply', id, message: 'Hi' })).status, 401);
    const r = await request(port, 'POST', { action: 'reply', id, message: 'Hi' }, team);
    eq(r.status, 502); ok(/not set up/i.test(r.body.error), r.body.error);
    eq((await request(port, 'POST', { action: 'reply', id, message: '' }, team)).status, 400);
    eq((await request(port, 'POST', { action: 'reply', id: 'missing', message: 'Hi' }, team)).status, 404);
  });
  await test('Mark as replied and undo', async () => {
    const id = (await request(port, 'GET', undefined, team)).body.items.find((i) => i.comment === 'mailcheck').id;
    eq((await request(port, 'POST', { action: 'replied', id }, team)).status, 200);
    ok((await request(port, 'GET', undefined, team)).body.items.find((i) => i.id === id).repliedAt, 'repliedAt set');
    await request(port, 'POST', { action: 'replied', id, undo: true }, team);
    const after = (await request(port, 'GET', undefined, team)).body.items.find((i) => i.id === id);
    ok(!after.repliedAt && !after.reply, 'repliedAt and reply cleared');
  });
  await test('Setup check reports storage working and email not set up', async () => {
    const r = await request(port, 'GET', undefined, team).then(() => new Promise((res) => {
      http.get({ port, path: '/api/feedback?check=1', headers: team }, (x) => { let t = ''; x.on('data', (c) => t += c); x.on('end', () => res(JSON.parse(t))); });
    }));
    eq(r.storage, true); eq(r.storageMode, 'redis'); eq(r.email, false);
  });
  await test('Missing Redis returns 503 on POST/GET and check reports unconfigured', async () => {
    const prevUrl = process.env.KV_REST_API_URL, prevTok = process.env.KV_REST_API_TOKEN;
    delete process.env.KV_REST_API_URL; delete process.env.KV_REST_API_TOKEN;
    try {
      eq((await request(port, 'POST', { comment: 'no-redis' })).status, 503);
      eq((await request(port, 'GET', undefined, team)).status, 503);
      const chk = await new Promise((res) => {
        http.get({ port, path: '/api/feedback?check=1', headers: team }, (x) => { let t = ''; x.on('data', (c) => t += c); x.on('end', () => res(JSON.parse(t))); });
      });
      eq(chk.storage, false); eq(chk.storageMode, 'unconfigured');
    } finally {
      process.env.KV_REST_API_URL = prevUrl; process.env.KV_REST_API_TOKEN = prevTok;
    }
  });
  await test('Oversized body gets 413 instead of hanging', async () => {
    const t = Date.now();
    const status = await new Promise((resolve) => {
      const q = http.request({ port, method: 'POST', headers: { 'content-type': 'application/json' } }, (res) => { res.resume(); resolve(res.statusCode); });
      q.on('error', () => resolve(0));
      q.write('{"comment":"' + 'a'.repeat(30000) + '"}'); q.end();
    });
    ok(Date.now() - t < 3000, 'took too long');
    eq(status, 413, 'oversized payload returns 413');
  });
  await test('Rate limit: the 11th message from one address in a minute is 429 and X-Forwarded-For cannot bypass it', async () => {
    let last;
    for (let i = 0; i < 6; i++) last = await request(port, 'POST', { comment: 'rl' + i }, { 'x-forwarded-for': '9.9.9.' + i });
    eq(last.status, 429);
    const spoofed = await request(port, 'POST', { comment: 'spoof' }, { 'x-forwarded-for': '1.2.3.4' });
    eq(spoofed.status, 429, 'spoofed X-Forwarded-For must not bypass direct-server rate limit');
  });
  await test('Admin rate limit: repeated wrong x-admin-key attempts trigger 429', async () => {
    let last;
    for (let i = 0; i < 11; i++) last = await request(port, 'GET', undefined, { 'x-admin-key': 'wrong-' + i });
    eq(last.status, 429);
  });
  await test('H3 cross-instance admin lockout: fresh instance sharing Redis rejects even valid key after 10 failures', async () => {
    // Wait out window or test from a fresh IP on handler1 then switch to fresh require handler2
    let r = null;
    for (let i = 0; i < 10; i++) {
      r = await request(port, 'GET', undefined, { 'x-admin-key': 'bad-' + i, 'x-vercel-forwarded-for': '203.0.113.55' });
      // Note: fake proxy header ignored unless TRUST_PROXY=1 / VERCEL=1; enable temporarily for multi-IP isolation
    }
    const prevVercel = process.env.VERCEL;
    process.env.VERCEL = '1';
    try {
      for (let i = 0; i < 10; i++) {
        const resp = await request(port, 'GET', undefined, { 'x-admin-key': 'bad-' + i, 'x-vercel-forwarded-for': '203.0.113.77' });
        eq(resp.status, 401, 'attempt ' + (i + 1) + ' should be 401');
      }
      // Simulate a cold second serverless instance (fresh in-memory Map, shared Redis)
      const modPath = require.resolve(path.join(ROOT, 'app', 'api', 'feedback.js'));
      delete require.cache[modPath];
      const handler2 = require(modPath);
      const srv2 = http.createServer((req, res) => {
        res.status = (c) => { res.statusCode = c; return res; };
        res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
        req.query = Object.fromEntries(new URL(req.url, 'http://x').searchParams);
        handler2(req, res).catch((e) => { res.statusCode = 500; res.end(e.message); });
      });
      await new Promise((res) => srv2.listen(0, res));
      try {
        const port2 = srv2.address().port;
        const lockedRight = await request(port2, 'GET', undefined, { ...team, 'x-vercel-forwarded-for': '203.0.113.77' });
        eq(lockedRight.status, 429, 'second instance must honor shared Redis lockout even on valid key');
      } finally {
        srv2.close();
      }
    } finally {
      if (prevVercel === undefined) delete process.env.VERCEL; else process.env.VERCEL = prevVercel;
    }
  });
  await test('Other methods are 405', async () => { eq((await request(port, 'DELETE')).status, 405); });

  srv.close(); redis.close();
}

// ---------------------------------------------------------------- Part 2: App
async function appTests() {
  console.log('\nWeb app');
  const { chromium } = require('playwright');
  const execPath = fs.existsSync(chromium.executablePath()) ? undefined : ['/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell', '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell'].find((p) => fs.existsSync(p));
  const browser = await chromium.launch(execPath ? { executablePath: execPath } : undefined);
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  await ctx.addInitScript(() => localStorage.setItem('msi_watched', JSON.stringify({ '1-2-place': 1, '2-1-types': 1, '2-1-sort': 1, '3-1-face': 1, '3-2-body': 1, '4-1-change': 1, '5-1-people': 1, '5-1-touch': 1 }))); // games start live in these tests; the watch-first example has its own test
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  await page.goto('file://' + APP_FILE);
  await page.waitForTimeout(800);
  const noErrors = () => { const e = pageErrors.splice(0); if (e.length) throw new Error('page errors: ' + e.join(' | ')); };

  await test('Loads with no JavaScript errors and shows the setup wizard', async () => {
    noErrors();
    ok(await page.isVisible('#setupWizard'), 'wizard visible');
  });

  await test('Setup: empty password, mismatched password and missing choices are rejected', async () => {
    await page.click('.sw-grid .sw-opt >> nth=0'); // step 1: who is setting this up (Parent)
    await page.click('#swStart');
    ok((await page.textContent('#swErr')).length > 0, 'error for empty password');
    await page.fill('#swPass', 'abcd'); await page.fill('#swPass2', 'zzzz'); await page.click('#swStart');
    ok(await page.isVisible('#setupWizard'), 'still on wizard (mismatch)');
    await page.fill('#swPass', 'abcd'); await page.fill('#swPass2', 'abcd'); await page.click('#swStart');
    ok(await page.isVisible('#setupWizard'), 'still on wizard (no child/voice picked)');
  });

  await test('Setup: valid setup stores a hashed password and opens the Parent Portal', async () => {
    await page.fill('#swPass', 'abcd'); await page.fill('#swPass2', 'abcd');
    await page.click('.sw-opt >> nth=0');
    await page.press('#swPass2', 'Enter'); // Enter key submits the setup form
    await page.waitForTimeout(500);
    ok(!(await page.isVisible('#setupWizard')), 'wizard closed');
    eq(await page.evaluate(() => currentPage), 'parentPortal');
    const stored = await page.evaluate(() => localStorage.getItem(MSI_PW_KEY));
    ok(/^sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/.test(stored), 'password is salted sha256, got ' + stored);
    ok(!stored.includes('abcd'), 'no plain password');
    noErrors();
  });

  await test('Password check accepts the right password and rejects wrong or empty ones', async () => {
    const r = await page.evaluate(async () => [await msiPwCheck('abcd'), await msiPwCheck('abce'), await msiPwCheck('')]);
    eq(r, [true, false, false]);
  });

  await test('Enter key submits the parent password prompt (and wrong password is refused)', async () => {
    await page.evaluate(() => showPage('contents'));
    await page.mouse.click(308, 740); // bottom nav: Parent Portal
    await page.waitForSelector('#enterPasswordModal', { state: 'visible' });
    await page.fill('#enterPassword', 'wrong'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    ok((await page.textContent('#enterPassError')).length > 0, 'error shown for wrong password');
    eq(await page.evaluate(() => currentPage) !== 'parentPortal', true, 'not let in');
    await page.fill('#enterPassword', 'abcd'); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
    eq(await page.evaluate(() => currentPage), 'parentPortal');
    noErrors();
  });

  await test('Password fields: hidden by default, eye button shows/hides, floating hint, translated, reset on close', async () => {
    const r = await page.evaluate(() => {
      const ids = ['enterPassword', 'newPassword', 'confirmPassword', 'guidedPass', 'voiceNextPassword', 'girlPassword'];
      const out = {};
      ids.forEach((id) => {
        const i = document.getElementById(id), b = i.parentNode.querySelector('.pw-eye'), h = document.querySelector('label.pw-hint[for="' + id + '"]');
        out[id] = [i.type, !!b && b.getAttribute('aria-pressed'), !!b && b.getAttribute('aria-controls') === id, !!h && h.textContent.length > 0, i.hasAttribute('placeholder')];
      });
      return out;
    });
    Object.entries(r).forEach(([id, v]) => eq(v, ['password', 'false', true, true, false], id));
    const m = await page.evaluate(() => {
      const ov = document.getElementById('enterPasswordModal'); ov.classList.add('active');
      const i = document.getElementById('enterPassword'), b = i.parentNode.querySelector('.pw-eye');
      const box = b.getBoundingClientRect();
      b.click(); const shown = [i.type, b.getAttribute('aria-pressed'), b.getAttribute('aria-label')];
      updateLanguage('zh'); const zh = [b.getAttribute('aria-label'), document.querySelector('label[for="enterPassword"]').textContent];
      updateLanguage('en'); ov.classList.remove('active');
      return { shown, zh, size: [box.width >= 44, box.height >= 44] };
    });
    await page.waitForTimeout(50);
    eq(m.shown, ['text', 'true', 'Hide password']);
    eq(m.zh, ['隐藏密码', '输入家长密码']);
    eq(m.size, [true, true], 'eye button at least 44px');
    eq(await page.$eval('#enterPassword', (i) => i.type), 'password', 'hidden again after the dialog closes');
    noErrors();
  });

  await test('Emotion Mirror: score mapping', async () => {
    const s = await page.evaluate(() => [
      msiMirrorScore({ happy: 0.9 }, 'Happy'),
      msiMirrorScore({ sad: 0.3 }, 'Sad'),
      msiMirrorScore({ fearful: 0.4, surprised: 0.4 }, 'Scared'),
      msiMirrorScore({ fearful: 0.9, surprised: 0.9 }, 'Scared'),
      msiMirrorScore({}, 'Angry')
    ]);
    eq(s.map((v) => +v.toFixed(2)), [0.9, 0.3, 0.6, 1, 0]);
  });

  await test('Emotion Mirror: opens from Module 3 in every language', async () => {
    await page.evaluate(() => { window.faceapi = { nets: { tinyFaceDetector: { loadFromUri: () => Promise.resolve() }, faceExpressionNet: { loadFromUri: () => Promise.resolve() } }, TinyFaceDetectorOptions: function () {}, detectSingleFace: () => ({ withFaceExpressions: () => Promise.resolve(window.__faceResult || null) }) }; });  // stub: the 1.3 MB bundle is never loaded in the suite
    for (const lang of ['en', 'my', 'zh']) {
      await page.evaluate((l) => { updateLanguage(l); renderSubModules(3); }, lang);
      ok(await page.evaluate(() => [...document.querySelectorAll('#subModuleList .submenu-card')].length >= 5), 'module 3 lists 5 topics');
      await page.evaluate(() => openSubModule('3-5'));
      eq(await page.evaluate(() => currentPage), 'emotionMirror');
      const r = await page.evaluate(() => {
        const p = document.getElementById('emotionMirrorPage');
        const b = document.getElementById('emStart').getBoundingClientRect();
        const pr = p.getBoundingClientRect();
        return { shown: getComputedStyle(p).display !== 'none', faces: p.querySelectorAll('.em-face').length, start: document.getElementById('emStart').textContent.trim(),
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1, boxOk: pr.width > 10 && pr.right <= window.innerWidth + 1, tall: b.height >= 44 };
      });
      eq([r.shown, r.faces, r.start.length > 0, r.overflow, r.boxOk, r.tall], [true, 4, true, false, true, true], 'mirror page layout ' + lang);
    }
    await page.evaluate(() => { updateLanguage('en'); showPage('welcome'); });
  });

  await test('Emotion Mirror: camera blocked shows friendly message', async () => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('NotAllowedError')) }, configurable: true });
      showPage('emotionMirror');
    });
    await page.click('#emStart');
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const m = document.getElementById('emMsg');
      return { vis: m.offsetParent !== null, txt: m.textContent.trim().length > 0, bad: /wrong|fail|you look/i.test(m.textContent) };
    });
    eq(r, { vis: true, txt: true, bad: false });
    await page.click('.em-face[data-emo="Sad"]');
    eq(await page.evaluate(() => document.querySelector('.em-face[data-emo="Sad"]').getAttribute('aria-pressed')), 'true');
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Emotion Mirror: a held face celebrates only once', async () => {
    await page.evaluate(() => {
      window.__faceResult = { expressions: { happy: 0.9 } };
      const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').fillRect(0, 0, 4, 4);
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.resolve(c.captureStream()) }, configurable: true });
      showPage('emotionMirror');
      Object.defineProperty(document.getElementById('emVideo'), 'readyState', { value: 4, configurable: true });
      msiMirrorCelebrations = 0;
    });
    await page.click('.em-face[data-emo="Happy"]');
    await page.click('#emStart');
    await page.waitForTimeout(6000); // past the 2.5 s praise window, face still held
    const r = await page.evaluate(() => ({ n: msiMirrorCelebrations, pct: document.getElementById('emMeter').getAttribute('aria-valuenow'), msg: document.getElementById('emMsg').textContent, hid: document.hidden, cur: currentPage }));
    eq(r.n, 1, 'one celebration while the face is held ' + JSON.stringify(r));
    await page.evaluate(() => { window.__faceResult = null; });
    await page.waitForTimeout(3500); // praise window ends, meter decays, face dropped re-arms
    await page.evaluate(() => { window.__faceResult = { expressions: { happy: 0.9 } }; });
    await page.waitForTimeout(2500);
    eq(await page.evaluate(() => msiMirrorCelebrations), 2, 'a new success celebrates again');
    await page.evaluate(() => { window.__faceResult = null; showPage('welcome'); });
  });

  await test('Emotion Mirror: four successes show My faces, leaving clears them', async () => {
    await page.evaluate(() => {
      window.__faceResult = null;
      const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); let k = 0; setInterval(() => { g.fillStyle = k++ % 2 ? '#c33' : '#3c3'; g.fillRect(0, 0, 16, 16); }, 40); // a moving canvas, so the stream really delivers frames
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.resolve(c.captureStream()) }, configurable: true });
      showPage('emotionMirror');
      Object.defineProperty(document.getElementById('emVideo'), 'readyState', { value: 4, configurable: true });
    });
    await page.click('#emStart');
    const hi = { Happy: { happy: 0.9 }, Sad: { sad: 0.9 }, Angry: { angry: 0.9 }, Scared: { fearful: 0.9 } };
    let n = 0;
    for (const emo of ['Happy', 'Sad', 'Angry', 'Scared']) {
      await page.click('.em-face[data-emo="' + emo + '"]');
      await page.evaluate((x) => { window.__faceResult = { expressions: x }; }, hi[emo]);
      n++;
      await page.waitForFunction((k) => msiMirrorPhotoCount() >= k, n, { timeout: 8000 });
    }
    await page.evaluate(() => { window.__faceResult = null; });
    await page.waitForFunction(() => getComputedStyle(document.getElementById('emDone')).display !== 'none', null, { timeout: 6000 });
    const r = await page.evaluate(() => ({
      imgs: [...document.querySelectorAll('#emDone img')].map((i) => i.src.slice(0, 23)),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      btn: document.getElementById('emAgain').getBoundingClientRect().height >= 44,
      cam: !!document.getElementById('emVideo').srcObject
    }));
    eq(r, { imgs: Array(4).fill('data:image/jpeg;base64,'), overflow: false, btn: true, cam: false }, 'panel');
    await page.click('#emAgain');
    eq(await page.evaluate(() => [msiMirrorPhotoCount(), getComputedStyle(document.getElementById('emDone')).display]), [0, 'none'], 'play again clears');
    await page.click('.em-face[data-emo="Happy"]');
    await page.evaluate(() => { window.__faceResult = { expressions: { happy: 0.9 } }; });
    await page.click('#emStart');
    await page.waitForFunction(() => msiMirrorPhotoCount() === 1, null, { timeout: 8000 });
    await page.evaluate(() => { window.__faceResult = null; showPage('welcome'); showPage('emotionMirror'); });
    eq(await page.evaluate(() => [msiMirrorPhotoCount(), getComputedStyle(document.getElementById('emDone')).display]), [0, 'none'], 'leaving clears');
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Emotion Mirror: leaving stops the camera, including a late stream', async () => {
    await page.evaluate(() => {
      window.__stops = 0;
      const track = { stop: () => { window.__stops++; } };
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => new Promise((res) => setTimeout(() => res({ getTracks: () => [track] }), 300)) }, configurable: true });
      showPage('emotionMirror');
    });
    await page.click('#emStart');
    await page.evaluate(() => showPage('welcome'));
    await page.waitForTimeout(500);
    eq(await page.evaluate(() => window.__stops), 1, 'late stream stopped once');
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('emotionMirrorPage')).display), 'none');
  });

  await test('Balloon Breath: rms and step', async () => {
    const r = await page.evaluate(() => {
      const s1 = msiBalloonStep({ fill: 0, count: 0 }, true, 2000), s2 = msiBalloonStep(s1, false, 2000), s3 = msiBalloonStep(s2, true, 2000);
      return { rms: msiBreathRms(new Float32Array([0.5, -0.5, 0.5, -0.5])), zero: msiBreathRms(new Float32Array(8)), s1, s2, s3 };
    });
    eq([r.rms, r.zero, r.s1, r.s2, r.s3], [0.5, 0, { fill: 0.5, count: 0 }, { fill: 0.5, count: 0 }, { fill: 0, count: 1 }]);
  });

  await test('Balloon Breath: mic blocked → hold works', async () => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('NotAllowedError')) }, configurable: true });
      showPage('deepBreathing');
    });
    await page.click('#bbToggle');
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('breathingFlower').parentNode).display), 'none', 'flower hidden');
    await page.click('#bbStart');
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => { const e = document.getElementById('bbMsg'); return { vis: e.offsetParent !== null, txt: e.textContent.trim().length > 0, bad: /wrong|fail|too loud/i.test(e.textContent) }; });
    eq(m, { vis: true, txt: true, bad: false });
    const b = await page.locator('#bbBalloon').boundingBox();
    ok(b.width >= 44 && b.height >= 44, 'balloon touch target >= 44px');
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(2000);
    await page.mouse.up();
    const s = await page.evaluate(() => msiBalloonState());
    ok(s.fill > 0.3 || s.count > 0, 'holding inflated the balloon ' + JSON.stringify(s));
    eq(s.holding, false, 'released');
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Balloon Breath: leaving stops the mic, including a late stream', async () => {
    await page.evaluate(() => {
      window.__stops = 0; window.__closes = 0; window.__ctxs = 0;
      const track = { stop: () => { window.__stops++; } };
      window.AudioContext = function () {
        window.__ctxs++;
        this.state = 'running';
        this.createMediaStreamSource = () => ({ connect: () => {} });
        this.createAnalyser = () => ({ fftSize: 1024, getFloatTimeDomainData: (a) => a.fill(0) });
        this.close = () => { window.__closes++; return Promise.resolve(); };
      };
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => new Promise((res) => setTimeout(() => res({ getTracks: () => [track] }), 300)) }, configurable: true });
      showPage('deepBreathing');
    });
    await page.click('#bbToggle');
    await page.click('#bbStart');
    await page.evaluate(() => showPage('welcome'));
    await page.waitForTimeout(500);
    eq(await page.evaluate(() => [window.__stops, window.__ctxs, window.__closes]), [1, 1, 1], 'late stream stopped once, the early context closed');
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('deepBreathingPage')).display), 'none');
    // stream that arrives in time, then the child leaves: track stopped and context closed
    await page.evaluate(() => { window.__stops = 0; window.__ctxs = 0; window.__closes = 0; showPage('deepBreathing'); });
    await page.click('#bbToggle');
    await page.click('#bbStart');
    await page.waitForTimeout(600);
    eq(await page.evaluate(() => msiBalloonState().mic), true, 'mic running');
    await page.evaluate(() => showPage('welcome'));
    eq(await page.evaluate(() => [window.__stops, window.__ctxs, window.__closes, msiBalloonState().mic]), [1, 1, 1, false], 'stopped and closed on leaving');
    await page.evaluate(() => { delete window.AudioContext; });
  });

  await test('Balloon Breath: loud room still detects a breath, app speech is ignored', async () => {
    await page.evaluate(() => {
      window.__lvl = 0.04;
      window.AudioContext = function () {
        this.state = 'running';
        this.createMediaStreamSource = () => ({ connect: () => {} });
        this.createAnalyser = () => ({ fftSize: 1024, getFloatTimeDomainData: (a) => a.fill(window.__lvl) });
        this.close = () => Promise.resolve();
      };
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop: () => {} }] }) }, configurable: true });
      Object.defineProperty(window.speechSynthesis, 'speaking', { get: () => !!window.__talk, configurable: true });
      Object.defineProperty(window.speechSynthesis, 'pending', { get: () => false, configurable: true });
      window.__talk = false; showPage('deepBreathing');
    });
    await page.click('#bbToggle');
    await page.click('#bbStart');
    await page.waitForTimeout(1300); // calibrated on a loud floor of 0.04: 3x would be 0.12
    eq(await page.evaluate(() => msiBalloonState().fill), 0, 'steady room noise is not blowing');
    await page.evaluate(() => { window.__lvl = 0.11; });
    await page.waitForTimeout(800);
    ok(await page.evaluate(() => msiBalloonState().fill) > 0.1, 'threshold is capped at 0.1');
    // our own speech: the balloon freezes (fill and prompt unchanged) while the speaking flag is up
    await page.evaluate(() => { showPage('deepBreathing'); window.__lvl = 0.01; window.msiBalloonSpeechWindowMs = 8000; });
    await page.click('#bbToggle');
    await page.click('#bbStart');
    await page.waitForTimeout(1300); // calibrated on a quiet room
    await page.evaluate(() => { window.__lvl = 0.3; });
    await page.waitForTimeout(500);
    const f0 = await page.evaluate(() => { window.__talk = true; window.__lvl = 0.01; return [msiBalloonState().fill, document.getElementById('bbMsg').textContent]; });
    ok(f0[0] > 0, 'blowing filled the balloon first');
    await page.waitForTimeout(600);
    eq(await page.evaluate(() => [msiBalloonState().fill, document.getElementById('bbMsg').textContent]), f0, 'speech freezes fill and prompt');
    // a speaking flag stuck on is ignored once the window after our last voice line has passed
    await page.evaluate(() => { window.__lvl = 0.3; window.msiBalloonSpeechWindowMs = 100; });
    await page.waitForTimeout(1000);
    ok(await page.evaluate(() => msiBalloonState().fill) > f0[0] + 0.05, 'stuck speaking flag no longer blocks blowing');
    await page.evaluate(() => { window.__talk = false; showPage('welcome'); delete window.AudioContext; delete window.speechSynthesis.speaking; delete window.speechSynthesis.pending; });
  });

  await test('Balloon Breath: audio contexts are closed on a second tap, a refusal, and a suspended context', async () => {
    const fake = (state) => {
      window.__ctxs = 0; window.__closes = 0; window.__stops = 0; window.__lvl = 0.01;
      window.AudioContext = function () {
        window.__ctxs++; this.state = state;
        this.resume = () => Promise.resolve();
        this.createMediaStreamSource = () => ({ connect: () => {} });
        this.createAnalyser = () => ({ fftSize: 1024, getFloatTimeDomainData: (a) => a.fill(window.__lvl) });
        this.close = () => { window.__closes++; return Promise.resolve(); };
      };
    };
    // (b) second Start tap while the permission prompt is pending
    await page.evaluate((src) => {
      eval('(' + src + ')')('running');
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => new Promise((res) => setTimeout(() => res({ getTracks: () => [{ stop: () => { window.__stops++; } }] }), 300)) }, configurable: true });
      showPage('deepBreathing');
    }, fake.toString());
    await page.click('#bbToggle');
    await page.click('#bbStart'); await page.click('#bbStart');
    await page.waitForTimeout(500);
    await page.evaluate(() => showPage('welcome'));
    eq(await page.evaluate(() => [window.__ctxs, window.__closes, window.__stops]), [2, 2, 2], 'both contexts closed, both streams stopped');
    // (c) getUserMedia rejects
    await page.evaluate((src) => {
      eval('(' + src + ')')('running');
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('NotAllowedError')) }, configurable: true });
      showPage('deepBreathing');
    }, fake.toString());
    await page.click('#bbToggle');
    await page.click('#bbStart');
    await page.waitForTimeout(300);
    eq(await page.evaluate(() => [window.__ctxs, window.__closes]), [1, 1], 'context closed after a refusal');
    await page.evaluate(() => showPage('welcome'));
    // (d) context still suspended after calibration -> friendly message, hold still possible
    await page.evaluate((src) => {
      eval('(' + src + ')')('suspended');
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop: () => { window.__stops++; } }] }) }, configurable: true });
      showPage('deepBreathing');
    }, fake.toString());
    await page.click('#bbToggle');
    await page.click('#bbStart');
    await page.waitForTimeout(1400);
    eq(await page.evaluate(() => [msiBalloonState().mic, /not ready/.test(document.getElementById('bbMsg').textContent), window.__closes, window.__stops]), [false, true, 1, 1], 'suspended context -> friendly message');
    await page.evaluate(() => { showPage('welcome'); delete window.AudioContext; });
  });

  await test('Flower Start/Stop label resets after switching modes', async () => {
    await page.evaluate(() => showPage('deepBreathing'));
    const lab = () => page.evaluate(() => [document.getElementById('startStopText').textContent.trim(), document.getElementById('startStopBtn').style.background.includes('94, 53, 177') || document.getElementById('startStopBtn').style.background.includes('5e35b1')]);
    const start = (await lab())[0];
    await page.click('#startStopBtn');
    ok((await lab())[0] !== start, 'label changes to Stop');
    await page.click('#bbToggle');
    eq(await lab(), [start, true], 'reset after switching to balloon');
    await page.click('#bbToggle');
    await page.click('#startStopBtn');
    ok((await lab())[0] !== start, 'Start works again');
    await page.click('#startStopBtn');
    eq(await lab(), [start, true], 'Stop returns to Start');
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Balloon Breath: layout at 375px in every language', async () => {
    await page.evaluate(() => { showPage('deepBreathing'); });
    await page.click('#bbToggle');
    for (const lang of ['en', 'my', 'zh']) {
      await page.evaluate((l) => { updateLanguage(l); window.scrollTo(0, 0); document.getElementById('deepBreathingPage').scrollTop = 0; }, lang);
      const r = await page.evaluate(() => {
        const box = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const hit = (a, b) => Math.min(a.r, b.r) > Math.max(a.l, b.l) + 1 && Math.min(a.b, b.b) > Math.max(a.t, b.t) + 1;
        const calm = box('calmBtn');
        return { overflow: document.documentElement.scrollWidth > window.innerWidth + 1, shown: getComputedStyle(document.getElementById('bbPanel')).display !== 'none',
          start: box('bbStart').h >= 44, toggle: box('bbToggle').h >= 44, calmHit: ['bbStart', 'bbToggle', 'bbBalloon', 'nextToGroundingBtn'].filter((id) => hit(calm, box(id))) };
      });
      eq(r, { overflow: false, shown: true, start: true, toggle: true, calmHit: [] }, 'balloon layout ' + lang);
    }
    await page.evaluate(() => { updateLanguage('en'); showPage('welcome'); });
  });

  const calmStub = (page_, lateMs) => page_.evaluate((ms) => {
    window.__stops = 0; window.__closes = 0; window.__ctxs = 0; window.__lvl = 0.01;
    window.AudioContext = function () {
      window.__ctxs++; this.state = 'running'; this.resume = () => Promise.resolve();
      this.createMediaStreamSource = () => ({ connect: () => {} });
      this.createAnalyser = () => ({ fftSize: 1024, getFloatTimeDomainData: (a) => a.fill(window.__lvl) });
      this.close = () => { window.__closes++; return Promise.resolve(); };
    };
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => new Promise((res) => setTimeout(() => res({ getTracks: () => [{ stop: () => { window.__stops++; } }] }), ms)) }, configurable: true });
  }, lateMs);

  await test('Calm dialog: opens on the ring, balloon swaps in and out, count resets', async () => {
    await calmStub(page, 50);
    await page.evaluate(() => { showPage('welcome'); document.getElementById('calmBtn').click(); });
    eq(await page.evaluate(() => [!!document.getElementById('calmRing'), !!document.getElementById('cbbBalloon'), document.getElementById('calmBalloonBtn').textContent]), [true, false, '🎈 Use my breath'], 'opens on the ring');
    await page.click('#calmBalloonBtn');
    eq(await page.evaluate(() => [!!document.getElementById('calmRing'), !!document.getElementById('cbbBalloon'), document.getElementById('calmBalloonBtn').textContent, msiBalloonState().active]), [false, true, 'Back to the circle', true], 'balloon shown');
    const b = await page.locator('#cbbBalloon').boundingBox();
    ok(b.width >= 44 && b.height >= 44, 'touch target');
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(4400); await page.mouse.up();
    ok(await page.evaluate(() => msiBalloonState().count) >= 1, 'holding filled a balloon');
    // soft toggle repaints the dialog: balloon stays (count kept), mic stopped
    await page.click('#cbbStart'); await page.waitForTimeout(300);
    eq(await page.evaluate(() => msiBalloonState().mic), true, 'mic on');
    await page.click('#calmSoft');
    eq(await page.evaluate(() => [!!document.getElementById('cbbBalloon'), msiBalloonState().mic, msiBalloonState().count >= 1, window.__stops, window.__closes]), [true, false, true, 1, 1], 'repaint: balloon re-mounted, mic stopped');
    await page.click('#calmSoft');
    await page.click('#calmBalloonBtn');
    eq(await page.evaluate(() => [!!document.getElementById('calmRing'), msiBalloonState().active]), [true, false], 'back to the circle');
    // close with "I'm ready" while the mic runs, then reopen: ring again, count reset
    await page.click('#calmBalloonBtn'); await page.click('#cbbStart'); await page.waitForTimeout(300);
    await page.evaluate(() => { window.__stops = 0; window.__closes = 0; });
    await page.click('#calmReady');
    eq(await page.evaluate(() => [window.__stops, window.__closes, msiBalloonState().mic, msiBalloonState().active]), [1, 1, false, false], 'closed -> mic stopped');
    await page.evaluate(() => document.getElementById('calmBtn').click());
    eq(await page.evaluate(() => [!!document.getElementById('calmRing'), !!document.getElementById('cbbBalloon')]), [true, false], 'reopens on the ring');
    await page.click('#calmBalloonBtn');
    eq(await page.evaluate(() => msiBalloonState().count), 0, 'count reset per open');
    await page.click('#calmReady');
  });

  await test('Calm dialog: Escape while the mic is still starting stops it', async () => {
    await calmStub(page, 400);
    await page.evaluate(() => document.getElementById('calmBtn').click());
    await page.click('#calmBalloonBtn'); await page.click('#cbbStart');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(700);
    eq(await page.evaluate(() => [window.__stops, window.__ctxs, window.__closes, msiBalloonState().mic, getComputedStyle(document.getElementById('calmNow')).display]), [1, 1, 1, false, 'none'], 'late stream stopped, context closed');
    // running mic + Escape
    await calmStub(page, 50);
    await page.evaluate(() => document.getElementById('calmBtn').click());
    await page.click('#calmBalloonBtn'); await page.click('#cbbStart'); await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    eq(await page.evaluate(() => [window.__stops, window.__closes, msiBalloonState().mic]), [1, 1, false], 'Escape stops a running mic');
  });

  await test('Balloon Breath: one engine at a time between the page and the Calm dialog', async () => {
    await calmStub(page, 50);
    await page.evaluate(() => showPage('deepBreathing'));
    await page.click('#bbToggle'); await page.click('#bbStart'); await page.waitForTimeout(300);
    eq(await page.evaluate(() => msiBalloonState().mic), true, 'page mic running');
    await page.evaluate(() => document.getElementById('calmBtn').click());
    eq(await page.evaluate(() => [window.__stops, msiBalloonState().mic]), [1, false], 'opening Calm stops the page mic');
    await page.click('#calmBalloonBtn'); await page.click('#cbbStart'); await page.waitForTimeout(300);
    eq(await page.evaluate(() => [window.__ctxs, msiBalloonState().mic]), [2, true], 'calm mic running');
    await page.click('#calmReady');
    eq(await page.evaluate(() => [window.__stops, window.__closes, msiBalloonState().mic]), [2, 2, false], 'all stopped');
    await page.evaluate(() => { showPage('welcome'); delete window.AudioContext; });
  });

  // ---- Privacy House (topic 1-3) ----
  await test('Privacy House: msiPrivacyCheck decision table', async () => {
    const got = await page.evaluate(() => {
      const out = {};
      for (const priv of [true, false]) for (const room of ['living', 'bedroom', 'bathroom']) for (const door of [true, false]) out[priv + '|' + room + '|' + door] = msiPrivacyCheck({ private: priv }, room, door);
      return out;
    });
    const exp = {};
    for (const room of ['living', 'bedroom', 'bathroom']) for (const door of [true, false]) {
      exp['true|' + room + '|' + door] = room === 'living' ? 'tryPrivate' : (door ? 'ok' : 'closeDoor');
      exp['false|' + room + '|' + door] = room === 'living' ? 'ok' : 'anywhere';
    }
    eq(Object.keys(exp).sort().map((k) => k + '=' + got[k]), Object.keys(exp).sort().map((k) => k + '=' + exp[k]));
  });

  const phCard = (p) => p.evaluate(() => { const c = document.getElementById('phCard'); return c && c.offsetParent ? { id: c.dataset.id, priv: c.dataset.private === 'true' } : null; });
  await test('Privacy House: full play-through of 6 cards, rooms, doors and Play again', async () => {
    await page.evaluate(() => { updateLanguage('en'); renderSubModules(1); openSubModule('1-3'); });
    eq(await page.evaluate(() => [currentPage, msiPrivacyHouseStep()]), ['privacyHouse', 0], 'opens with no card picked');
    const seen = [];
    for (let i = 0; i < 6; i++) {
      const c = await phCard(page); ok(c, 'card ' + i); seen.push(c.id);
      await page.click('#phCard');
      const anyClosed = await page.evaluate(() => ['bedroom', 'bathroom'].some((r) => document.getElementById('phDoor-' + r).getAttribute('aria-pressed') === 'true'));
      eq(await page.evaluate(() => msiPrivacyHouseStep()), c.priv && !anyClosed ? 1 : 2, 'step after picking ' + c.id);
      if (c.priv) {
        if (i % 2) { await page.click('#phRoom-bedroom'); } // door still open: it closes itself and the card is placed
        else { if ((await page.getAttribute('#phDoor-bathroom', 'aria-pressed')) !== 'true') await page.click('#phDoor-bathroom'); eq(await page.evaluate(() => msiPrivacyHouseStep()), 2, 'door closed -> ready'); await page.click('#phRoom-bathroom'); }
      } else await page.click('#phRoom-living');
    }
    eq(new Set(seen).size, 6, 'six different cards');
    const r = await page.evaluate(() => ({ done: getComputedStyle(document.getElementById('phDone')).display !== 'none', items: document.querySelectorAll('#phDone li').length, again: document.getElementById('phAgain').textContent.trim().length > 0, living: document.querySelectorAll('#phDone [data-room="living"] li').length }));
    eq([r.done, r.items, r.again, r.living], [true, 6, true, 2], 'House done panel');
    await page.click('#phAgain');
    eq(await page.evaluate(() => [getComputedStyle(document.getElementById('phDone')).display, !!document.getElementById('phCard').offsetParent, msiPrivacyHouseStep()]), ['none', true, 0], 'Play again');
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Privacy House: tapping a room with no card picked, or a private card in the living room, does nothing bad', async () => {
    const errs = []; const onErr = (e) => errs.push(String(e)); page.on('pageerror', onErr);
    await page.evaluate(() => openSubModule('1-3'));
    await page.click('#phRoom-bedroom');
    const c = await phCard(page);
    eq(await page.evaluate(() => [document.getElementById('phCount').textContent, document.getElementById('phMsg').textContent.trim().length > 0]), ['0 / 6', true], 'hint shown, nothing placed');
    // a private card in the living room: the card stays
    for (let i = 0; i < 6 && !(await phCard(page)).priv; i++) { await page.click('#phCard'); await page.click('#phRoom-living'); }
    const p = await phCard(page);
    await page.click('#phCard'); await page.click('#phRoom-living');
    eq([(await phCard(page)).id, await page.evaluate(() => /wrong|fail/i.test(document.getElementById('phMsg').textContent))], [p.id, false], 'private card stays, never "wrong"');
    page.off('pageerror', onErr); eq(errs, [], 'no page errors');
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Privacy House: opens from Module 1 and fits 375px in en, my and zh', async () => {
    for (const lang of ['en', 'my', 'zh']) {
      await page.evaluate((l) => { updateLanguage(l); renderSubModules(1); }, lang);
      eq(await page.evaluate(() => [...document.querySelectorAll('#subModuleList .submenu-card')].length >= 3), true, 'module 1 lists the new topic');
      await page.evaluate(() => { [...document.querySelectorAll('#subModuleList .submenu-card')].find((c) => c.querySelector('[data-key="sub1_3"]')).click(); });
      await page.click('#phCard'); await page.click('#phDoor-bedroom');
      const r = await page.evaluate(() => {
        const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const hit = (a, b) => Math.min(a.r, b.r) > Math.max(a.l, b.l) + 1 && Math.min(a.b, b.b) > Math.max(a.t, b.t) + 1;
        window.scrollTo(0, 0);
        const ids = ['phCard', 'phRoom-living', 'phRoom-bedroom', 'phRoom-bathroom', 'phDoor-bedroom', 'phDoor-bathroom', 'phBack'];
        const els = ids.map((i) => document.getElementById(i));
        const calm = document.getElementById('calmBtn'), cb = calm && getComputedStyle(calm).display !== 'none' ? box(calm) : null;
        return { page: currentPage, overflow: document.documentElement.scrollWidth > window.innerWidth + 1, small: ids.filter((_, i) => box(els[i]).h < 44 || box(els[i]).w < 44), out: ids.filter((_, i) => box(els[i]).r > window.innerWidth + 1),
          calmHit: cb ? ids.filter((_, i) => hit(cb, box(els[i]))) : [], title: document.getElementById('phTitle').textContent.trim().length > 0 };
      });
      eq(r, { page: 'privacyHouse', overflow: false, small: [], out: [], calmHit: [], title: true }, 'privacy house layout ' + lang);
      await page.evaluate(() => showPage('welcome'));
    }
    await page.evaluate(() => updateLanguage('en'));
  });


  // ---- Stop! hand sign (topic 2-5) ----
  // The recognizer is stubbed on window so the ~23 MB MediaPipe bundle and model are never loaded in the suite.
  const ssOriginalMediaDevices = Object.getOwnPropertyDescriptor(Navigator.prototype, 'mediaDevices')
    || Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
  const ssRestoreMediaDevices = (p) => p.evaluate((desc) => {
    if (desc) Object.defineProperty(navigator, 'mediaDevices', desc);
    else delete navigator.mediaDevices;
  }, ssOriginalMediaDevices ? { configurable: ssOriginalMediaDevices.configurable, enumerable: ssOriginalMediaDevices.enumerable, get: ssOriginalMediaDevices.get, set: ssOriginalMediaDevices.set } : null);
  const ssInstall = (p) => p.evaluate(() => {
    window.__palm = false; window.__stops = 0;
    window.msiGestureRecognizerStub = { recognizeForVideo: () => ({ gestures: window.__palm ? [[{ categoryName: 'Open_Palm', score: 0.9 }]] : [] }) };
    const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').fillRect(0, 0, 4, 4);
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.resolve(c.captureStream()) }, configurable: true });
  });
  const ssCount = (p) => p.evaluate(() => document.getElementById('ssCount').textContent);
  await test('Stop sign: three palm holds step the cartoon back and show You can say STOP', async () => {
    await page.evaluate(() => { updateLanguage('en'); renderSubModules(2); });
    await ssInstall(page);
    await page.evaluate(() => openSubModule('2-5'));
    eq(await page.evaluate(() => [currentPage, msiStopSignStep()]), ['stopSign', 0], 'opens with the camera not started');
    await page.evaluate(() => { Object.defineProperty(document.getElementById('ssVideo'), 'readyState', { value: 4, configurable: true }); });
    await page.click('#ssStart');
    await page.waitForFunction(() => msiStopSignStep() === 1, null, { timeout: 5000 });
    eq(await page.evaluate(() => msiStopSignLastPalmAt()), 0, 'no palm seen yet');
    for (let i = 1; i <= 3; i++) {
      await page.evaluate(() => { window.__palm = true; });
      await page.waitForFunction(() => msiStopSignStep() === 2, null, { timeout: 5000 });
      await page.waitForFunction((n) => document.getElementById('ssCount').textContent.indexOf(n + ' /') === 0, i, { timeout: 5000 });
      ok(await page.evaluate(() => msiStopSignLastPalmAt() > 0), 'palm timestamp');
      eq(await page.evaluate(() => document.getElementById('ssScene').classList.contains('ss-back')), true, 'cartoon stepped back');
      await page.evaluate(() => { window.__palm = false; });
      if (i < 3) await page.waitForFunction(() => msiStopSignStep() === 1 && !document.getElementById('ssScene').classList.contains('ss-back'), null, { timeout: 8000 });
    }
    await page.waitForFunction(() => getComputedStyle(document.getElementById('ssDone')).display !== 'none', null, { timeout: 8000 });
    const r = await page.evaluate(() => ({ title: document.getElementById('ssDoneTitle').textContent.trim().length > 0, again: document.getElementById('ssAgain').textContent.trim().length > 0, step: msiStopSignStep(), video: !!document.getElementById('ssVideo').srcObject, bad: /wrong|fail/i.test(document.getElementById('stopSignPage').textContent) }));
    eq(r, { title: true, again: true, step: 0, video: false, bad: false }, 'done panel, camera stopped');
    await page.click('#ssAgain');
    eq(await page.evaluate(() => [getComputedStyle(document.getElementById('ssDone')).display, document.getElementById('ssCount').textContent.indexOf('0 /')]), ['none', 0], 'Play again');
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Stop sign: no camera shows a friendly message and I showed STOP completes a scene', async () => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('blocked')) }, configurable: true });
      openSubModule('2-5');
    });
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('ssShown')).display), 'none', 'fallback button hidden until needed');
    await page.click('#ssStart');
    await page.waitForFunction(() => getComputedStyle(document.getElementById('ssShown')).display !== 'none', null, { timeout: 5000 });
    eq(await page.evaluate(() => [document.getElementById('ssMsg').textContent.trim().length > 0, /wrong|fail/i.test(document.getElementById('ssMsg').textContent)]), [true, false], 'friendly message');
    await page.click('#ssShown');
    eq((await ssCount(page)).indexOf('1 /'), 0, 'one scene done');
    await page.waitForFunction(() => !document.getElementById('ssScene').classList.contains('ss-back'), null, { timeout: 8000 });
    for (let i = 2; i <= 3; i++) {
      await page.click('#ssShown');
      await page.waitForFunction((n) => document.getElementById('ssCount').textContent.indexOf(n + ' /') === 0, i, { timeout: 5000 });
      if (i < 3) await page.waitForFunction(() => !document.getElementById('ssScene').classList.contains('ss-back'), null, { timeout: 8000 });
    }
    await page.waitForFunction(() => getComputedStyle(document.getElementById('ssDone')).display !== 'none', null, { timeout: 8000 });
    await page.evaluate(() => showPage('welcome'));
  });

  await test('Stop sign: leaving, a hidden tab or a language change stops the camera, including a late stream', async () => {
    await page.evaluate(() => {
      window.__stops = 0;
      const track = { stop: () => { window.__stops++; } };
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => new Promise((res) => setTimeout(() => res({ getTracks: () => [track] }), 300)) }, configurable: true });
      openSubModule('2-5');

    });
    await page.click('#ssStart');
    await page.evaluate(() => showPage('welcome'));
    await page.waitForTimeout(500);

    eq(await page.evaluate(() => window.__stops), 1, 'late stream stopped once');
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('stopSignPage')).display), 'none');
    // a running camera stops on Back and on a language change
    await ssInstall(page);
    for (const how of ['back', 'lang']) {
      await page.evaluate(() => { openSubModule('2-5'); Object.defineProperty(document.getElementById('ssVideo'), 'readyState', { value: 4, configurable: true }); });
      await page.click('#ssStart');
      await page.waitForFunction(() => msiStopSignStep() === 1, null, { timeout: 5000 });
      if (how === 'back') await page.click('#ssBack'); else await page.evaluate(() => updateLanguage('my'));
      eq(await page.evaluate(() => [msiStopSignStep(), !!document.getElementById('ssVideo').srcObject]), [0, false], 'stopped on ' + how);
      await page.evaluate(() => { updateLanguage('en'); showPage('welcome'); });
    }
  });

  await test('Stop sign: opens from Module 2 and fits 375px in en, my and zh', async () => {
    for (const lang of ['en', 'my', 'zh']) {
      await page.evaluate((l) => { updateLanguage(l); renderSubModules(2); Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new Error('blocked')) }, configurable: true }); }, lang);
      eq(await page.evaluate(() => !!document.querySelector('#subModuleList [data-key="sub2_5"]')), true, 'module 2 lists the new topic');
      await page.evaluate(() => { document.querySelector('#subModuleList [data-key="sub2_5"]').closest('.submenu-card').click(); });
      await page.click('#ssStart');
      await page.waitForFunction(() => getComputedStyle(document.getElementById('ssShown')).display !== 'none', null, { timeout: 5000 });
      const r = await page.evaluate(() => {
        const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const hit = (a, b) => Math.min(a.r, b.r) > Math.max(a.l, b.l) + 1 && Math.min(a.b, b.b) > Math.max(a.t, b.t) + 1;
        window.scrollTo(0, 0);
        const ids = ['ssShown', 'ssBack', 'ssScene'];
        const els = ids.map((i) => document.getElementById(i));
        const calm = document.getElementById('calmBtn'), cb = calm && getComputedStyle(calm).display !== 'none' ? box(calm) : null;
        return { page: currentPage, overflow: document.documentElement.scrollWidth > window.innerWidth + 1, small: ['ssShown', 'ssBack'].filter((i) => box(document.getElementById(i)).h < 44 || box(document.getElementById(i)).w < 44), out: ids.filter((_, i) => box(els[i]).r > window.innerWidth + 1),
          calmHit: cb ? ['ssShown', 'ssBack'].filter((i) => hit(cb, box(document.getElementById(i)))) : [], title: document.getElementById('ssTitle').textContent.trim().length > 0 };
      });
      eq(r, { page: 'stopSign', overflow: false, small: [], out: [], calmHit: [], title: true }, 'stop sign layout ' + lang);
      await page.evaluate(() => showPage('welcome'));
    }
    await page.evaluate(() => updateLanguage('en'));
    await ssRestoreMediaDevices(page);
  });

  await test('Calm dialog: tapping outside stops running mic', async () => {
    await calmStub(page, 50);
    await page.evaluate(() => { showPage('welcome'); document.getElementById('calmBtn').click(); });
    await page.click('#calmBalloonBtn');
    await page.click('#cbbStart');
    await page.waitForTimeout(250);
    eq(await page.evaluate(() => msiBalloonState().mic), true, 'mic started before backdrop click');
    await page.mouse.click(5, 5);
    await page.waitForTimeout(150);
    eq(await page.evaluate(() => [
      getComputedStyle(document.getElementById('calmNow')).display,
      window.__stops, window.__closes, msiBalloonState().mic, msiBalloonState().active
    ]), ['none', 1, 1, false, false], 'clicking outside closes Calm dialog and stops mic');
    await page.evaluate(() => { delete window.AudioContext; });
  });

  // ---- Guide that doubles as the hint (all 4 interactive activities) ----
  await test('Game guides (4 activities): first visit auto-opens, second visit collapsed, Steps reopens, Show me works', async () => {
    await page.evaluate(() => { localStorage.removeItem('msiHowSeen'); updateLanguage('en'); showPage('privacyHouse'); });
    const first = await page.evaluate(() => {
      const b = document.querySelector('#privacyHousePage .howto');
      return {
        open: !!b && !!b.querySelector('.howto-steps'),
        steps: b ? b.querySelectorAll('.howto-steps li').length : 0,
        replayTxt: b ? b.querySelector('.howto-replay').textContent : '',
        bad: /wrong|fail|you look/i.test(b ? b.textContent : '')
      };
    });
    eq(first.open, true, 'Privacy House first visit auto-opens');
    eq(first.steps, 3, 'Privacy House has 3 steps');
    ok(/Show me/.test(first.replayTxt), 'starts with Show me before demo runs: ' + first.replayTxt);
    eq(first.bad, false, 'no negative wording in guide');

    // Second visit stays collapsed; Steps reopens; Show me runs liveDemo and swaps label to Replay
    await page.evaluate(() => { showPage('welcome'); showPage('privacyHouse'); });
    eq(await page.evaluate(() => !!document.querySelector('#privacyHousePage .howto .howto-steps')), false, 'second visit collapsed');
    await page.click('#privacyHousePage .howto-open');
    eq(await page.evaluate(() => !!document.querySelector('#privacyHousePage .howto .howto-steps')), true, 'Steps reopens');
    await page.click('#privacyHousePage .howto-replay');
    await page.waitForSelector('#liveDemo', { timeout: 3000 });
    await page.click('#liveDemo .ld-stop');
    ok(await page.evaluate(() => /Replay/.test(document.querySelector('#privacyHousePage .howto-replay').textContent)), 'after demo label is Replay');

    // Stop! Sign, Emotion Mirror, Balloon (page + Calm dialog) all auto-open once then collapse on revisit
    for (const [pg, act] of [['stopSign', 'stop-sign'], ['emotionMirror', 'emotion-mirror']]) {
      await page.evaluate((p) => showPage(p), pg);
      eq(await page.evaluate((a) => !!document.querySelector('.howto[data-type="' + a + '"] .howto-steps'), act), true, pg + ' auto-opens');
      await page.evaluate((p) => { showPage('welcome'); showPage(p); }, pg);
      eq(await page.evaluate((a) => !!document.querySelector('.howto[data-type="' + a + '"] .howto-steps'), act), false, pg + ' revisit collapsed');
      await page.click('.howto[data-type="' + act + '"] .howto-replay');
      await page.waitForSelector('#liveDemo', { timeout: 3000 });
      if (act === 'stop-sign') {
        await page.waitForSelector('#liveDemo .ld-palm-demo', { timeout: 5000 });
        ok(await page.evaluate(() => !!document.querySelector('#liveDemo .ld-palm-demo')), 'Stop! Show me shows open-palm demo');
      }
      await page.click('#liveDemo .ld-stop');
    }

    // Emotion Mirror fits 375px across EN/MY/ZH without overflow or hitting calmBtn
    for (const lang of ['en', 'my', 'zh']) {
      await page.evaluate((l) => { updateLanguage(l); showPage('emotionMirror'); }, lang);
      const emLay = await page.evaluate(() => {
        const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const hit = (a, b) => Math.min(a.r, b.r) > Math.max(a.l, b.l) + 1 && Math.min(a.b, b.b) > Math.max(a.t, b.t) + 1;
        const cb = box(document.getElementById('calmBtn'));
        const ids = ['emBack', 'emStart'];
        return {
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          small: ids.filter((i) => box(document.getElementById(i)).h < 44),
          calmHit: ids.filter((i) => hit(cb, box(document.getElementById(i)))),
          stepsCount: document.querySelectorAll('#emotionMirrorPage .howto li').length || document.querySelectorAll('.howto[data-type="emotion-mirror"] .howto-open').length
        };
      });
      eq(emLay.overflow, false, 'emotionMirror overflow ' + lang);
      eq(emLay.small, [], 'emotionMirror button size ' + lang);
      eq(emLay.calmHit, [], 'emotionMirror calmHit ' + lang);
    }

    // Balloon: page host and Calm dialog host
    await page.evaluate(() => { updateLanguage('en'); showPage('deepBreathing'); });
    await page.click('#bbToggle');
    await page.waitForSelector('#bbPanel .howto .howto-steps', { timeout: 2000 });
    await page.click('#bbPanel .howto-got');
    eq(await page.evaluate(() => !!document.querySelector('#bbPanel .howto-steps')), false, 'Got it collapses balloon guide');
    await page.evaluate(() => { document.getElementById('calmBtn').click(); });
    await page.click('#calmBalloonBtn');
    await page.waitForSelector('#cbbPanel .howto', { timeout: 2000 });
    await page.click('#cbbPanel .howto-open');
    eq(await page.evaluate(() => document.querySelectorAll('#cbbPanel .howto li').length), 3, 'Calm balloon guide has 3 steps');
    await page.click('#calmReady');
    await page.evaluate(() => { showPage('welcome'); localStorage.removeItem('msiHowSeen'); });
  });

  await test('Game guides: Privacy House redirect & hesitation highlight right step, non-blocking', async () => {
    await page.evaluate(() => {
      window.msiAutoDemoDelayMs = 240;
      localStorage.setItem('msiHowSeen', JSON.stringify({ 'privacy-house': 1, 'open_privacy-house': 1 }));
      showPage('privacyHouse');
    });
    // Redirect when tapping room before card: highlights step 0 + #phCard, and #phCard remains clickable immediately
    await page.click('#phRoom-bedroom');
    const red = await page.evaluate(() => {
      const box = document.querySelector('#privacyHousePage .howto');
      const acts = [...box.querySelectorAll('.howto-steps li')].map((li) => li.classList.contains('howto-step-active'));
      return {
        acts,
        ring: document.getElementById('phCard').classList.contains('howto-cue-ring'),
        nonBlock: !!document.querySelector('.howto-float-hand') && getComputedStyle(document.querySelector('.howto-float-hand')).pointerEvents === 'none'
      };
    });
    eq(red, { acts: [true, false, false], ring: true, nonBlock: true }, 'redirect highlights step 0 & card without blocking');

    // Picking the card works immediately and clears the hint
    await page.click('#phCard');
    eq(await page.evaluate(() => [
      document.getElementById('phCard').getAttribute('aria-pressed'),
      document.getElementById('phCard').classList.contains('howto-cue-ring'),
      !!document.querySelector('.howto-float-hand')
    ]), ['true', false, false], 'picking card works immediately and clears hint');

    // Navigate forward if needed until a private card is active so we can verify step 1 & step 2 hesitation
    for (let i = 0; i < 6 && !(await phCard(page)).priv; i++) {
      await page.click('#phRoom-living');
      await page.click('#phCard');
    }
    await page.click('#privacyHousePage .howto-got');
    await page.waitForTimeout(750);
    eq(await page.evaluate(() => ({
      step1Active: document.querySelectorAll('#privacyHousePage .howto-steps li')[1]?.classList.contains('howto-step-active'),
      doorRing: document.getElementById('phDoor-bedroom').classList.contains('howto-cue-ring')
    })), { step1Active: true, doorRing: true }, 'hesitating on private card with open doors highlights step 1 (close door)');

    // Close bedroom door (step becomes 2), collapse guide, hesitate -> highlights step 2 (tap room)
    await page.click('#phDoor-bedroom');
    await page.click('#privacyHousePage .howto-got');
    await page.waitForTimeout(750);
    eq(await page.evaluate(() => ({
      step2Active: document.querySelectorAll('#privacyHousePage .howto-steps li')[2]?.classList.contains('howto-step-active'),
      roomRing: document.getElementById('phRoom-bedroom').classList.contains('howto-cue-ring')
    })), { step2Active: true, roomRing: true }, 'hesitating with closed door highlights step 2 (tap room)');
    await page.evaluate(() => { window.msiAutoDemoDelayMs = 12000; showPage('welcome'); });
  });

  await test('Game guides: 8s inactivity hints for Stop! Sign, Emotion Mirror, and Balloon (page & Calm dialog)', async () => {
    await page.evaluate(() => {
      window.msiActivityHintDelayMs = 240;
      window.msiAutoDemoDelayMs = 240;
      localStorage.setItem('msiHowSeen', JSON.stringify({
        'stop-sign': 1, 'open_stop-sign': 1,
        'emotion-mirror': 1, 'open_emotion-mirror': 1,
        balloon: 1, open_balloon: 1
      }));
    });

    // 1. Stop! Sign: palm hint appears beside camera view after 8s (240ms) without Open_Palm, then clears on Open_Palm
    await page.evaluate(() => {
      window.__ssG = { gestures: [[{ categoryName: 'None', score: 0.9 }]] };
      window.msiGestureRecognizerStub = { recognizeForVideo: () => window.__ssG };
      const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').fillRect(0, 0, 8, 8);
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.resolve(c.captureStream()) }, configurable: true });
      showPage('stopSign');
      Object.defineProperty(document.getElementById('ssVideo'), 'readyState', { value: 4, configurable: true });
    });
    await page.click('#ssStart');
    await page.waitForSelector('#ssPalmCue.howto-palm-cue', { timeout: 3000 });
    eq(await page.evaluate(() => document.querySelectorAll('#stopSignPage .howto-steps li')[1].classList.contains('howto-step-active')), true, 'Stop! hint highlights step 1 + shows palm cue');
    await page.evaluate(() => { window.__ssG = { gestures: [[{ categoryName: 'Open_Palm', score: 0.9 }]] }; });
    await page.waitForTimeout(300);
    eq(await page.evaluate(() => !!document.getElementById('ssPalmCue')), false, 'detecting Open_Palm clears palm cue');
    await page.evaluate(() => { showPage('welcome'); delete window.msiGestureRecognizerStub; delete window.__ssG; });

    // 2. Emotion Mirror: face part cue highlights #emTarget after 8s without match
    await page.evaluate(() => {
      window.faceapi = {
        TinyFaceDetectorOptions: function () {},
        nets: { tinyFaceDetector: { loadFromUri: () => Promise.resolve() }, faceExpressionNet: { loadFromUri: () => Promise.resolve() } },
        detectSingleFace: () => ({ withFaceExpressions: () => Promise.resolve({ expressions: { neutral: 0.9 } }) })
      };
      const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').fillRect(0, 0, 8, 8);
      Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.resolve(c.captureStream()) }, configurable: true });
      showPage('emotionMirror');
      Object.defineProperty(document.getElementById('emVideo'), 'readyState', { value: 4, configurable: true });
    });
    await page.click('#emStart');
    await page.waitForSelector('#emPartCue', { timeout: 3000 });
    eq(await page.evaluate(() => [
      document.getElementById('emTarget').classList.contains('howto-cue-ring'),
      document.querySelectorAll('#emotionMirrorPage .howto-steps li')[2].classList.contains('howto-step-active')
    ]), [true, true], 'Emotion Mirror highlights target face & step 2');
    await page.click('#emotionMirrorPage .em-face[data-emo="Sad"]');
    eq(await page.evaluate(() => !!document.getElementById('emPartCue')), false, 'choosing another face clears mirror cue');
    await page.evaluate(() => { showPage('welcome'); delete window.faceapi; });

    // 3. Balloon: step 2 ("hold the balloon") cue on page AND in Calm dialog, cleared on pointerdown
    await page.evaluate(() => showPage('deepBreathing'));
    await page.click('#bbToggle');
    await page.waitForSelector('#bbBalloon.howto-cue-ring', { timeout: 3000 });
    eq(await page.evaluate(() => document.querySelectorAll('#bbPanel .howto-steps li')[2].classList.contains('howto-step-active')), true, 'Balloon page highlights hold step');
    const boxP = await page.locator('#bbBalloon').boundingBox();
    await page.mouse.move(boxP.x + boxP.width / 2, boxP.y + boxP.height / 2);
    await page.mouse.down();
    await page.mouse.up();
    eq(await page.evaluate(() => document.getElementById('bbBalloon').classList.contains('howto-cue-ring')), false, 'holding clears balloon page cue');

    await page.evaluate(() => { document.getElementById('calmBtn').click(); });
    await page.click('#calmBalloonBtn');
    await page.waitForSelector('#cbbBalloon.howto-cue-ring', { timeout: 3000 });
    eq(await page.evaluate(() => document.querySelectorAll('#cbbPanel .howto-steps li')[2].classList.contains('howto-step-active')), true, 'Calm dialog balloon highlights hold step');
    await page.click('#calmReady');

    await page.evaluate(() => { window.msiActivityHintDelayMs = 8000; window.msiAutoDemoDelayMs = 12000; showPage('welcome'); });
  });

  await test('Game guides: reduced motion / Softer screen renders still picture without animations', async () => {
    await page.evaluate(() => {
      document.documentElement.classList.add('msi-soft');
      localStorage.setItem('msiHowSeen', JSON.stringify({ 'stop-sign': 1, 'open_stop-sign': 1 }));
      showPage('stopSign');
      window.msiGuideHint('stop-sign', 1, { silent: true });
    });
    const st = await page.evaluate(() => ({
      noFloat: !document.querySelector('.howto-float-hand'),
      stillCue: !!document.querySelector('#ssPalmCue.is-still'),
      staticBadge: !!document.querySelector('#stopSignPage .howto-step-active .howto-static-cue'),
      animName: document.querySelector('#ssPalmCue .howto-palm-arc') ? getComputedStyle(document.querySelector('#ssPalmCue .howto-palm-arc')).animationName : ''
    }));
    eq(st.noFloat, true, 'no floating moving hand in softer screen');
    eq(st.stillCue, true, 'palm cue has still class');
    eq(st.staticBadge, true, 'active step renders still picture badge');
    ok(st.animName === 'none' || st.animName === '', 'animation disabled in softer screen: ' + st.animName);

    await page.click('#stopSignPage .howto-replay');
    await page.waitForSelector('#liveDemo .ld-palm-demo.is-still', { timeout: 5000 });
    eq(await page.evaluate(() => [
      !!document.querySelector('#liveDemo .ld-f'),
      !!document.querySelector('#liveDemo .ld-palm-demo.is-still')
    ]), [false, true], 'liveDemo shows still picture without moving finger in softer screen');
    await page.click('#liveDemo .ld-stop');
    await page.evaluate(() => { document.documentElement.classList.remove('msi-soft'); showPage('welcome'); localStorage.removeItem('msiHowSeen'); });
  });

  await test('Game guides: hesitation hint never fires while guide (.howto-steps) or dialog is open', async () => {
    await page.evaluate(() => {
      window.msiActivityHintDelayMs = 100;
      window.msiAutoDemoDelayMs = 100;
      localStorage.removeItem('msiHowSeen');
      showPage('privacyHouse'); // first visit -> guide (.howto-steps) is already open
    });
    await page.waitForTimeout(650);
    eq(await page.evaluate(() => !!document.querySelector('#privacyHousePage .howto-step-active, #privacyHousePage .howto-cue-ring')), false, 'no hint while guide open');

    await page.click('#privacyHousePage .howto-got');
    await page.evaluate(() => document.getElementById('calmBtn').click());
    await page.waitForTimeout(650);
    eq(await page.evaluate(() => !!document.querySelector('#privacyHousePage .howto-step-active, #privacyHousePage .howto-cue-ring')), false, 'no page hint while Calm dialog open');
    await page.click('#calmReady');
    await page.evaluate(() => { window.msiActivityHintDelayMs = 8000; window.msiAutoDemoDelayMs = 12000; showPage('welcome'); localStorage.removeItem('msiHowSeen'); });
  });



  await test('Translations: en, my and zh have identical keys', async () => {
    const r = await page.evaluate(() => {
      const k = (l) => Object.keys(translations[l]); const en = new Set(k('en')), out = {};
      for (const l of ['my', 'zh']) { const s = new Set(k(l)); out[l] = { missing: [...en].filter((x) => !s.has(x)), extra: [...s].filter((x) => !en.has(x)) }; }
      return out;
    });
    eq(r, { my: { missing: [], extra: [] }, zh: { missing: [], extra: [] } });
  });

  await test('Traffic-light scenarios: valid answers, and text and feedback in all languages', async () => {
    const bad = await page.evaluate(() => {
      const bad = [];
      scenarioData.forEach((s) => {
        if (!['green', 'yellow', 'red'].includes(s.answer)) bad.push('bad answer ' + s.image);
        ['en', 'my', 'zh'].forEach((l) => {
          if (!scenarioTexts[l][s.image]) bad.push('no text ' + l + ' ' + s.image);
          if (!scenarioFeedbacks[l][s.image]) bad.push('no feedback ' + l + ' ' + s.image);
        });
      });
      return bad;
    });
    eq(bad, []);
  });

  await test('Boundaries questions: text and feedback exist in every language', async () => {
    const bad = await page.evaluate(() => {
      const bad = [];
      boundariesQuestions.forEach((q, i) => {
        if (typeof q.correctAnswer !== 'boolean') bad.push('q' + i + ' correctAnswer not boolean');
        ['en', 'my', 'zh'].forEach((l) => {
          if (!translations[l][q.questionKey]) bad.push(l + ' ' + q.questionKey);
          if (!translations[l][q.feedbackKey]) bad.push(l + ' ' + q.feedbackKey);
        });
      });
      return bad;
    });
    eq(bad, []);
  });

  await test('Every image file referenced by the app exists', async () => {
    const html = appSource();
    const dir = path.dirname(APP_FILE);
    const refs = new Set([...html.matchAll(/['"(]([^'"()<>\n\\]+\.(?:jpg|jpeg|png|m4a|mp3))['")]/gi)].map((m) => m[1]).filter((f) => !/^(https?:|data:)/.test(f)));
    const missing = [...refs].filter((f) => {
      const rel = f.replace(/^\.\//, '');
      return !fs.existsSync(path.join(dir, rel)) && !fs.existsSync(path.join(dir, 'girl', rel)) && !fs.existsSync(path.join(dir, 'boy', rel));
    });
    eq(missing, [], 'missing files');
  });

  // Every page, in every language: showPage must not throw and the page must not be blank.
  const srcLines = appSource().split('\n'), at = srcLines.findIndex((l) => l.startsWith('function showPage(')); // showPage and the lines after it
  const pageIds = srcLines.slice(at, at + 680).join('\n')
    .match(/pageId === '([A-Za-z0-9]+)'/g).map((s) => s.match(/'(.+)'/)[1]).filter((v, i, a) => a.indexOf(v) === i && !['welcome', 'parentPortal', 'progressReport', 'parentHandbook', 'parentHandbookPage2', 'parentHandbookPage3', 'parentHandbookPage4'].includes(v));
  for (const lang of ['en', 'my', 'zh']) {
    await test('All ' + pageIds.length + ' pages open without errors in ' + lang, async () => {
      await page.evaluate((l) => { updateLanguage(l); }, lang);
      const problems = [];
      for (const id of pageIds) {
        try {
          await page.evaluate((i) => { showPage(i); }, id);
          await page.waitForTimeout(25);
          const visibleText = await page.evaluate(() => {
            const els = [...document.querySelectorAll('body > div[id], main > div[id]')].filter((e) => e.offsetHeight > 0 && !/Modal|Popup|popup|recBar|setupWizard|photoBar|reviewBar|langBox/.test(e.id));
            return els.map((e) => e.innerText.trim()).join('').length;
          });
          if (!visibleText) problems.push(id + ': blank');
        } catch (e) { problems.push(id + ': ' + e.message); }
        const errs = pageErrors.splice(0); if (errs.length) problems.push(id + ': ' + errs.join(' | '));
      }
      eq(problems, []);
    });
  }
  await page.evaluate(() => updateLanguage('en'));

  await test('Visible images on key pages load (no broken pictures)', async () => {
    const broken = [];
    for (const id of ['greenLight', 'yellowLight', 'redLight', 'typesOfTouch', 'shower', 'toilet', 'situations', 'scenario', 'boundariesRules']) {
      await page.evaluate((i) => showPage(i), id);
      await page.waitForTimeout(250);
      const bad = await page.evaluate(() => [...document.images].filter((im) => im.offsetParent !== null && im.getAttribute('src') && !im.src.startsWith('data:') && im.complete && im.naturalWidth === 0).map((im) => im.getAttribute('src')));
      bad.forEach((b) => broken.push(id + ': ' + b));
    }
    eq(broken, []);
  });

  await test('Scenario quiz: right answer is celebrated green, wrong answer red, feedback shown', async () => {
    await page.evaluate(() => { showPage('scenario'); });
    await page.waitForTimeout(300);
    const first = await page.evaluate(() => shuffledScenarios[currentScenarioIndex].answer);
    const wrong = ['green', 'yellow', 'red'].find((c) => c !== first);
    await page.evaluate((a) => selectAnswer(a), wrong);
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('feedbackText')).color), 'rgb(229, 27, 13)', 'wrong = red text');
    await page.evaluate(() => loadCurrentScenario());
    await page.evaluate((a) => selectAnswer(a), first);
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('feedbackText')).color), 'rgb(53, 122, 56)', 'right = green text');
    ok(await page.isVisible('#feedbackContainer'), 'feedback visible');
    noErrors();
  });

  await test('Scenario quiz: progress counts within a round of 5 and Next advances it', async () => {
    await page.evaluate(() => { showPage('scenario'); });
    await page.waitForTimeout(300);
    eq((await page.textContent('#scenarioProgress')).trim(), '1 / 5');
    await page.evaluate(() => loadNextScenario());
    eq((await page.textContent('#scenarioProgress')).trim(), '2 / 5');
    noErrors();
  });

  await test('Boundaries quiz: answers are scored once and the last question hides the arrow', async () => {
    await page.evaluate(() => { showPage('boundariesRules'); currentBoundariesIndex = 0; loadBoundariesQuestion(); });
    const correct = await page.evaluate(() => boundariesQuestions[0].correctAnswer);
    await page.evaluate((c) => checkBoundariesAnswer(c), correct);
    const col = await page.evaluate((c) => getComputedStyle(document.getElementById(c ? 'boundariesYesBtn' : 'boundariesNoBtn')).borderColor, correct);
    eq(col, 'rgb(53, 122, 56)');
    await page.evaluate((c) => checkBoundariesAnswer(!c), correct); // second tap is ignored
    eq(await page.evaluate((c) => getComputedStyle(document.getElementById(c ? 'boundariesNoBtn' : 'boundariesYesBtn')).borderColor, correct) !== 'rgb(229, 27, 13)', true, 'second tap ignored');
    await page.evaluate(() => { currentBoundariesIndex = boundariesQuestions.length - 1; loadBoundariesQuestion(); checkBoundariesAnswer(true); });
    ok(await page.evaluate(() => !!document.querySelector('#msiChoicePopup #boundariesNextQuestionBtn')), 'answer popup button');
    await page.evaluate(() => document.getElementById('boundariesNextQuestionBtn').click()); // last question: its Next opens the round-finished popup
    ok(await page.evaluate(() => !!document.getElementById('srNext')), 'round popup after the last question');
    noErrors();
  });

  await test('Language switch updates the welcome page text', async () => {
    await page.evaluate(() => { showPage('welcome'); updateLanguage('zh'); });
    ok(/[一-鿿]/.test(await page.innerText('#welcome')), 'Chinese text shown');
    await page.evaluate(() => updateLanguage('en'));
    noErrors();
  });

  // ---- Mini-games (app/games.js) ----
  await test('Games: nextStep gives correct, hint, reveal', async () => {
    eq(await page.evaluate(() => [msiGames.nextStep(0, true), msiGames.nextStep(0, false), msiGames.nextStep(1, false)]), ['correct', 'hint', 'reveal']);
  });

  await test('Games: a module shows its own Games card, separate from the lessons, that opens the games list', async () => {
    await page.evaluate(() => { showPage('contents'); document.querySelectorAll('#contents .menu-card')[1].click(); });
    eq(await page.evaluate(() => !!document.getElementById('gamesCard')), true, 'card after Contents > Module 2');
    await page.evaluate(() => document.getElementById('gamesCard').click());
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('gamesListPage')).display), 'block');
    eq(await page.evaluate(() => document.querySelectorAll('.game-card').length), await page.evaluate(() => msiGames.listFor(2).length));
    noErrors();
  });

  await test('Game 2.1: round has 5 items drawn from scenarioData with buckets green/yellow/red', async () => {
    const r = await page.evaluate(() => {
      const g = msiGames.listFor(2).find((x) => x.id === '2-1-sort'); if (!g) return null;
      const round = g.build();
      return { n: round.items.length, ok: round.cards.every((c) => ['green', 'yellow', 'red'].includes(c.answer) && scenarioData.some((s) => s.image === c.image && s.answer === c.answer)), buckets: round.buckets };
    });
    ok(r, 'game 2-1-sort is registered');
    eq(r.n, 5); ok(r.ok, 'cards come from scenarioData'); eq(r.buckets, ['green', 'yellow', 'red']);
  });

  await test('Game 2.1: wrong then wrong reveals the answer and the item counts as done', async () => {
    await page.evaluate(() => msiGames.open('2-1-sort'));
    const card = await page.evaluate(() => { const c = document.querySelector('.sort-card'); c.click(); return c.dataset.answer; });
    const wrong = ['green', 'yellow', 'red'].filter((b) => b !== card);
    await page.evaluate((b) => document.querySelector('.sort-bucket[data-bucket="' + b + '"]').click(), wrong[0]);
    ok((await page.textContent('#gameHint')).trim().length > 0, 'hint shown after first wrong tap');
    eq((await page.textContent('#gameDots')).trim(), '1 of 5');
    await page.waitForTimeout(450);
    await page.evaluate((b) => document.querySelector('.sort-bucket[data-bucket="' + b + '"]').click(), wrong[1]);
    eq((await page.textContent('#gameDots')).trim(), '1 of 5'); // the counter moves on Next, not under the old picture
    eq(await page.evaluate(() => document.querySelectorAll('.sort-card.done').length), 1);
    await page.evaluate(() => document.querySelector('#sortNext').click());
    eq((await page.textContent('#gameDots')).trim(), '2 of 5');
    noErrors();
  });

  await test('Game 2.1: a choice shows question-specific feedback, and the right one gives a short you/your recap', async () => {
    await page.evaluate(() => msiGames.forget && msiGames.forget());
    await page.evaluate(() => msiGames.open('2-1-sort'));
    const info = await page.evaluate(() => { const c = document.querySelector('.sort-card'); c.click(); return { id: c.dataset.id, ans: c.dataset.answer }; });
    const wrong = ['green', 'yellow', 'red'].find((b) => b !== info.ans);
    await page.evaluate((b) => document.querySelector('.sort-bucket[data-bucket="' + b + '"]').click(), wrong);
    const w = (await page.textContent('#gameHint')).trim();
    eq(w, await page.evaluate(({ id, ans, wrong }) => msiGameFeedback.wrong('2-1-sort', id, wrong, { answer: ans }), { id: info.id, ans: info.ans, wrong }));
    await page.waitForTimeout(450);
    await page.evaluate((b) => document.querySelector('.sort-bucket[data-bucket="' + b + '"]').click(), info.ans);
    eq((await page.textContent('#gameHint')).replace(/^✓\s*/, '').trim(), await page.evaluate(({ id, ans }) => { const T = translations[currentLang] || translations.en; return T.gamesYes + ' ' + msiGameFeedback.right('2-1-sort', id, { answer: ans }); }, { id: info.id, ans: info.ans }));
    noErrors();
  });

  await test('Game 2.2: correct order is say no, move away, tell', async () => {
    const r = await page.evaluate(() => { const g = msiGames.listFor(2).find((x) => x.id === '2-2-order'); return g ? g.build().steps : null; });
    ok(r, 'game 2-2-order is registered');
    eq(r, ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg']);
  });

  await test('Game 2.2: tapping steps out of order shows a hint, not a failure', async () => {
    await page.evaluate(() => msiGames.open('2-2-order'));
    const click = (img) => page.evaluate((i) => document.querySelector('.order-card[data-id="' + i + '"]').click(), img);
    await click('2.4 tell mom.jpg'); // wrong first step
    ok((await page.textContent('#gameHint')).trim().length > 0, 'hint after a wrong tap');
    eq((await page.textContent('#gameDots')).trim(), '1 of 3');
    await click('2.4 say no.jpg'); // right
    eq((await page.textContent('#gameDots')).trim(), '2 of 3');
    await click('2.4 run.jpg'); await click('2.4 tell mom.jpg');
    eq(await page.evaluate(() => document.getElementById('orderNext').style.display !== 'none'), true, 'order game holds on Finish button after final step');
    await page.evaluate(() => document.getElementById('orderNext').click());
    ok((await page.textContent('#gameResult')).includes('⭐'), 'finished with a star');
    noErrors();
  });

  await test('Sort game answer popup: 1st wrong tap opens nothing, 2nd wrong tap opens a reveal popup with the rule and one Next', async () => {
    await page.evaluate(() => { updateLanguage('en'); msiUxSet({ promptMode: 'off' }); msiGames.open('2-1-sort', 1); });
    const wrongTap = () => page.evaluate(() => { const c = document.querySelector('.sort-card'); const b = [...document.querySelectorAll('.sort-bucket')].find((x) => x.dataset.bucket !== c.dataset.answer && !x.dataset.out); b.click(); });
    await page.evaluate(() => { document.querySelector('#sortNext') && document.querySelector('#sortNext').click(); }); // watch-first "Got it" if shown
    await wrongTap();
    eq(await page.evaluate(() => !!document.getElementById('msiChoicePopup')), false, 'no popup after the first wrong tap');
    await page.waitForTimeout(450);
    await wrongTap();
    const r = await page.evaluate(() => {
      const d = document.getElementById('msiChoicePopup');
      return { open: !!d, tone: d && d.className.includes('msi-pop-reveal'), btns: d ? [...d.querySelectorAll('.msi-pop-choices button')].map((b) => b.id) : [], hint: document.getElementById('gameHint').textContent.replace('✓', '').trim(), text: d ? d.textContent : '' };
    });
    ok(r.open && r.tone, 'reveal popup opened'); eq(r.btns, ['sortNext']); ok(r.text.includes(r.hint.replace(/^This is the right answer\.\s*/, '').slice(0, 20)), 'popup carries the rule text: ' + r.text);
    await page.evaluate(() => document.getElementById('sortNext').click());
    eq(await page.evaluate(() => [!!document.getElementById('msiChoicePopup'), document.querySelectorAll('.sort-card').length]), [false, 1], 'Next closes it and shows the next picture');
    await page.evaluate(() => msiGames.forget());
    noErrors();
  });

  await test('Sort games show one picture at a time; Next/Finish is pressed by the child; the game ends with a star', async () => {
    await page.evaluate(() => msiGames.open('2-1-types'));
    eq(await page.evaluate(() => document.querySelectorAll('.sort-card').length), 1);
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => { const c = document.querySelector('.sort-card'); document.querySelector('.sort-bucket[data-bucket="' + c.dataset.answer + '"]').click(); });
      const n = await page.evaluate(() => { const x = document.querySelector('#sortNext'); const shown = !!x && x.style.display !== 'none'; const txt = x ? x.textContent : ''; if (shown) x.click(); return { shown, txt }; });
      eq(n.shown, true);
      if (i === 3) ok(n.txt.includes('Finish'), 'final card shows Finish button: ' + n.txt);
    }
    ok((await page.textContent('#gameResult')).includes('⭐'), 'finished');
    noErrors();
  });

  await test('Game 2.3: every pair has a picture that exists and labels in en, my, zh', async () => {
    const r = await page.evaluate(() => { const g = msiGames.listFor(2).find((x) => x.id === '2-3-match'); return g ? { pairs: g.build().pairs, tr: ['en', 'my', 'zh'].map((l) => translations[l]) } : null; });
    ok(r, 'game 2-3-match is registered');
    eq(r.pairs.length, 4);
    r.pairs.forEach((p) => { ok(fs.existsSync(path.join(ROOT, 'app', p.id)), 'missing picture ' + p.id); r.tr.forEach((t) => ok(t[p.labelKey], 'missing label ' + p.labelKey)); });
  });

  await test('Game 2.3: matching the right label finishes the pair, a wrong label gives a hint', async () => {
    await page.evaluate(() => msiGames.open('2-3-match'));
    const curId = await page.evaluate(() => document.querySelector('.match-pic').dataset.id);
    const wrongId = await page.evaluate((id) => [...document.querySelectorAll('.match-label')].find((b) => b.dataset.id !== id).dataset.id, curId);
    const tap = (sel, id) => page.evaluate(([s, i]) => document.querySelector(s + '[data-id="' + i + '"]').click(), [sel, id]);
    await tap('.match-label', wrongId); // wrong label
    ok((await page.textContent('#gameHint')).trim().length > 0, 'hint after a wrong label');
    eq((await page.textContent('#gameDots')).trim(), '1 of 4');
    await page.waitForTimeout(450);
    await tap('.match-label', curId); // right label for the current picture
    eq(await page.evaluate(() => document.querySelectorAll('.match-pic.done').length), 1);
    await page.evaluate(() => document.getElementById('matchNext').click());
    eq((await page.textContent('#gameDots')).trim(), '2 of 4');
    noErrors();
  });

  await test('Game 2.4: each scene has exactly one right choice, with a picture and text in en, my, zh', async () => {
    const r = await page.evaluate(() => { const g = msiGames.listFor(2).find((x) => x.id === '2-4-pick'); return g ? { scenes: g.build().scenes, tr: ['en', 'my', 'zh'].map((l) => translations[l]) } : null; });
    ok(r, 'game 2-4-pick is registered');
    eq(r.scenes.length, 3);
    r.scenes.forEach((sc) => {
      eq(sc.choices.filter((c) => c.right).length, 1, 'one right choice in ' + sc.id); eq(sc.choices.length, 3);
      ok(fs.existsSync(path.join(ROOT, 'app', sc.id)), 'missing picture ' + sc.id);
      r.tr.forEach((t) => { ok(t[sc.sceneKey], 'missing ' + sc.sceneKey); sc.choices.forEach((c) => ok(t[c.key], 'missing ' + c.key)); });
    });
  });

  await test('Game 1.2 (public or private place): 4 pictures, 2 per bucket, labels in en, my, zh', async () => {
    const r = await page.evaluate(() => {
      const g = msiGames.games.find((x) => x.id === '1-2-place'); if (!g) return { missing: true };
      const round = g.build(), langs = {};
      for (const l of ['en', 'my', 'zh']) { updateLanguage(l); msiGames.open('1-2-place'); langs[l] = [...document.querySelectorAll('#gamePlayPage .sort-bucket')].map((b) => b.textContent.trim()); }
      updateLanguage('en');
      return { n: round.cards.length, buckets: round.buckets, answers: round.cards.map((c) => c.answer).sort(), langs, module: g.module };
    });
    ok(!r.missing, 'game exists'); eq(r.n, 4); eq(r.buckets, ['public', 'private']); eq(r.answers, ['private', 'private', 'public', 'public']); eq(r.module, 1);
    ok(Object.values(r.langs).every((a) => a.length === 2 && a.every((x) => x.length > 2 && !/undefined/.test(x))), 'labels set in every language');
    noErrors();
  });

  await test('Game 3.2 (body clues): up to two pictures per feeling, 4 buckets, labels in en, my, zh', async () => {
    const r = await page.evaluate(() => {
      const g = msiGames.games.find((x) => x.id === '3-2-body'); if (!g) return { missing: true };
      const round = g.build(), langs = {};
      for (const l of ['en', 'my', 'zh']) { updateLanguage(l); msiGames.open('3-2-body'); langs[l] = [...document.querySelectorAll('#gamePlayPage .sort-bucket')].map((b) => b.textContent.trim()); }
      updateLanguage('en');
      return { n: round.cards.length, answers: round.cards.map((c) => c.answer).sort(), langs, module: g.module };
    });
    ok(!r.missing, 'game exists'); eq(r.n, 6); eq(r.answers, ['angry', 'happy', 'happy', 'sad', 'scared', 'scared']); eq(r.module, 3);
    ok(Object.values(r.langs).every((a) => a.length === 4 && a.every((x) => x.length > 2 && !/undefined/.test(x))), 'labels set in every language');
    noErrors();
  });

  for (const [gid, mod, sub, count] of [['4-1-change', 4, '4-1', 3], ['5-1-people', 5, '5-1', 3]]) {
    await test('Game ' + gid + ': ' + count + ' pairs with pictures and labels in en, my, zh; topic ' + sub + ' ends with it', async () => {
      const r = await page.evaluate(async ([id, sb]) => {
        const g = msiGames.games.find((x) => x.id === id); if (!g) return { missing: true };
        const round = g.build(), langs = {}, imgs = [];
        for (const l of ['en', 'my', 'zh']) { updateLanguage(l); msiGames.open(id); langs[l] = [...document.querySelectorAll('#gamePlayPage .sort-bucket')].map((b) => b.textContent.trim()); }
        updateLanguage('en');
        for (const p of round.cards) imgs.push(await new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = p.image; }));
        return { n: round.cards.length, imgs, langs, module: g.module };
      }, [gid, sub]);
      ok(!r.missing, 'game exists'); eq(r.n, count); eq(r.module, mod); ok(r.imgs.every(Boolean), 'every picture loads');
      ok(Object.values(r.langs).every((a) => a.length === count && a.every((x) => x.length > 1 && !/undefined/.test(x))), 'labels set in every language');       noErrors();
    });
  }

  for (const [gid, mod, sub] of [['3-3-pick', 3, '3-3'], ['5-2-pick', 5, '5-2']]) {
    await test('Game ' + gid + ': 3 scenes, one right choice each, pictures load, labels in en, my, zh; topic ' + sub + ' ends with it', async () => {
      const r = await page.evaluate(async ([id, sb]) => {
        const g = msiGames.games.find((x) => x.id === id); if (!g) return { missing: true };
        const round = g.build(), langs = {}, imgs = [];
        for (const l of ['en', 'my', 'zh']) { updateLanguage(l); msiGames.open(id); langs[l] = [...document.querySelectorAll('#gamePlayPage .pick-choice')].map((b) => b.textContent.trim()).concat(document.querySelector('#gamePlayHost span').textContent); }
        updateLanguage('en');
        for (const sc of round.scenes) imgs.push(await new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = sc.id; }));
        return { n: round.scenes.length, rights: round.scenes.map((sc) => sc.choices.filter((c) => c.right).length), imgs, langs, module: g.module };
      }, [gid, sub]);
      ok(!r.missing, 'game exists'); eq(r.n, 3); eq(r.rights, [1, 1, 1]); eq(r.module, mod); ok(r.imgs.every(Boolean), 'every picture loads');
      ok(Object.values(r.langs).every((a) => a.length === 4 && a.every((x) => x.length >= 2 && !/undefined/.test(x) && x !== 'pickS1')), 'text set in every language');
      noErrors();
    });
  }

  await test('Game 3.1 (name the feeling): two different faces per feeling, labels in en, my, zh', async () => {
    const r = await page.evaluate(async () => {
      const g = msiGames.games.find((x) => x.id === '3-1-face'); if (!g) return { missing: true };
      const round = g.build(), langs = {};
      for (const l of ['en', 'my', 'zh']) { updateLanguage(l); msiGames.open('3-1-face'); langs[l] = [...document.querySelectorAll('#gamePlayPage .sort-bucket')].map((b) => b.textContent.trim()).concat(document.querySelector('#gamePrompt span').textContent); }
      updateLanguage('en');
      const imgs = []; for (const c of round.cards) imgs.push(await new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = c.image; }));
      return { answers: round.cards.map((c) => c.answer).sort(), imgs, langs };
    });
    ok(!r.missing, 'game exists'); eq(r.answers, ['angry', 'angry', 'happy', 'happy', 'sad', 'sad', 'scared', 'scared']); ok(r.imgs.every(Boolean), 'every picture loads');
    ok(Object.values(r.langs).every((a) => a.length === 5 && a.every((x) => x.length > 2 && !/undefined|facePrompt/.test(x))), 'text set in every language');
    noErrors();
  });

  await test('Game 2.1 safety: the sort game never shows private-part or threat scenes, and has all three colours', async () => {
    const r = await page.evaluate(() => { const g = msiGames.games.find((x) => x.id === '2-1-sort'); const bad = /private|show himself|hush|look|touch him|teach|haircut|market|teacher/; let leaked = 0, colours = 0; for (let i = 0; i < 60; i++) { const c = g.build().cards; if (c.some((x) => bad.test(x.image))) leaked++; if (new Set(c.map((x) => x.answer)).size === 3) colours++; } return { leaked, colours }; });
    eq(r.leaked, 0); eq(r.colours, 60);
  });

  await test('Game 2.4: Module 2 now lists 5 games', async () => {
    eq(await page.evaluate(() => msiGames.listFor(2).map((g) => g.id)), ['2-1-sort', '2-1-types', '2-2-order', '2-3-match', '2-4-pick']);
  });

  const gameBtn = (sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
  const dots = async () => (await page.textContent('#gameDots')).trim();

  await test('Games review: double-tapping a right answer counts one answer', async () => {
    await page.evaluate(() => { localStorage.removeItem('msiProgress'); msiGames.open('2-4-pick'); });
    await page.evaluate(() => { const right = [...document.querySelectorAll('.pick-choice')].find((b) => /Say NO|Stop|Tell a teacher/.test(b.textContent)); right.click(); right.click(); });
    await page.waitForTimeout(600); // progress saves a moment after the tap
    eq(await page.evaluate(() => JSON.parse(localStorage.getItem('msiProgress')).quiz['g:2-4-pick'].a), 1);
    await page.evaluate(() => document.querySelector('#pickNext').click());
    eq(await dots(), '2 of 3');
  });

  await test('Games review: switching language mid-game keeps progress', async () => {
    await page.evaluate(() => msiGames.open('2-2-order'));
    await gameBtn('.order-card[data-id="2.4 say no.jpg"]');
    eq(await dots(), '2 of 3');
    await page.evaluate(() => updateLanguage('zh'));
    ok(/共/.test(await dots()) && /2/.test(await dots()), 'dots in Chinese keep the count: ' + await dots());
    eq(await page.evaluate(() => document.querySelectorAll('.order-card.done').length), 1);
    ok(/[一-鿿]/.test(await page.textContent('#gamePrompt')), 'prompt is Chinese');
    await page.evaluate(() => updateLanguage('en'));
    noErrors();
  });

  await test('Games review: Back from a game returns to that module games list', async () => {
    await page.evaluate(() => msiGames.open('2-3-match'));
    await page.evaluate(() => document.querySelector('#gamePlayPage button').click());
    eq(await page.evaluate(() => [getComputedStyle(document.getElementById('gamesListPage')).display, getComputedStyle(document.getElementById('gamePlayPage')).display]), ['block', 'none']);
  });

  await test('Games review: playing again resets progress and the result', async () => {
    await page.evaluate(() => msiGames.open('2-2-order'));
    for (const id of ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg']) await gameBtn('.order-card[data-id="' + id + '"]');
    await page.evaluate(() => document.getElementById('orderNext').click());
    ok((await page.textContent('#gameResult')).includes('⭐'), 'finished');
    await page.evaluate(() => msiGames.open('2-2-order'));
    eq(await dots(), '1 of 3'); eq((await page.textContent('#gameResult')).trim(), '');
  });

  await test('Games review: Focus Mode switches the shake animation off', async () => {
    await page.evaluate(() => { msiGames.open('2-1-sort'); document.body.classList.add('focus-mode'); document.querySelector('.sort-card').click(); });
    const wrong = await page.evaluate(() => { const a = document.querySelector('.sort-card').dataset.answer; return ['green', 'yellow', 'red'].find((b) => b !== a); });
    await page.evaluate((b) => document.querySelector('.sort-bucket[data-bucket="' + b + '"]').click(), wrong);
    eq(await page.evaluate(() => getComputedStyle(document.querySelector('.sort-card')).animationName), 'none');
    await page.evaluate(() => document.body.classList.remove('focus-mode'));
  });

  await test('Games review: every game control is labelled and at least 48px tall', async () => {
    const bad = [];
    for (const id of ['2-1-sort', '2-2-order', '2-3-match', '2-4-pick']) {
      await page.evaluate((i) => msiGames.open(i), id);
      bad.push(...await page.evaluate((i) => [...document.querySelectorAll('#gamePlayPage button')].filter((b) => b.offsetParent !== null && (b.offsetHeight < 47.5 || !(b.getAttribute('aria-label') || b.textContent.trim()))).map((b) => i + ': ' + (b.className || b.textContent) + ' h=' + b.offsetHeight), id));
    }
    eq(bad, []);
  });

  const finishInPage = (id) => {
    const $ = (s) => document.querySelector(s);
    if (id === '2-1-sort') for (let i = 0; i < 5; i++) { const c = $('.sort-card'); $('.sort-bucket[data-bucket="' + c.dataset.answer + '"]').click(); const n = $('#sortNext'); if (n && n.style.display !== 'none') n.click(); }
    if (id === '2-2-order') { ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg'].forEach((i) => $('.order-card[data-id="' + i + '"]').click()); const n = $('#orderNext'); if (n && n.style.display !== 'none') n.click(); }
    if (id === '2-3-match') for (let i = 0; i < 4; i++) { const p = $('.match-pic'); if (!p) break; $('.match-label[data-id="' + p.dataset.id + '"]').click(); const n = $('#matchNext'); if (n && n.style.display !== 'none') n.click(); }
    if (id === '2-4-pick') for (let i = 0; i < 3; i++) { $('.pick-choice[data-key="pickSayNoMove"],.pick-choice[data-key="pickStop"],.pick-choice[data-key="pickTellAdult"]').click(); const n = $('#pickNext'); if (n && n.style.display !== 'none') n.click(); }
    return document.getElementById('gameResult').textContent;
  };

  await test('Games: a weak game shows up in the Learning Report by its title, in en and zh', async () => {
    await page.evaluate(() => { for (let i = 0; i < 4; i++) msiRecord('g:2-1-sort', 'x' + i + '.jpg', false); showPage('progressReport'); });
    ok((await page.innerText('#progressReportPage')).includes('Green, Yellow or Red?'), 'English title in report');
    ok(!(await page.innerText('#progressReportPage')).includes('g:2-1-sort'), 'no raw key in report');
    await page.evaluate(() => { updateLanguage('zh'); showPage('progressReport'); });
    ok((await page.innerText('#progressReportPage')).includes('绿灯、黄灯还是红灯？'), 'Chinese title in report');
    await page.evaluate(() => updateLanguage('en'));
    noErrors();
  });

  for (const lang of ['en', 'my', 'zh']) {
    await test('Games: every Module 2 game can be played to the end in ' + lang, async () => {
      await page.evaluate((l) => updateLanguage(l), lang);
      for (const id of ['2-1-sort', '2-2-order', '2-3-match', '2-4-pick']) {
        await page.evaluate((id) => msiGames.open(id), id);
        const result = await page.evaluate(finishInPage, id);
        ok(result.includes('⭐'), id + ' did not finish in ' + lang + ': ' + result);
      }
      await page.evaluate(() => updateLanguage('en'));
      noErrors();
    });
  }

  await test('Games fix: a fast double-tap on a wrong answer counts once (hint, not reveal)', async () => {
    await page.evaluate(() => msiGames.open('2-4-pick'));
    await page.evaluate(() => { const w = [...document.querySelectorAll('.pick-choice')].find((b) => !/pickSayNoMove|pickStop|pickTellAdult/.test(b.dataset.key)); w.click(); w.click(); });
    eq(await dots(), '1 of 3'); ok((await page.textContent('#gameHint')).trim().length > 0, 'hint still showing');
    await page.waitForTimeout(450);
    await page.evaluate(() => { const w = [...document.querySelectorAll('.pick-choice')].find((b) => !/pickSayNoMove|pickStop|pickTellAdult/.test(b.dataset.key)); w.click(); });
    await page.evaluate(() => document.querySelector('#pickNext').click());
    eq(await dots(), '2 of 3');
  });

  await test('Sort games: Next clears the old feedback; a language switch keeps the answered picture and its Next', async () => {
    await page.evaluate(() => msiGames.open('4-1-change'));
    eq(await page.evaluate(() => document.querySelectorAll('.sort-card').length), 1);
    const id1 = await page.evaluate(() => { const c = document.querySelector('.sort-card'); document.querySelector('.sort-bucket[data-bucket="' + c.dataset.answer + '"]').click(); return c.dataset.id; });
    await page.evaluate(() => updateLanguage('my'));
    eq(await page.evaluate(() => document.querySelector('.sort-card').dataset.id), id1);
    ok(await page.evaluate(() => document.querySelector('#sortNext').style.display !== 'none'), 'Next still there after the switch');
    await page.evaluate(() => { updateLanguage('en'); document.querySelector('#sortNext').click(); });
    eq((await page.textContent('#gameHint')).trim(), '');
    ok(await page.evaluate((i) => document.querySelector('.sort-card').dataset.id !== i, id1), 'moved to the next picture');
    noErrors();
  });

  await test('Wrong answers say the rule, calmly, in en, my and zh, for every game', async () => {
    const r = await page.evaluate(async () => {
      const out = {};
      for (const l of ['en', 'my', 'zh']) {
        updateLanguage(l); out[l] = [];
        for (const g of msiGames.games) {
          msiGames.open(g.id); await new Promise((res) => setTimeout(res, 20));
          const b = document.querySelector('.sort-bucket,.pick-choice,.match-label,.order-card,.meter-size'); if (!b) { out[l].push(g.id + ':nobutton'); continue; }
          if (g.type === 'sort') { const c = document.querySelector('.sort-card'); [...document.querySelectorAll('.sort-bucket')].find((x) => x.dataset.bucket !== c.dataset.answer).click(); }
          else if (g.type === 'pick') [...document.querySelectorAll('.pick-choice')].find((x) => x.dataset.right !== '1').click();
          else if (g.type === 'match') { const p = document.querySelector('.match-pic'); p.click(); [...document.querySelectorAll('.match-label')].find((x) => x.dataset.id !== p.dataset.id).click(); }
          else if (g.type === 'order') { const wrongStep = g.build().steps.slice(-1)[0]; document.querySelector('.order-card[data-id="' + wrongStep + '"]').click(); }
          else if (g.type === 'meter') { const rightSize = String(g.build().scenes[0].size); [...document.querySelectorAll('.meter-size')].find((x) => x.dataset.size !== rightSize).click(); }
          out[l].push(document.getElementById('gameHint').textContent.trim().length);
        }
      }
      updateLanguage('en'); return out;
    });
    for (const l of ['en', 'my', 'zh']) ok(r[l].every((n) => typeof n === 'number' && n > (l === 'zh' ? 12 : 25)), l + ' hint too short or missing: ' + JSON.stringify(r[l]));
    noErrors();
  });

  await test('Games upgrade: 3 difficulty levels, bidirectional match, Calm Meter, and new module games work cleanly', async () => {
    const r = await page.evaluate(() => {
      const counts = {
        m1: msiGames.listFor(1).map((g) => g.id),
        m3: msiGames.listFor(3).map((g) => g.id),
        m4: msiGames.listFor(4).map((g) => g.id),
        m5: msiGames.listFor(5).map((g) => g.id)
      };
      // Check 3-tier data on existing game (2-4-pick) & hidden tier bar
      msiGames.open('2-4-pick', 1);
      const t1Prompt = document.querySelector('#gamePlayHost span').textContent;
      msiGames.open('2-4-pick', 3);
      const t3Prompt = document.querySelector('#gamePlayHost span').textContent;
      const tierHiddenOk = !document.querySelector('#gameTierBar');
      // One-question-each match (4-1b-care)
      msiGames.open('4-1b-care');
      const picEl = document.querySelector('.match-pic');
      document.querySelector('.match-label[data-id="' + picEl.dataset.id + '"]').click();
      const singleMatched = picEl.classList.contains('done') && document.getElementById('matchNext').style.display !== 'none';
      // Calm meter 2-step flow (3-4-meter)
      msiGames.open('3-4-meter');
      for (let i = 0; i < 3; i++) {
        const scSize = String(msiGames.games.find((x) => x.id === '3-4-meter').build(1).scenes[i].size);
        document.querySelector('.meter-size[data-size="' + scSize + '"]').click();
        document.querySelector('.meter-tool[data-right="1"]').click();
        const nx = document.getElementById('meterNext');
        if (nx && nx.style.display !== 'none') nx.click();
      }
      const meterFinished = document.getElementById('gameResult').textContent.includes('⭐');
      // Emotion Matching (3-1a-match) across 3 progressive levels (one picture at a time, all levels keep visual SVG expressions)
      msiGames.open('3-1a-match', 1);
      const emT1Choices = document.querySelectorAll('.match-label').length;
      const emT1HasViz = [...document.querySelectorAll('.match-label')].every((x) => !!x.querySelector('.opt-viz svg'));
      msiGames.open('3-1a-match', 2);
      const emT2Choices = document.querySelectorAll('.match-label').length;
      msiGames.open('3-1a-match', 3);
      const emT3Labels = [...document.querySelectorAll('.match-label')];
      const emT3HasViz = emT3Labels.every((x) => !!x.querySelector('.opt-viz svg') && !/[😊😢😠😨]/.test(x.textContent));
      for (let i = 0; i < 5; i++) {
        const p = document.querySelector('.match-pic');
        document.querySelector('.match-label[data-id="' + p.dataset.id + '"]').click();
        const nx = document.getElementById('matchNext');
        if (nx && nx.style.display !== 'none') nx.click();
      }
      const emDone = document.getElementById('gameResult').textContent.includes('⭐') && !!msiGames.stat('3-1a-match').tiers[3];
      // Verify visual options (.opt-viz svg/img) across pick, meter, and 4-1b-care
      msiGames.open('4-1b-care', 3);
      const careHasThumbs = [...document.querySelectorAll('.match-label')].every((x) => !!x.querySelector('.opt-viz img'));
      msiGames.open('2-4-pick', 1);
      const pickHasViz = [...document.querySelectorAll('.pick-choice')].every((x) => !!x.querySelector('.opt-viz svg'));
      msiGames.open('3-4-meter', 2);
      const meterHasViz = [...document.querySelectorAll('.meter-size')].every((x) => !!x.querySelector('.meter-bars')) &&
        [...document.querySelectorAll('.meter-tool')].every((x) => !!x.querySelector('.opt-viz svg'));
      return { counts, t1DiffT3: t1Prompt !== t3Prompt, tierHiddenOk, singleMatched, meterFinished, emT1Choices, emT1HasViz, emT2Choices, emT3Count: emT3Labels.length, emT3HasViz, emDone, careHasThumbs, pickHasViz, meterHasViz };
    });
    eq(r.counts.m1, ['1-1-privacy', '1-2-order', '1-2-place']);
    eq(r.counts.m3, ['3-1-face', '3-1a-match', '3-2-body', '3-3-pick', '3-4-meter', '3-5-calm']);
    eq(r.counts.m4, ['4-1-change', '4-1a-hygiene', '4-1b-care', '4-2-care']);
    eq(r.counts.m5, ['5-1-people', '5-1-touch', '5-2-pick', '5-3-consent']);
    ok(r.t1DiffT3, 'tier 1 and tier 3 have different scenarios');
    ok(r.tierHiddenOk, '3-level selector bar is hidden');
    ok(r.singleMatched, 'one-question-each match completes card and shows Next');
    ok(r.meterFinished, 'Calm Meter completes all 3 scenes with star');
    eq([r.emT1Choices, r.emT2Choices, r.emT3Count], [3, 4, 5]);
    ok(r.emT1HasViz, 'Emotion Matching Level 1 shows visual SVG expressions');
    ok(r.emT3HasViz, 'Emotion Matching Level 3 keeps visual SVG expressions with no raw emojis');
    ok(r.emDone, 'Emotion Matching completes Level 3 and updates tier stat');
    ok(r.careHasThumbs, '4-1b-care shows uniform photo thumbnails in options');
    ok(r.pickHasViz, 'pick options show visual SVG illustrations');
    ok(r.meterHasViz, 'Calm Meter shows bars on sizes and visual SVGs on calm tools');
    noErrors();
  });

  await test('Games for autistic learners: first time shows a solved example (not scored), wrong taps are calm, the Rule button always works', async () => {
    await page.evaluate(() => localStorage.removeItem('msi_watched'));
    await page.evaluate(() => msiGames.open('2-1-sort'));
    const first = await page.evaluate(() => document.querySelector('.sort-card').dataset.id);
    ok((await page.textContent('#gameHint')).includes('Watch first'), 'example message');
    await page.evaluate(() => { const c = document.querySelector('.sort-card'); [...document.querySelectorAll('.sort-bucket')].find((b) => b.dataset.bucket !== c.dataset.answer).click(); });
    eq(await page.evaluate(() => document.querySelector('.sort-card').classList.contains('done')), false, 'taps do nothing during the example');
    ok(await page.evaluate(() => { const c = document.querySelector('.sort-card'); return document.querySelector('.sort-bucket[data-bucket="' + c.dataset.answer + '"]').textContent.includes('✓'); }), 'right answer shown');
    await page.evaluate(() => document.getElementById('sortNext').click());
    eq(await page.evaluate(() => document.querySelector('.sort-card').dataset.id), first, 'same picture, now for real');
    await page.evaluate(() => { const c = document.querySelector('.sort-card'); [...document.querySelectorAll('.sort-bucket')].find((b) => b.dataset.bucket !== c.dataset.answer).click(); });
    const hint = await page.textContent('#gameHint');
    ok(hint.includes('Try again') && !hint.includes('✗'), 'calm hint, no cross');
    eq(await page.evaluate(() => document.querySelector('.sort-card').classList.contains('g-shake')), false, 'no shaking');
    await page.evaluate(() => document.getElementById('gameRuleBtn').click());
    ok((await page.textContent('#gameHint')).length > 20, 'rule shown on demand');
    await page.evaluate(() => msiGames.open('2-1-sort'));
    ok(!(await page.textContent('#gameHint')).includes('Watch first'), 'example only the first time');
    await page.evaluate(() => localStorage.setItem('msi_watched', JSON.stringify({ '1-2-place': 1, '2-1-types': 1, '2-1-sort': 1, '3-1-face': 1, '3-2-body': 1, '4-1-change': 1, '5-1-people': 1, '5-1-touch': 1 }))); // later tests start games live
    noErrors();
  });

  await test('Pace: pictures rotate between sessions and two different pictures are drawn per feeling', async () => {
    await page.evaluate(() => msiGames.forget());
    const r = await page.evaluate(() => {
      const g = msiGames.games.find((x) => x.id === '3-1-face'), a = g.build().cards.map((c) => c.image), b = g.build().cards.map((c) => c.image);
      const per = (cards) => cards.reduce((m, c) => (m[c.split(' ')[1]] = new Set([...(m[c.split(' ')[1]] || []), c]), m), {});
      return { a, b, distinct: Object.values(per(a)).every((s) => s.size === 2) };
    });
    ok(r.distinct, 'two different pictures per feeling');
    ok(r.b.some((x) => !r.a.includes(x)), 'the second session brings pictures the first did not show');
    noErrors();
  });

  await test('Pace: the games list shows New, Played or Mastered, and a clean run counts toward Mastered', async () => {
    await page.evaluate(() => { msiGames.forget(); msiGames.showList(3); });
    ok((await page.textContent('#gamesList')).includes('New'), 'new games are marked New');
    await page.evaluate(async () => { for (let k = 0; k < 2; k++) { msiGames.open('3-1-face'); const n = msiGames.games.find((g) => g.id === '3-1-face').build().cards.length; for (let i = 0; i < n; i++) { const c = document.querySelector('.sort-card'); if (document.getElementById('sortNext') && document.getElementById('gameHint').textContent.includes('Watch')) document.getElementById('sortNext').click(); document.querySelector('.sort-bucket[data-bucket="' + document.querySelector('.sort-card').dataset.answer + '"]').click(); const nx = document.getElementById('sortNext'); if (nx && nx.style.display !== 'none') nx.click(); } } });
    eq(await page.evaluate(() => [msiGames.stat('3-1-face').plays, msiGames.stat('3-1-face').clean, msiGames.level('3-1-face')]), [2, 2, 'none']);
    await page.evaluate(() => msiGames.showList(3));
    ok((await page.textContent('#gamesList')).includes('Mastered'), 'two clean runs show Mastered');
    noErrors();
  });

  await test('Pace: the help fades - a glow on the right answer first, then the rule, then nothing; and nothing is lost by waiting', async () => {
    const r = await page.evaluate(async () => {
      msiGames.hintMs = { help: 40, rule: 40 }; msiGames.forget(); const out = {};
      msiGames.open('5-1-people'); await new Promise((x) => setTimeout(x, 150));
      out.help = document.querySelector('.sort-bucket[data-bucket="' + document.querySelector('.sort-card').dataset.answer + '"]').classList.contains('g-pulse');
      out.notScored = !document.querySelector('.sort-card').classList.contains('done');
      msiGames.setStat('5-1-people', (o) => { o.plays = 1; o.clean = 1; }); msiGames.open('5-1-people'); await new Promise((x) => setTimeout(x, 150));
      out.rule = document.getElementById('gameHint').textContent.length > 20;
      msiGames.setStat('5-1-people', (o) => { o.plays = 3; o.clean = 2; }); msiGames.open('5-1-people'); await new Promise((x) => setTimeout(x, 150));
      out.none = document.getElementById('gameHint').textContent === '' && !document.querySelector('.sort-bucket.g-pulse');
      msiGames.hintMs = { help: 3000, rule: 6000 }; return out;
    });
    eq(r, { help: true, notScored: true, rule: true, none: true });
    await page.evaluate(() => msiGames.forget());
    noErrors();
  });

  await test('Pace: the grown-up gets a practise-it-for-real tick in the Learning Report, and the reward picture can be chosen', async () => {
    const r = await page.evaluate(async () => {
      msiGames.forget(); localStorage.setItem('msi_reward', JSON.stringify({ k: 'train' }));
      msiGames.open('1-2-place');
      const n = msiGames.games.find((g) => g.id === '1-2-place').build().cards.length;
      for (let i = 0; i < n; i++) { const w = document.getElementById('sortNext'); if (document.getElementById('gameHint').textContent.includes('Watch') && w) w.click(); document.querySelector('.sort-bucket[data-bucket="' + document.querySelector('.sort-card').dataset.answer + '"]').click(); const nx = document.getElementById('sortNext'); if (nx && nx.style.display !== 'none') nx.click(); }
      renderProgressReport(); const card = document.querySelector('#progressReportBody .game-practice'); card.querySelector('input').click();
      return { text: card.textContent.length > 60, reward: document.getElementById('gameResult').textContent.includes('🚂'), real: msiGames.stat('1-2-place').real };
    });
    eq(r, { text: true, reward: true, real: true });
    await page.evaluate(() => msiGames.forget());
    noErrors();
  });

  await test('Game 5.1 (which touch): one person per page, five touches, the rule after a wrong tap, ends with a star', async () => {
    await page.evaluate(() => msiGames.open('5-1-touch'));
    eq(await page.evaluate(() => document.querySelectorAll('.sort-card').length), 1);
    eq(await page.evaluate(() => document.querySelectorAll('.sort-bucket').length), 5);
    ok((await page.textContent('.sort-card')).trim().length > 2, 'the person is named under the picture');
    const tapMeta = await page.evaluate(() => {
      const c = document.querySelector('.sort-card');
      const wBtn = [...document.querySelectorAll('.sort-bucket')].find((b) => b.dataset.bucket !== c.dataset.answer);
      wBtn.click();
      return { id: c.dataset.id, ans: c.dataset.answer, wrong: wBtn.dataset.bucket };
    });
    const wrongHint51 = (await page.textContent('#gameHint')).trim();
    eq(wrongHint51, await page.evaluate((m) => msiGameFeedback.wrong('5-1-touch', m.id, m.wrong, { answer: m.ans }), tapMeta), 'choice-specific hint shown after a wrong tap');
    ok(wrongHint51.includes('Try again'), 'hint invites try again');
    for (let i = 0; i < 5; i++) await page.evaluate(() => { const c = document.querySelector('.sort-card'); document.querySelector('.sort-bucket[data-bucket="' + c.dataset.answer + '"]').click(); const n = document.querySelector('#sortNext'); if (n && n.style.display !== 'none') n.click(); });
    ok((await page.textContent('#gameResult')).includes('⭐'), 'finished');
    noErrors();
  });

  await test('Breadcrumbs: every page shows where the child is, in en and zh; earlier steps are links', async () => {
    const crumb = () => page.evaluate(() => { const c = document.getElementById('msiCrumbs').cloneNode(true); const a = c.querySelector('#msiAssistBar'); if (a) a.remove(); return c.innerText.replace(/\s+/g, ' ').trim(); });
    const pill = () => page.evaluate(() => { const s = document.getElementById('planStrip'); return s && getComputedStyle(s).display !== 'none' ? s.innerText.replace(/\s+/g, ' ').trim() : ''; });
    await page.evaluate(() => showPage('contents')); ok((await crumb()).endsWith('Contents'), await crumb());
    await page.evaluate(() => renderSubModules(5)); ok((await crumb()).includes('People and Boundaries'), await crumb());
    await page.evaluate(() => msiGames.open('5-1-touch'));
    const c = await crumb(); ok(/People and Boundaries.*Games.*Which Touch/.test(c), c);
    await page.evaluate(() => [...document.querySelectorAll('#msiCrumbs button')].find((b) => b.textContent === 'Games').click());
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('gamesListPage')).display), 'block', 'Games crumb opens the games list');
    await page.evaluate(() => { const sub = Object.keys(msiSubPages).find((x) => msiSubPages[x].length > 1); showPage(msiSubPages[sub][1].replace(/Page(\d*)$/, '$1')); });
    ok(/Public or Private Place\?$/.test(await crumb()) || !/Page \d+ of \d+/.test(await crumb()), await crumb());
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('msiStepInfo')).display), 'none', 'redundant top step info is hidden');
    // the pager bar's dots take the place of the strip while it shows, so read the strip's text either way
    const pillText = () => page.evaluate(() => document.getElementById('planStrip').textContent.replace(/\s+/g, ' ').trim());
    ok(/Page 2 of \d+$/.test(await pillText()), await pillText());
    await page.evaluate(() => updateLanguage('zh')); ok(/第 2 \/ \d+ 页$/.test(await pillText()), await pillText());
    await page.evaluate(() => updateLanguage('en'));
    await page.evaluate(() => showPage('typesOfTouch'));
    eq(await pill(), '', 'single-page lesson hides bottom progress pill');
    eq(await page.evaluate(() => [...document.querySelectorAll('[id$="Page"]')].filter((p) => p.style.display !== 'none' && p.offsetHeight > 0).length > 0), true);
    noErrors();
  });

  await test('Game end: a congratulations star line, and a popup with Next, Do it again and Take a break', async () => {
    await page.evaluate(() => msiGames.open('2-1-types'));
    for (let i = 0; i < 4; i++) await page.evaluate(() => { const c = document.querySelector('.sort-card'); document.querySelector('.sort-bucket[data-bucket="' + c.dataset.answer + '"]').click(); const n = document.querySelector('#sortNext'); if (n && n.style.display !== 'none') n.click(); });
    const t = await page.textContent('#gameResult'); ok(t.includes('⭐') && t.includes('You finished the game'), t);
    ok(await page.evaluate(() => !!document.getElementById('gameAgain')), 'Play again');
    eq(await page.evaluate(() => [...document.querySelectorAll('#msiChoicePopup .msi-pop-choices button')].map((b) => b.id), ), ['gameNext', 'gameAgain', ''], 'Next, Do it again, Take a break');
    ok(await page.evaluate(() => !/\d\s*%/.test(document.getElementById('msiChoicePopup').textContent + document.getElementById('gameResult').textContent)), 'no percentage shown to the child');
    ok(await page.evaluate(() => !document.getElementById('gameToModule') && !document.getElementById('gameEasier') && !document.getElementById('gameIndepSummary')), 'old buttons are gone');
    await page.evaluate(() => document.getElementById('gameNext').click());
    eq(await page.evaluate(() => [getComputedStyle(document.getElementById('gamePlayPage')).display !== 'none', msiGames.current().id !== '2-1-types']), [true, true], 'Next opens the next game of the module');
    noErrors();
  });

  await test('Game pick: the counter moves only when Next is pressed, not under the old question', async () => {
    await page.evaluate(() => msiGames.open('2-4-pick'));
    eq((await page.textContent('#gameDots')).trim(), '1 of 3');
    await page.evaluate(() => { const b = document.querySelector('.pick-choice[data-key="pickSayNoMove"],.pick-choice[data-key="pickStop"],.pick-choice[data-key="pickTellAdult"]'); b.click(); });
    eq((await page.textContent('#gameDots')).trim(), '1 of 3');
    await page.evaluate(() => document.querySelector('#pickNext').click());
    eq((await page.textContent('#gameDots')).trim(), '2 of 3');
    noErrors();
  });

  await test('Games fix: the revealed answer is marked without animation (sort and match)', async () => {
    await page.evaluate(() => { document.body.classList.add('focus-mode'); msiGames.open('2-1-sort'); document.querySelector('.sort-card').click(); });
    const wrong = await page.evaluate(() => { const a = document.querySelector('.sort-card').dataset.answer; return ['green', 'yellow', 'red'].filter((b) => b !== a); });
    for (const b of wrong) { await page.evaluate((x) => document.querySelector('.sort-bucket[data-bucket="' + x + '"]').click(), b); await page.waitForTimeout(450); }
    ok(await page.evaluate(() => /✓/.test((document.querySelector('.sort-bucket.revealed') || {}).textContent || '')), 'sort: right bucket marked with a tick');
    await page.evaluate(() => msiGames.open('2-3-match'));
    const curId = await page.evaluate(() => document.querySelector('.match-pic').dataset.id);
    const wrongMatch = await page.evaluate((c) => [...document.querySelectorAll('.match-label')].map((e) => e.dataset.id).filter((id) => id !== c).slice(0, 2), curId);
    for (const w of wrongMatch) { await page.evaluate((i) => document.querySelector('.match-label[data-id="' + i + '"]').click(), w); await page.waitForTimeout(450); }
    ok(await page.evaluate(() => /✓/.test((document.querySelector('.match-label.revealed') || {}).textContent || '')), 'match: right label marked with a tick');
    await page.evaluate(() => document.body.classList.remove('focus-mode'));
  });

  await test('Game 2.0 (types of touch): 4 pictures, one per bucket, labels in en, my, zh', async () => {
    const r = await page.evaluate(async () => {
      const g = msiGames.games.find((x) => x.id === '2-1-types'); if (!g) return { missing: true };
      const round = g.build(), langs = {};
      for (const l of ['en', 'my', 'zh']) { updateLanguage(l); msiGames.open('2-1-types'); langs[l] = [...document.querySelectorAll('#gamePlayPage .sort-bucket')].map((b) => b.textContent.trim()); }
      updateLanguage('en');
      return { n: round.cards.length, buckets: round.buckets, answers: round.cards.map((c) => c.answer).sort(), langs };
    });
    ok(!r.missing, 'game exists'); eq(r.n, 4); eq(r.buckets, ['friendly', 'caring', 'medical', 'harmful']); eq(r.answers, ['caring', 'friendly', 'harmful', 'medical']);
    ok(Object.values(r.langs).every((a) => a.length === 4 && a.every((x) => x.length > 2 && !/undefined/.test(x))), 'labels set in every language');
    noErrors();
  });

  await test('Parent Portal D3 analytics: Emotion Matching and module trends render and filter across languages', async () => {
    const playMatch = async (tier) => {
      await page.evaluate((lv) => { msiGames.open('3-1a-match', lv); }, tier);
      const count = await page.evaluate(() => document.querySelectorAll('#gamePlayHost .match-label').length);
      for (let i = 0; i < count; i++) {
        await page.evaluate(() => {
          const p = document.querySelector('#gamePlayHost .match-pic');
          document.querySelector('#gamePlayHost .match-label[data-id="' + p.dataset.id + '"]').click();
          const nx = document.getElementById('matchNext');
          if (nx && nx.style.display !== 'none') nx.click();
        });
      }
    };
    await playMatch(1);
    await playMatch(2);
    const hist = await page.evaluate(() => msiGames.history().filter((h) => h.id === '3-1a-match'));
    eq(hist.length, 2, 'two Emotion Matching sessions recorded');
    eq(hist[0].acc, 100); eq(hist[1].tier, 2);

    await page.evaluate(() => showPage('parentPortal'));
    await page.waitForTimeout(150);
    ok(await page.evaluate(() => !!document.querySelector('#portalWorkspace > #portalAnalyticsCard')), 'analytics card mounted inside portalWorkspace');
    ok(await page.evaluate(() => document.querySelectorAll('#portalAnalyticsCard svg.pa-trend-svg .pa-dot').length >= 2), 'trend SVG plots session dots');
    ok(await page.evaluate(() => !!document.querySelector('#portalAnalyticsCard svg.pa-trend-svg path.pa-line')), 'trend line path rendered');
    eq(await page.evaluate(() => document.querySelectorAll('#portalAnalyticsCard svg.pa-mod-svg .pa-bar').length), 6, 'module + Emotion Matching bars rendered');

    await page.click('#portalAnalyticsCard .pa-tab[data-filter="3-1a-match"]');
    eq(await page.evaluate(() => document.querySelector('#portalAnalyticsCard .pa-tab[data-filter="3-1a-match"]').getAttribute('aria-pressed')), 'true');
    eq(await page.evaluate(() => document.querySelectorAll('#portalAnalyticsCard svg.pa-trend-svg .pa-dot').length), 2, 'filtered to Emotion Matching runs');

    await page.evaluate(() => updateLanguage('zh'));
    ok((await page.textContent('#paTitle')).includes('趋势'), 'Chinese title rendered');
    await page.evaluate(() => updateLanguage('my'));
    ok((await page.textContent('#paTitle')).includes('Trend'), 'Malay title rendered');
    await page.evaluate(() => { updateLanguage('en'); document.querySelector('#portalAnalyticsCard .pa-tab[data-filter="all"]').click(); });
    noErrors();
  });

  await test('Topic 2-2: finishing the lesson goes straight to the congratulations; the game is not part of it', async () => {
    await page.evaluate(async () => { renderSubModules(2); for (const p of msiSubPages['2-2']) { showPage(p.replace(/Page(\d*)$/, "$1")); await new Promise((r) => setTimeout(r, 20)); } });
    const lastId = await page.evaluate(() => msiSubPages['2-2'].slice(-1)[0]);
    await page.evaluate((id) => [...document.querySelectorAll('#' + id + ' button')].find((b) => /module/i.test(b.id)).click(), lastId);
    ok(await page.evaluate(() => !!document.querySelector('#msiChoicePopup #cgNext')), 'congratulations right after the lesson');
    eq(await page.evaluate(() => getComputedStyle(document.getElementById('gamePlayPage')).display), 'none', 'no game opened');
    eq(await page.evaluate(() => msiTopicDone('2-2')), true, 'lesson done without a game');
    noErrors();
  });

  await test('End popup: lesson end shows Next / Do it again / Take a break; Next skips hidden topics and falls back to the topic list; break keeps progress', async () => {
    await page.evaluate(async () => { updateLanguage('en'); renderSubModules(2); for (const p of msiSubPages['2-2']) { showPage(p.replace(/Page(\d*)$/, "$1")); await new Promise((r) => setTimeout(r, 20)); } });
    const lastId = await page.evaluate(() => msiSubPages['2-2'].slice(-1)[0]);
    await page.evaluate((id) => [...document.querySelectorAll('#' + id + ' button')].find((b) => /module/i.test(b.id)).click(), lastId);
    const r = await page.evaluate(() => ({
      labels: [...document.querySelectorAll('#msiChoicePopup .msi-pop-choices button')].map((b) => b.textContent),
      noOldModal: !document.getElementById('congratsModal') && !document.querySelector('.cg-burst'),
      primary: document.activeElement.id
    }));
    eq(r, { labels: ['› Next', '↻ Do it again', '☾ Take a break'], noOldModal: true, primary: 'cgNext' });
    // Take a break: Calm opens, progress stays, the popup comes back when Calm closes
    await page.click('.msi-pop-choices button:last-child');
    eq(await page.evaluate(() => [document.getElementById('calmNow').hasAttribute('data-msi-open'), !!document.getElementById('msiChoicePopup'), msiTopicDone('2-2')]), [true, false, true]);
    await page.click('#calmReady');
    ok(await page.evaluate(() => !!document.getElementById('msiChoicePopup')), 'popup returns after Calm');
    // Next opens the following topic (stubbed navigation), skipping a hidden one
    const nav = await page.evaluate(() => {
      const oo = window.openSubModule, orr = window.renderSubModules, om = window.msiTopicMode, log = [];
      window.openSubModule = (id) => log.push('open ' + id); window.renderSubModules = (m) => log.push('list ' + m);
      msiNextTarget('2-1')(); msiNextTarget('5-2')();
      window.msiTopicMode = (id) => id === '2-2' ? 'hide' : 'show'; msiNextTarget('2-1')();
      window.msiTopicMode = (id) => id === '5-2' ? 'hide' : 'show'; msiNextTarget('5-1')();
      window.openSubModule = oo; window.renderSubModules = orr; window.msiTopicMode = om;
      return log;
    });
    eq(nav, ['open 2-2', 'list 5', 'open 2-3', 'list 5'], 'next topic, last topic falls back to the list, hidden topics skipped');
    await page.evaluate(() => { msiChoicePopup.close(); showPage('welcome'); });
    noErrors();
  });

  // ---- Voice-over must stop when the child leaves a page or presses Back / Next ----
  const vp = await (await browser.newContext({ viewport: { width: 375, height: 800 } })).newPage(); vp.setDefaultTimeout(3000); // fresh profile: setup runs again
  await vp.addInitScript(() => {
    window.__ev = [];
    const ss = { speaking: false, pending: false, getVoices: () => [], pause() {}, resume() {},
      cancel() { if (this.speaking) window.__ev.push('cancel'); this.speaking = false; },
      speak(u) { this.speaking = true; window.__ev.push('speak:' + String(u.text).slice(0, 30)); } };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await vp.goto('file://' + APP_FILE); await vp.waitForTimeout(500);
  await vp.click('.sw-grid .sw-opt >> nth=0'); await vp.fill('#swPass', 'abcd'); await vp.fill('#swPass2', 'abcd'); await vp.click('.sw-opt >> nth=0'); await vp.press('#swPass2', 'Enter'); await vp.waitForTimeout(400);
  await vp.click('#ckStart'); await vp.waitForTimeout(300); await vp.click('#startBtn'); await vp.waitForTimeout(500);
  const openTopic = async (mod, title) => {
    await vp.evaluate(() => showPage('contents')); await vp.waitForTimeout(250);
    await (await vp.$$('#contents .menu-card:visible'))[mod].click(); await vp.waitForTimeout(400);
    await vp.click('.submenu-label:visible >> text=' + title); await vp.waitForTimeout(700);
  };
  const backBtn = () => vp.locator('button:visible, [onclick]:visible').filter({ hasText: /Back/ }).first();

  await test('Voice: pressing Back stops the voice of the page being left', async () => {
    await openTopic(1, 'The Touch Traffic Light');
    ok(await vp.evaluate(() => speechSynthesis.speaking), 'lesson page is speaking before Back');
    await backBtn().click({ force: true }); await vp.waitForTimeout(300);
    eq(await vp.evaluate(() => speechSynthesis.speaking), false, 'still speaking after Back');
  });

  await test('Voice: a delayed read-aloud from the page just left never plays on the next page', async () => {
    await vp.evaluate(() => showPage('contents')); await vp.waitForTimeout(250);
    await vp.evaluate(() => { window.__ev = []; showPage('relationshipPractice'); }); // reads the question again after 4 s
    await vp.waitForTimeout(600);
    await vp.evaluate(() => { window.__ev = []; showPage('contents'); });
    await vp.waitForTimeout(4800);
    const late = await vp.evaluate(() => window.__ev.filter((e) => e.startsWith('speak:')));
    eq(late, [], 'old page spoke after leaving');
  });

  await test('Voice: Next stops the previous voice before the next question starts', async () => {
    await openTopic(1, 'Green, Yellow or Red?');
    await vp.evaluate(() => { selectAnswer(shuffledScenarios[currentScenarioIndex].answer); window.__ev = []; }); // right answer: popup, feedback is being spoken
    ok(await vp.evaluate(() => speechSynthesis.speaking), 'feedback speaking');
    await vp.locator('button:visible, [onclick]:visible').filter({ hasText: /Next/ }).first().click({ force: true });
    ok((await vp.evaluate(() => window.__ev)).includes('cancel'), 'voice was cut when Next was pressed');
  });

  await test('Voice: the new page still reads aloud by itself after leaving another page', async () => {
    await vp.evaluate(() => { showPage('contents'); window.__ev = []; showPage('situations'); });
    await vp.waitForTimeout(1500);
    ok((await vp.evaluate(() => window.__ev)).some((e) => e.startsWith('speak:')), 'new page did not speak');
  });

  await test('Back: the phone Back button leaves Situations even after an answer shows its 🔊 feedback button', async () => {
    await vp.evaluate(() => { showPage('contents'); showPage('situations'); }); await vp.waitForTimeout(300);
    await vp.evaluate(() => document.getElementById('bedroomCard').click()); await vp.waitForTimeout(300);
    ok(await vp.evaluate(() => !!document.getElementById('nextSituationBtn') && msiChoicePopup.isOpen()), 'answer popup open');
    await vp.evaluate(() => msiBack()); await vp.waitForTimeout(300); // 1st Back closes the popup and keeps the page
    ok(await vp.evaluate(() => !msiChoicePopup.isOpen() && !!document.getElementById('msiPopResume') && document.getElementById('situationsPage').style.display !== 'none'), '1st Back only closes the popup');
    await vp.evaluate(() => msiBack()); await vp.waitForTimeout(300);
    eq(await vp.evaluate(() => document.getElementById('situationsPage').style.display), 'none', 'still on Situations');
  });

  await test('1-2 questions: wrong tap shows the clue only (2nd wrong reveals), right tap opens the popup, its Next opens the following page', async () => {
    const seq = [
      ['situations', 'livingRoomCard', 'bedroomCard', 'nextSituationBtn', 'toilet'],
      ['toilet', 'doorOpenCard', 'doorClosedCard', 'nextShowerBtn', 'shower'],
      ['shower', 'showerPublicCard', 'showerPrivateCard', 'nextUnderwearBtn', 'underwear'],
      ['underwear', 'classroomCard', 'underwearBedroomCard', 'nextDiscussBtn', 'discuss'],
      ['discuss', 'eatingCard', 'secretCard', 'nextPictureBtn', 'picture'],
      ['picture', 'sendingCard', 'tellingCard', 'nextVideoBtn', 'video'],
      ['video', 'messyCard', 'tidyCard', 'completeVideoBtn', null]
    ];
    for (const [pg, bad, good, btn, nextPg] of seq) {
      await vp.evaluate((p) => { showPage('contents'); showPage(p); }, pg); await vp.waitForTimeout(300);
      await vp.evaluate((b) => document.getElementById(b).click(), bad); await vp.waitForTimeout(100);
      const w = await vp.evaluate((p) => ({ pop: msiChoicePopup.isOpen(), clue: document.getElementById(p + 'WrongFeedback').offsetParent !== null }), pg);
      eq(w, { pop: false, clue: true }, pg + ': wrong tap = clue, no popup');
      await vp.evaluate((b) => document.getElementById(b).click(), good); await vp.waitForTimeout(100);
      ok(await vp.evaluate((b) => msiChoicePopup.isOpen() && !!document.querySelector('#msiChoicePopup #' + b), btn), pg + ': right tap opens the popup');
      await vp.evaluate((b) => document.getElementById(b).click(), btn); await vp.waitForTimeout(300);
      if (nextPg) ok(await vp.evaluate((p) => document.getElementById(p + 'Page').style.display !== 'none', nextPg), pg + ': Next opens ' + nextPg);
      else ok(await vp.evaluate(() => document.getElementById('videoPage').style.display === 'none'), 'last page leaves');
    }
    // 2nd wrong tap reveals the right answer
    await vp.evaluate(() => { showPage('contents'); showPage('toilet'); }); await vp.waitForTimeout(300);
    await vp.evaluate(() => document.getElementById('doorOpenCard').click()); await vp.waitForTimeout(450);
    await vp.evaluate(() => document.getElementById('doorOpenCard').click()); await vp.waitForTimeout(100);
    ok(await vp.evaluate(() => msiChoicePopup.isOpen() && /close/i.test(document.getElementById('msiPopSay').textContent)), '2nd wrong tap reveals the right answer');
  });

  await test('Voice: a "when the speech ends" action never runs on the page the child moved to', async () => {
    await vp.evaluate(() => { showPage('contents'); showPage('situations'); speechSynthesis.cancel(); window.__late = 0; msiAfterSpeech(() => { window.__late++; }, 300); showPage('contents'); });
    await vp.evaluate(() => { speechSynthesis.cancel(); msiAfterSpeech(() => { window.__late += 10; }, 300); }); // control: set on the page that stays open
    await vp.waitForTimeout(800);
    eq(await vp.evaluate(() => window.__late), 10, 'only the action of the page still open ran');
  });

  await test('Traffic light: after a correct answer and a language switch, the question can be answered again', async () => {
    await openTopic(1, 'Green, Yellow or Red?');
    const shown = await vp.evaluate(() => {
      const a = shuffledScenarios[currentScenarioIndex].answer;
      selectAnswer(a); updateLanguage('zh'); selectAnswer(shuffledScenarios[currentScenarioIndex].answer);
      const d = document.getElementById('feedbackContainer').style.display; updateLanguage('en'); return d;
    });
    eq(shown, 'block', 'answer and Next shown again after the language switch');
  });

  await test('Emotion match: an extra wrong tap right after the last right face does not turn the result wrong', async () => {
    await vp.evaluate(() => { showPage('contents'); showPage('emotionMatch'); }); await vp.waitForTimeout(300);
    const before = await vp.evaluate(() => JSON.parse(localStorage.getItem('msiProgress') || '{}').miss || {});
    await vp.evaluate(() => {
      const right = ['3.1 happy 1.jpg', '3.1 happy 2.jpg', '3.1 happy 4.jpg', '3.1 happy 5.jpg', '3.1 happy 6.jpg'];
      const cards = [].slice.call(document.querySelectorAll('#emotionMatchGrid [data-image]'));
      cards.filter((c) => right.includes(c.dataset.image)).forEach((c) => c.click());
      const wrong = cards.find((c) => !right.includes(c.dataset.image));
      setTimeout(() => wrong.click(), 300); // the extra wrong tap inside the 0.9 s wait, still selected when the check runs
    });
    await vp.waitForTimeout(2500);
    const after = await vp.evaluate(() => JSON.parse(localStorage.getItem('msiProgress') || '{}'));
    eq((after.miss || {})['3-1'], before['3-1'], 'a wrong result was recorded');
    ok(after.quiz && after.quiz['3-1'] && after.quiz['3-1'].c >= 1, 'the correct result was recorded');
  });

  // ----- Roles: who may open the Parent Portal without a password -----
  const withProfile = async (profile, pw) => {
    await vp.evaluate(([pr, pass]) => { localStorage.setItem('msiProfile', JSON.stringify(pr)); if (pass) localStorage.setItem('parentPortalPassword', pass); else localStorage.removeItem('parentPortalPassword'); }, [profile, pw]);
    await vp.reload(); await vp.waitForTimeout(600);
  };
  await test('Roles: "Myself" with no password is a self user and "With parent" topics are shown', async () => {
    await withProfile({ role: 'user', child: 'girl', voice: 'female', setupDone: true }, null);
    ok(await vp.evaluate(() => msiSelfUser()), 'self user');
    eq(await vp.evaluate(() => msiTopicMode('4-2')), 'show');
  });
  await test('Roles: "Myself" does not skip an existing password', async () => {
    await withProfile({ role: 'user', child: 'girl', voice: 'female', setupDone: true }, 'plain');
    ok(!(await vp.evaluate(() => msiSelfUser())), 'password still applies');
  });
  await test('Roles: an old profile with no role and a password keeps the gate', async () => {
    await withProfile({ child: 'girl', voice: 'female', setupDone: true }, 'plain');
    ok(!(await vp.evaluate(() => msiSelfUser())), 'old profile is not a self user');
    await vp.click('#parentBtn'); await vp.waitForTimeout(300);
    ok(await vp.isVisible('#enterPasswordModal'), 'password prompt shown');
  });
  await test('Roles: password hashing works without crypto.subtle (fallback matches)', async () => {
    ok(await vp.evaluate(async () => (await msiSha256Js('abc')) === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'), 'sha256 fallback');
  });

  // ---- Offline PWA manifest & cache version sync ----
  await test('Offline PWA: offline-assets.json covers all local code and media assets and matches sw.js cache version', async () => {
    const dir = path.join(ROOT, 'app');
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'offline-assets.json'), 'utf8'));
    const listed = new Set([...(manifest.core || []), ...(manifest.media || [])]);
    const missingOnDisk = [...listed].filter((f) => !fs.existsSync(path.join(dir, f)));
    eq(missingOnDisk, [], 'entries in offline-assets.json must exist on disk');

    const html = fs.readFileSync(APP_FILE, 'utf8');
    const localFiles = [...html.matchAll(/(?:src|href)="((?:js|css|vendor|icons)\/[^"]+|[\w-]+\.(?:js|css|webmanifest))"/g)].map((m) => m[1]);
    const missingCore = localFiles.filter((f) => !listed.has(f));
    eq(missingCore, [], 'HTML local script/link/manifest files must be in offline-assets.json');

    const src = appSource();
    const mediaRefs = new Set([...src.matchAll(/['"(]([^'"()<>\n\\]+\.(?:jpg|jpeg|png|m4a|mp3|svg|ttf))['")]/gi)].map((m) => m[1]).filter((f) => !/^(https?:|data:)/.test(f)).map((f) => f.replace(/^\.\//, '')));
    const missingMedia = [...mediaRefs].filter((f) => !listed.has(f) && (fs.existsSync(path.join(dir, f)) || fs.existsSync(path.join(dir, 'girl', f))));
    eq(missingMedia, [], 'media/font/icon refs must be in offline-assets.json');

    const swCache = (fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/msi-offline-v\d+/) || [])[0];
    const backupCaches = [...fs.readFileSync(path.join(dir, 'js', 'offline-and-backup.js'), 'utf8').matchAll(/msi-offline-v\d+/g)].map((m) => m[0]);
    ok(swCache && backupCaches.length >= 2 && backupCaches.every((c) => c === swCache), 'sw.js (' + swCache + ') and offline-and-backup.js (' + backupCaches.join(',') + ') must use identical cache version');
  });

  // ---- Keyboard navigation, Tab focus traps & ARIA controls ----
  await test('Keyboard: #enterPasswordModal traps Tab/Shift+Tab inside the dialog', async () => {
    await withProfile({ role: 'parent', child: 'girl', voice: 'female', setupDone: true }, 'abcd');
    await vp.click('#parentBtn');
    await vp.waitForSelector('#enterPasswordModal.active', { state: 'visible' });
    await vp.waitForTimeout(120);
    const meta = await vp.evaluate(() => {
      const m = document.getElementById('enterPasswordModal');
      return { role: m.getAttribute('role'), modal: m.getAttribute('aria-modal'), open: m.getAttribute('data-msi-open') };
    });
    eq(meta, { role: 'dialog', modal: 'true', open: '1' });
    const trace = [];
    for (let i = 0; i < 6; i++) {
      await vp.keyboard.press('Tab');
      trace.push(await vp.evaluate(() => {
        const m = document.getElementById('enterPasswordModal');
        return m.contains(document.activeElement) ? (document.activeElement.id || document.activeElement.tagName) : 'ESCAPED:' + (document.activeElement && document.activeElement.id);
      }));
    }
    ok(trace.every((x) => !x.startsWith('ESCAPED:')), 'Tab escaped modal: ' + trace.join(', '));
    await vp.keyboard.press('Shift+Tab');
    ok(await vp.evaluate(() => document.getElementById('enterPasswordModal').contains(document.activeElement)), 'Shift+Tab stayed inside modal');
    await vp.fill('#enterPassword', 'abcd');
    await vp.keyboard.press('Enter');
    await vp.waitForTimeout(450);
    eq(await vp.evaluate(() => currentPage), 'parentPortal');
  });

  await test('Keyboard: Calm modal traps Tab, closes on Escape, and restores focus to #calmBtn', async () => {
    await vp.evaluate(() => showPage('greenLight'));
    await vp.waitForSelector('#calmBtn', { state: 'visible' });
    await vp.focus('#calmBtn');
    await vp.keyboard.press('Enter');
    await vp.waitForSelector('#calmNow[data-msi-open="1"]', { state: 'visible' });
    await vp.waitForTimeout(80);
    const meta = await vp.evaluate(() => {
      const d = document.getElementById('calmNow');
      return { role: d.getAttribute('role'), modal: d.getAttribute('aria-modal'), inside: d.contains(document.activeElement) };
    });
    eq(meta, { role: 'dialog', modal: 'true', inside: true });
    for (let i = 0; i < 4; i++) {
      await vp.keyboard.press('Tab');
      ok(await vp.evaluate(() => document.getElementById('calmNow').contains(document.activeElement)), 'Tab stayed inside #calmNow');
    }
    await vp.keyboard.press('Shift+Tab');
    ok(await vp.evaluate(() => document.getElementById('calmNow').contains(document.activeElement)), 'Shift+Tab stayed inside #calmNow');
    await vp.keyboard.press('Escape');
    await vp.waitForTimeout(100);
    ok(!(await vp.isVisible('#calmNow')), '#calmNow closed on Escape');
    eq(await vp.evaluate(() => document.activeElement && document.activeElement.id), 'calmBtn', 'focus restored to #calmBtn');
  });

  await test('Keyboard: non-button cards, SVG body hotspots, and mini-games work via Tab/Enter and have ARIA labels', async () => {
    await vp.evaluate(() => showPage('contents'));
    await vp.waitForTimeout(100);
    await vp.focus('#contents .menu-card[data-module="1"]');
    await vp.keyboard.press('Enter');
    await vp.waitForTimeout(200);
    eq(await vp.evaluate(() => getComputedStyle(document.getElementById('subModulePage')).display), 'block', 'Enter on menu-card opened Module 1');

    await vp.evaluate(() => { openSubModule('1-1'); });
    await vp.waitForTimeout(200);
    const spots = await vp.evaluate(() => {
      const els = [...document.querySelectorAll('#bodySvg circle[id$="Sparkle"], #bodySvgPublic circle[id$="Sparkle"]')];
      return els.map((e) => ({ id: e.id, role: e.getAttribute('role'), tab: e.getAttribute('tabindex'), label: (e.getAttribute('aria-label') || '').trim() }));
    });
    ok(spots.length > 0 && spots.every((s) => s.role === 'button' && s.tab === '0' && s.label.length > 0), 'all SVG body hotspots accessible: ' + JSON.stringify(spots));

    await vp.evaluate(() => { localStorage.setItem('msi_watched', JSON.stringify({ '2-4-pick': 1 })); msiGames.open('2-4-pick'); });
    await vp.waitForTimeout(100);
    await vp.focus('#gamePlayPage .pick-choice[data-right="1"]');
    await vp.keyboard.press('Enter');
    await vp.waitForTimeout(100);
    ok(await vp.evaluate(() => document.getElementById('pickNext').style.display !== 'none'), 'Enter on pick-choice answered and revealed Next');
  });

  // ---- Desktop viewport (1280x800) layout, overflow & overlap checks ----
  await test('Desktop (1280x800): Setup Wizard, main views, games, My Circles, and Parent Portal render without overflow or nav overlap', async () => {
    const dCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await dCtx.addInitScript(() => localStorage.setItem('msi_watched', JSON.stringify({ '1-2-place': 1, '2-1-types': 1, '2-1-sort': 1, '3-1-face': 1, '3-2-body': 1, '4-1-change': 1, '5-1-people': 1, '5-1-touch': 1 })));
    const dp = await dCtx.newPage();
    const dErrors = [];
    dp.on('pageerror', (e) => dErrors.push(e.message));
    dp.on('dialog', (d) => d.dismiss().catch(() => {}));
    await dp.goto('file://' + APP_FILE);
    await dp.waitForTimeout(700);

    // Setup wizard unobstructed and no horizontal overflow at 1280x800
    ok(await dp.isVisible('#setupWizard'), 'desktop setup wizard visible');
    await dp.click('.sw-grid .sw-opt >> nth=0');
    await dp.waitForSelector('#swStart', { state: 'visible' });
    const wizOverlap = await dp.evaluate(() => {
      const btn = document.getElementById('swStart');
      btn.scrollIntoView({ block: 'center' });
      const b = btn.getBoundingClientRect();
      const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return { overflow: document.documentElement.scrollWidth > window.innerWidth + 1, okHit: !!hit && (hit.id === 'swStart' || btn.contains(hit)) };
    });
    eq(wizOverlap, { overflow: false, okHit: true }, 'desktop #swStart must not overflow or be covered by <nav>');

    await dp.fill('#swPass', 'abcd');
    await dp.fill('#swPass2', 'abcd');
    await dp.click('.sw-opt >> nth=0');
    await dp.press('#swPass2', 'Enter');
    await dp.waitForTimeout(450);
    eq(await dp.evaluate(() => currentPage), 'parentPortal');

    // Audit key pages in en and zh at 1280x800
    const checkLayout = async (label, checkSel) => {
      const res = await dp.evaluate((sel) => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const el = sel ? document.querySelector(sel) : null;
        let boxOk = true, obscured = false;
        if (sel) {
          if (!el) boxOk = false;
          else {
            el.scrollIntoView({ block: 'center' });
            const r = el.getBoundingClientRect();
            boxOk = r.width > 10 && r.height > 10 && r.right <= window.innerWidth + 1;
            const nav = document.querySelector('body > nav');
            if (nav && getComputedStyle(nav).display !== 'none') {
              const nr = nav.getBoundingClientRect();
              const overlapY = Math.min(r.bottom, nr.bottom) - Math.max(r.top, nr.top);
              const overlapX = Math.min(r.right, nr.right) - Math.max(r.left, nr.left);
              if (overlapY > 2 && overlapX > 2) obscured = true;
            }
          }
        }
        return { overflow, boxOk, obscured };
      }, checkSel);
      eq(res, { overflow: false, boxOk: true, obscured: false }, 'desktop layout issue on ' + label);
    };

    for (const lang of ['en', 'zh']) {
      await dp.evaluate((l) => updateLanguage(l), lang);
      await dp.evaluate(() => showPage('welcome'));
      await checkLayout('welcome-' + lang, '#homeTopics .ht-grid');
      await dp.evaluate(() => showPage('contents'));
      await checkLayout('contents-' + lang, '#contents .menu-card');
      await dp.evaluate(() => renderSubModules(2));
      await checkLayout('subModule2-' + lang, '#gamesCard');
      await dp.evaluate(() => showPage('relationshipCategorisation'));
      await checkLayout('myCircles-' + lang, '#rcSvg');
      await dp.evaluate(() => showPage('progressReport'));
      await checkLayout('progressReport-' + lang, '#progressReportBody button');
      await dp.evaluate(() => showPage('parentPortal'));
      await checkLayout('parentPortal-' + lang, '#portalAnalyticsCard svg.pa-mod-svg');
      for (const gid of ['2-1-sort', '2-3-match', '3-1a-match', '3-4-meter']) {
        await dp.evaluate((id) => msiGames.open(id), gid);
        await checkLayout('game-' + gid + '-' + lang, '#gamePlayHost');
      }
    }
    eq(dErrors, [], 'desktop runtime errors');
    await dCtx.close();
  });

  await test('Responsive navigation & floating controls: laptop uses left sidebar and #calmBtn/#planStrip never overlap <nav> or each other (desktop 1280x800 & mobile 375x800)', async () => {
    const overlap = (a, b) => Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1;
    // Desktop 1280x800
    const dCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const dp = await dCtx.newPage();
    await dp.addInitScript(() => localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'girl', voice: 'female', setupDone: true })));
    await dp.goto('file://' + APP_FILE);
    await dp.waitForTimeout(500);
    await dp.evaluate(() => {
      const sub = Object.keys(msiSubPages).find((x) => msiSubPages[x].length > 1);
      showPage(msiSubPages[sub][1].replace(/Page(\d*)$/, '$1'));
    });
    await dp.waitForSelector('#planStrip', { state: 'visible' });
    await dp.waitForSelector('#calmBtn', { state: 'visible' });
    const dRects = await dp.evaluate(() => {
      const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
      return { nav: box(document.querySelector('body > nav')), calm: box(document.getElementById('calmBtn')), plan: box(document.getElementById('planStrip')) };
    });
    ok(dRects.nav.left === 0 && dRects.nav.width <= 260 && dRects.nav.height >= 700, 'desktop <nav> must be a left sidebar, got ' + JSON.stringify(dRects.nav));
    ok(!overlap(dRects.calm, dRects.nav), 'desktop #calmBtn must not overlap <nav>');
    ok(!overlap(dRects.plan, dRects.nav), 'desktop #planStrip must not overlap <nav>');
    ok(!overlap(dRects.calm, dRects.plan), 'desktop #calmBtn must not overlap #planStrip');
    await dCtx.close();

    // Mobile 375x800 across all 3 languages
    await vp.evaluate(() => {
      const sub = Object.keys(msiSubPages).find((x) => msiSubPages[x].length > 1);
      showPage(msiSubPages[sub][1].replace(/Page(\d*)$/, '$1'));
    });
    await vp.waitForSelector('#planStrip', { state: 'visible' });
    await vp.waitForSelector('#calmBtn', { state: 'visible' });
    for (const lang of ['en', 'my', 'zh']) {
      await vp.evaluate((l) => updateLanguage(l), lang);
      await vp.waitForTimeout(100);
      const mRects = await vp.evaluate(() => {
        const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
        return { nav: box(document.querySelector('body > nav')), calm: box(document.getElementById('calmBtn')), plan: box(document.getElementById('planStrip')) };
      });
      ok(mRects.nav.bottom >= 798 && mRects.nav.height <= 120, 'mobile <nav> must be a bottom bar in ' + lang + ', got ' + JSON.stringify(mRects.nav));
      ok(mRects.calm.bottom <= mRects.nav.top + 1, 'mobile #calmBtn must sit strictly above <nav> in ' + lang + ': ' + JSON.stringify({ calm: mRects.calm, nav: mRects.nav }));
      ok(mRects.plan.bottom <= mRects.nav.top + 1, 'mobile #planStrip must sit strictly above <nav> in ' + lang + ': ' + JSON.stringify({ plan: mRects.plan, nav: mRects.nav }));
      ok(!overlap(mRects.calm, mRects.plan), 'mobile #calmBtn must not overlap #planStrip in ' + lang + ': ' + JSON.stringify({ calm: mRects.calm, plan: mRects.plan }));
    }
    // A page with the fixed Next bar: Calm sits in the top row, the plan strip steps aside, nothing covers .fm-bar
    await vp.evaluate(() => showPage('greenLight'));
    await vp.waitForSelector('.fm-bar', { state: 'visible' });
    await vp.waitForTimeout(200);
    const bRects = await vp.evaluate(() => {
      const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; };
      const ps = document.getElementById('planStrip');
      return { bar: box(document.querySelector('.fm-bar')), nav: box(document.querySelector('body > nav')), calm: box(document.getElementById('calmBtn')), planShown: !!ps && getComputedStyle(ps).display !== 'none', on: document.body.classList.contains('msi-bar-on'), next: document.querySelector('.fm-bar .fm-next').getBoundingClientRect().height };
    });
    ok(bRects.on && !bRects.planShown, 'msi-bar-on is set and #planStrip is hidden while the bar shows');
    ok(!overlap(bRects.calm, bRects.bar) && !overlap(bRects.calm, bRects.nav), '#calmBtn must not overlap .fm-bar or <nav>: ' + JSON.stringify(bRects));
    ok(bRects.calm.top < 120, '#calmBtn sits in the top row while the bar shows');
    ok(bRects.bar.bottom <= bRects.nav.top + 1 && bRects.next >= 64, '.fm-bar sits above <nav> with a Next button of at least 64px: ' + JSON.stringify(bRects));
    await vp.evaluate(() => updateLanguage('en'));
  });

  await test('Review fixes: breadcrumb toggle >= 44px, SW excludes team.html, and rejected feedback shows error without clearing input', async () => {
    // Verify sw.js excludes team.html
    const swText = fs.readFileSync(path.join(ROOT, 'app', 'sw.js'), 'utf8');
    ok(/team/.test(swText), 'sw.js explicitly skips caching team.html');

    // Verify breadcrumb toggle >= 44px
    await vp.evaluate(() => renderSubModules(2));
    await vp.waitForSelector('#msiCrumbs .crumb-toggle', { state: 'visible' });
    const toggleBox = await vp.evaluate(() => {
      const r = document.querySelector('#msiCrumbs .crumb-toggle').getBoundingClientRect();
      return { w: r.width, h: r.height };
    });
    ok(toggleBox.w >= 44 && toggleBox.h >= 44, 'crumb-toggle must be >= 44x44px, got ' + JSON.stringify(toggleBox));

    // Verify rejected HTTP 400 feedback shows server error toast and preserves textarea text
    await vp.evaluate(() => {
      showPage('parentFeedback');
      window.__origFetch = window.fetch;
      window.fetch = () => Promise.resolve(new Response(JSON.stringify({ error: 'Rejected by server' }), { status: 400, headers: { 'Content-Type': 'application/json' } }));
    });
    await vp.fill('#fbText', 'Keep my comment please');
    await vp.click('#fbSend');
    await vp.waitForTimeout(150);
    const res = await vp.evaluate(() => {
      window.fetch = window.__origFetch;
      const toast = document.querySelector('.msi-toast');
      return { val: document.getElementById('fbText').value, toast: toast ? toast.textContent : '' };
    });
    eq(res.val, 'Keep my comment please', 'rejected feedback preserves textarea text');
    ok(res.toast.includes('Rejected by server') && !res.toast.includes('Thank you'), 'toast must show rejection, got: ' + res.toast);
  });

  await test('Parts 1-3 regression: backup validation rejects corrupted/XSS/SVG backups without wiping data, msiUseRec=false persists, review draft preserved, team.html accessible', async () => {
    // 1. P1/P2/P5b/P32: Seed IndexedDB photo + localStorage, attempt bad restores (corrupted base64, SVG, crafted msiVoice XSS)
    const backupCheck = await vp.evaluate(async () => {
      const openDb = () => new Promise((resolve, reject) => {
        const req = indexedDB.open('msiPhotos', 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('p')) req.result.createObjectStore('p'); };
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
      });
      const countPhotos = async () => {
        const db = await openDb();
        return new Promise((resolve) => {
          const r = db.transaction('p', 'readonly').objectStore('p').getAllKeys();
          r.onsuccess = () => { db.close(); resolve(r.result); };
        });
      };
      const db = await openDb();
      await new Promise((resolve) => {
        const tx = db.transaction('p', 'readwrite');
        tx.objectStore('p').put(new Blob(['ok1'], { type: 'image/png' }), 'keep-me.png');
        tx.oncomplete = () => { db.close(); resolve(); };
      });
      localStorage.setItem('msiTopics', JSON.stringify({ '1-2': 'show' }));
      const origVoice = JSON.stringify({ pitch: 1, rate: 0.9, voices: {} });
      localStorage.setItem('msiVoice', origVoice);

      const goodPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      const badB64Res = await msiOfflineBackup.restoreFromObject({
        app: 'MySafetyIsland', version: 1,
        localStorage: { msiTopics: JSON.stringify({ '1-2': 'hide' }) },
        photos: { 'p1.png': { kind: 'blob', dataUrl: goodPng }, 'bad.png': { kind: 'blob', dataUrl: 'data:image/png;base64,@@@NOT_B64@@@' } },
        recordings: {}
      });
      const svgRes = await msiOfflineBackup.restoreFromObject({
        app: 'MySafetyIsland', version: 1,
        localStorage: { msiTopics: JSON.stringify({ '1-2': 'hide' }) },
        photos: { 'evil.svg': { kind: 'blob', dataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' } },
        recordings: {}
      });
      const xssPrepared = msiOfflineBackup.validateBackup({
        app: 'MySafetyIsland', version: 1,
        localStorage: { msiVoice: JSON.stringify({ pitch: '1"><img src=x onerror=alert(1)>', rate: 99, gender: '<script>', voices: { en: 'Samantha' } }) },
        photos: {}, recordings: {}
      });
      return {
        badB64Res, svgRes,
        keysAfterBad: await countPhotos(),
        topicsAfterBad: JSON.parse(localStorage.getItem('msiTopics')),
        sanitizedVoice: xssPrepared && JSON.parse(xssPrepared.localStorage.msiVoice)
      };
    });
    eq(backupCheck.badB64Res, false, 'corrupted base64 backup must be rejected');
    eq(backupCheck.svgRes, false, 'SVG image backup must be rejected');
    eq(backupCheck.keysAfterBad, ['keep-me.png'], 'existing photo must not be wiped on invalid restore');
    eq(backupCheck.topicsAfterBad, { '1-2': 'show' }, 'existing localStorage must not be overwritten on invalid restore');
    eq(backupCheck.sanitizedVoice, { pitch: 1, rate: 1.3, voices: { en: 'Samantha' } }, 'crafted msiVoice pitch/rate/gender must be sanitized');

    // 2. P17: Review Mode preserves typed draft comment across 👍/👎 taps
    await vp.evaluate(() => {
      document.querySelectorAll('.msi-toast .mt-close').forEach((b) => b.click());
      showPage('parentFeedback');
      document.getElementById('fbReview').click();
    });
    await vp.waitForSelector('#reviewBar .rv-comment', { state: 'visible' });
    await vp.fill('#reviewBar .rv-comment', 'Draft still here');
    await vp.click('#reviewBar .rv-up');
    eq(await vp.inputValue('#reviewBar .rv-comment'), 'Draft still here', 'comment retained after thumbs-up');
    await vp.click('#reviewBar .rv-down');
    eq(await vp.inputValue('#reviewBar .rv-comment'), 'Draft still here', 'comment retained after thumbs-down');
    await vp.click('#reviewBar .rv-fin');

    // 3. P14: Offline queue serialized flush does not double-send or drop mid-flight queued messages
    const qRes = await vp.evaluate(async () => {
      localStorage.setItem('msiFeedbackQueue', JSON.stringify([{ comment: 'first' }]));
      const sent = [];
      let releaseFirst;
      const firstGate = new Promise((r) => { releaseFirst = r; });
      const origFetch = window.fetch;
      window.fetch = async (url, opts) => {
        const body = JSON.parse(opts.body);
        sent.push(body.comment);
        if (body.comment === 'first') await firstGate;
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      };
      try {
        window.dispatchEvent(new Event('online'));
        window.dispatchEvent(new Event('online')); // duplicate trigger while first is in flight
        await new Promise((r) => setTimeout(r, 30));
        // Enqueue a second message while first flush is still in flight
        const q = JSON.parse(localStorage.getItem('msiFeedbackQueue'));
        q.push({ comment: 'second' });
        localStorage.setItem('msiFeedbackQueue', JSON.stringify(q));
        releaseFirst();
        await new Promise((r) => setTimeout(r, 150));
        return { sent, remaining: JSON.parse(localStorage.getItem('msiFeedbackQueue')) };
      } finally {
        window.fetch = origFetch;
      }
    });
    eq(qRes.sent, ['first', 'second'], 'queue must send first and second exactly once');
    eq(qRes.remaining, [], 'queue must be empty after draining');

    // 4. P12: Saved false for "Play my recordings" (msiUseRec) must persist across page reload
    const p12Ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    await p12Ctx.addInitScript(() => {
      if (!localStorage.getItem('msiProfile')) localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'girl', voice: 'female', setupDone: true }));
    });
    const p12Page = await p12Ctx.newPage();
    await p12Page.goto('file://' + APP_FILE);
    await p12Page.waitForTimeout(400);
    await p12Page.evaluate(() => showPage('parentVoice'));
    await p12Page.waitForSelector('#vUseRec', { state: 'visible' });
    await p12Page.uncheck('#vUseRec');
    eq(await p12Page.evaluate(() => localStorage.getItem('msiUseRec')), 'false', 'msiUseRec saved as false');
    await p12Page.reload({ waitUntil: 'load' });
    await p12Page.waitForFunction(() => typeof showPage === 'function');
    await p12Page.waitForTimeout(400);
    await p12Page.evaluate(() => showPage('parentVoice'));
    await p12Page.waitForSelector('#vUseRec', { state: 'visible' });
    eq(await p12Page.isChecked('#vUseRec'), false, 'msiUseRec=false must remain unchecked after reload');
    await p12Ctx.close();

    // 5. P11a & P3: team.html has labelled input + 44px touch targets; sw.js pre-fetches before mutating new versioned cache
    const teamHtml = fs.readFileSync(path.join(ROOT, 'app', 'team.html'), 'utf8');
    ok(/<label[^>]+for="key"/.test(teamHtml) && /aria-label="[^"]+"/.test(teamHtml), 'team.html key input has label & aria-label');
    ok(/\.tab\s*\{\s*min-height:\s*44px/.test(teamHtml) && /\.actions a,\s*\.actions button\s*\{\s*min-height:\s*44px/.test(teamHtml), 'team.html tabs and action buttons >= 44px');
    const swSrc = fs.readFileSync(path.join(ROOT, 'app', 'sw.js'), 'utf8');
    ok(/msi-offline-v\d+/.test(swSrc) && /fetched\.push/.test(swSrc) && swSrc.indexOf('fetched.push') < swSrc.indexOf('caches.open(CACHE_NAME)'), 'sw.js is versioned and fetches core assets before opening Cache Storage');
  });

  await test('Parts 4-7 & final hardening: msiUx XSS/moods guard (P122/P112), IDB abort (P123), blocked sessionStorage (P104), game rules module (P65), grounding single audio (P93), Voice Test/ARIA/scroll fixes', async () => {
    // 1. P122 & P112: backup validation blocks bad moods and sanitizes XSS level; direct storage payload safely clamped on Parent Portal
    const uxSec = await vp.evaluate(() => {
      window.__uxXss = 0;
      const badMoods = msiOfflineBackup.validateBackup({
        app: 'MySafetyIsland', version: 1,
        localStorage: { msiUx: JSON.stringify({ moods: 'abc' }) },
        photos: {}, recordings: {}
      });
      const prepXss = msiOfflineBackup.validateBackup({
        app: 'MySafetyIsland', version: 1,
        localStorage: { msiUx: JSON.stringify({ level: '<img src=x onerror="window.__uxXss=1">', plan: 999, moods: [{ v: 2, t: 1700000000000 }, { v: 99 }] }) },
        photos: {}, recordings: {}
      });
      // Inject directly into localStorage as worst-case defense check
      localStorage.setItem('msiUx', JSON.stringify({ level: '<img src=x onerror="window.__uxXss=1">', moods: 'abc' }));
      showPage('parentPortal');
      const lvlText = (document.querySelector('#comfortCard .ux-lvl b') || {}).textContent || '';
      localStorage.removeItem('msiUx');
      return {
        badMoods,
        sanitizedUx: prepXss && JSON.parse(prepXss.localStorage.msiUx),
        lvlText,
        xssFired: window.__uxXss
      };
    });
    eq(uxSec.badMoods, null, 'non-array msiUx.moods backup rejected');
    eq(uxSec.sanitizedUx.level, 3, 'XSS level normalized to 3');
    eq(uxSec.sanitizedUx.plan, 20, 'plan clamped to max 20');
    eq(uxSec.sanitizedUx.moods.length, 1, 'invalid mood entry dropped');
    ok(uxSec.lvlText.endsWith(': 3'), 'portal renders clamped level: ' + uxSec.lvlText);
    eq(uxSec.xssFired, 0, 'crafted msiUx must not execute script');

    // 2. P123: mid-write idbRestore error aborts tx instead of committing empty clear()
    const idbAbortOk = await vp.evaluate(async () => {
      const openVoiceDb = () => new Promise((resolve, reject) => {
        const req = indexedDB.open('msiVoice', 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('rec')) req.result.createObjectStore('rec'); };
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
      });
      const db = await openVoiceDb();
      await new Promise((resolve) => {
        const tx = db.transaction('rec', 'readwrite');
        tx.objectStore('rec').put({ blob: new Blob(['audio'], { type: 'audio/webm' }), t: Date.now() }, 'keep-rec');
        tx.oncomplete = () => { db.close(); resolve(); };
      });
      const origPut = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function() { throw new Error('forced mid-write failure'); };
      let okRes = true;
      try {
        okRes = await msiOfflineBackup.restoreFromObject({
          app: 'MySafetyIsland', version: 1,
          localStorage: {},
          photos: {},
          recordings: { 'new-rec': { kind: 'rec', t: 1000, dataUrl: 'data:audio/webm;base64,GkXf' } }
        });
      } finally {
        IDBObjectStore.prototype.put = origPut;
      }
      const db2 = await openVoiceDb();
      const keys = await new Promise((resolve) => {
        const r = db2.transaction('rec', 'readonly').objectStore('rec').getAllKeys();
        r.onsuccess = () => { db2.close(); resolve(r.result); };
      });
      return { okRes, keys };
    });
    eq(idbAbortOk.okRes, false, 'failed IDB write reports failure');
    ok(idbAbortOk.keys.includes('keep-rec'), 'aborted restore keeps existing recording: ' + JSON.stringify(idbAbortOk.keys));

    // 3. P104: blocked sessionStorage does not loop #moodStart when pressing Skip
    const moodCtx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    await moodCtx.addInitScript(() => {
      localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'girl', voice: 'female', setupDone: true }));
      localStorage.setItem('msiUx', JSON.stringify({ mood: true, level: 3 }));
      Object.defineProperty(window, 'sessionStorage', {
        get() { return { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }; }
      });
    });
    const mp = await moodCtx.newPage();
    await mp.goto('file://' + APP_FILE);
    await mp.waitForTimeout(300);
    await mp.click('#startBtn');
    await mp.waitForSelector('#moodStart[data-msi-open="1"]', { state: 'visible' });
    await mp.click('#mdSkip');
    await mp.waitForTimeout(200);
    eq(await mp.evaluate(() => currentPage), 'contents', 'Skip enters contents even when sessionStorage throws');
    eq(await mp.isVisible('#moodStart'), false, '#moodStart must stay closed');
    await moodCtx.close();

    // 4. P65, P98, P93, P50, P29
    const p4Res = await vp.evaluate(() => {
      // P65: opening Module 4 games list while currentModuleId = 1 speaks Module 4 game rule
      currentModuleId = 1;
      msiGames.showList(4);
      const spoken = [];
      const origSpeak = window.speak;
      window.speak = function(txt) { spoken.push(String(txt || '')); };
      try {
        const spBtn = document.querySelector('#gamesList .msi-game-row .msi-card-speak');
        if (spBtn) spBtn.click();
      } finally {
        window.speak = origSpeak;
      }

      // P98: openSubModule('2-1') updates currentModuleId to 2
      openSubModule('2-1');
      const modAfterOpen = currentModuleId;

      // P93: goToGroundingPage speaks groundingSubtitle once (not twice)
      const groundingLines = [];
      const origAuto = window.msiAutoSpeak;
      const origSpeak2 = window.speak;
      const origSetTimeout = window.setTimeout;
      const queuedTimers = [];
      window.setTimeout = function(fn, ms) { queuedTimers.push({ fn, ms }); return 0; };
      window.msiAutoSpeak = function(txt) { groundingLines.push(String(txt || '')); };
      window.speak = function(txt) { groundingLines.push(String(txt || '')); };
      try {
        goToGroundingPage();
        queuedTimers.forEach((t) => { try { t.fn(); } catch (e) {} });
      } finally {
        window.setTimeout = origSetTimeout;
        window.msiAutoSpeak = origAuto;
        window.speak = origSpeak2;
      }

      // P50: Voice Test in Recording Mode does not open #recBar
      showPage('parentVoice');
      const vRecMode = document.getElementById('vRecMode');
      if (vRecMode && !vRecMode.checked) { vRecMode.checked = true; vRecMode.onchange(); }
      document.getElementById('vTest').click();
      const recBarIdleText = (document.querySelector('#recBar .rb-text') || {}).textContent || '';
      const recOpenWithTestLine = recBarIdleText.includes('Hello! Let us learn together today.');
      if (vRecMode && vRecMode.checked) { vRecMode.checked = false; vRecMode.onchange(); }

      // P29: parentPhotos ARIA checked/selected states
      showPage('parentPhotos');
      const statBtn = document.querySelector('#parentPhotosBody [data-pstat="all"]');
      const modTab = document.querySelector('#phModTabs [data-pmod="all"]');

      return {
        gameRuleSpoken: spoken[0] || '',
        expectedRule: (window.translations && translations[currentLang] && translations[currentLang].r41) || 'Spot what grows and changes as you grow up',
        modAfterOpen,
        groundingCount: groundingLines.filter((l) => l === (translations[currentLang].groundingSubtitle || '')).length,
        recOpenWithTestLine,
        photoChecked: statBtn && statBtn.getAttribute('aria-checked'),
        photoTabSelected: modTab && modTab.getAttribute('aria-selected')
      };
    });
    await vp.waitForTimeout(280);
    ok(p4Res.gameRuleSpoken.includes(p4Res.expectedRule), 'P65 spoke Module 4 rule (' + p4Res.expectedRule + '), got: ' + p4Res.gameRuleSpoken);
    eq(p4Res.modAfterOpen, 2, 'P98 currentModuleId updated to 2');
    eq(p4Res.groundingCount, 1, 'P93 groundingSubtitle must be spoken once, got ' + p4Res.groundingCount);
    eq(p4Res.recOpenWithTestLine, false, 'P50 Voice Test must not show recording bar prompt');
    eq(p4Res.photoChecked, 'true', 'P29 photo filter radio has aria-checked');
    eq(p4Res.photoTabSelected, 'true', 'P29 photo module tab has aria-selected');
  });

  await test('Idle dot progression, hybrid idle hand, liveDemo voice sync & mouth demo, and hesitation auto-demo bar', async () => {
    const idleCtx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    await idleCtx.addInitScript(() => {
      localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
      localStorage.removeItem('msiHowSeen');
    });
    const ip = await idleCtx.newPage();
    await ip.goto('file://' + APP_FILE);
    await ip.waitForFunction(() => typeof showPage === 'function' && typeof msiIdleTarget === 'function');

    // 1. Body Parts Learning Mode: must walk through every red + green dot before Next Page, and show hybrid idle-hand
    const bpRes = await ip.evaluate(async () => {
      selectGenderAndProceed('boy');
      const bp = document.getElementById('bodyPartsPage');
      const firstId = msiIdleTarget(bp)?.id;

      msiIdleShowNow();
      await new Promise((r) => setTimeout(r, 420));
      const handOnDot = !!document.querySelector('.idle-hand');

      // Tap all red dots only -> idle must move to first green dot, NOT nextPageBtn
      document.querySelectorAll('#bodySvg circle.bp-sparkle').forEach((c) => c.dispatchEvent(new MouseEvent('click', { bubbles: true })));
      document.getElementById('feedbackPopup').style.display = 'none';
      const redT = msiIdleTarget(bp); const afterRedBar = !!redT && redT.classList.contains('fm-next'); // phones page the two pictures: the bar's Next opens the green dots
      document.querySelector('.fm-bar .fm-next').click();
      const afterRedId = msiIdleTarget(bp)?.id;

      // Softer/calm motion mode on interactive dot must suppress .idle-hand
      document.documentElement.classList.add('msi-soft');
      msiIdleShowNow();
      await new Promise((r) => setTimeout(r, 420));
      const handInCalm = !!document.querySelector('.idle-hand');
      document.documentElement.classList.remove('msi-soft');

      // Tap all green dots too -> now idle may point to nextPageBtn, with NO .idle-hand on nav button
      document.querySelectorAll('#bodySvgPublic circle.bp-sparkle').forEach((c) => c.dispatchEvent(new MouseEvent('click', { bubbles: true })));
      document.getElementById('feedbackPopup').style.display = 'none';
      const allT = msiIdleTarget(bp); const afterAllId = allT && (allT.id || (allT.classList.contains('fm-next') ? 'fm-next' : ''));
      msiIdleShowNow();
      await new Promise((r) => setTimeout(r, 420));
      const handOnNext = !!document.querySelector('.idle-hand');

      // Enter Practice Mode -> idle points to unfound mouth spot before Done, and to backToHomeBtn after all found
      document.getElementById('nextPageBtn').click();
      const practiceFirstPart = msiIdleTarget(bp)?.getAttribute('data-part');
      return { firstId, handOnDot, afterRedBar, afterRedId, handInCalm, afterAllId, handOnNext, practiceFirstPart };
    });
    eq(bpRes.firstId, 'mouthSparkle', 'idle must start on first red dot');
    eq(bpRes.handOnDot, true, 'hybrid idle hand appears on interactive dot');
    eq(bpRes.afterRedBar, true, 'after the red dots, idle points to the bar Next (phones show one picture at a time)');
    eq(bpRes.afterRedId, 'headSparkle', 'then idle moves to the first green dot instead of Next Page');
    eq(bpRes.handInCalm, false, 'Softer/calm mode suppresses moving idle hand');
    eq(bpRes.afterAllId, 'fm-next', 'after finishing all red+green dots, idle moves to the bar Next (it opens Practice)');
    eq(bpRes.handOnNext, false, 'Next Page button keeps calm spotlight ring without moving hand');
    eq(bpRes.practiceFirstPart, 'mouth', 'Practice Mode idle points to unfound private spot instead of Done');

    // 2. Body liveDemo: targets real mouth spot (not forehead), restores fill-opacity=0, and awaits speech onEnd before "Now you try!"
    const demoSyncRes = await ip.evaluate(async () => {
      const pm = document.getElementById('practiceMode');
      const mouth = document.querySelector('#practiceBodySvg circle[data-part="mouth"]');
      const mr = mouth.getBoundingClientRect();
      const mouthCy = mr.top + mr.height / 2;

      const spoken = [];
      let secondStartedEarly = false;
      const origSpeak = window.speak;
      let firstEnded = false;
      window.speak = function(txt, onEnd) {
        spoken.push({ t: txt, at: Date.now(), firstEndedBeforeThis: firstEnded });
        if (spoken.length === 1) {
          setTimeout(() => {
            firstEnded = true;
            if (typeof onEnd === 'function') onEnd();
          }, 2600);
        } else {
          if (!firstEnded) secondStartedEarly = true;
          setTimeout(() => { if (typeof onEnd === 'function') onEnd(); }, 200);
        }
      };
      try {
        const p = window.liveDemo(pm, 'body');
        await new Promise((r) => setTimeout(r, 1500));
        const midFingerRect = document.querySelector('#liveDemo .ld-f')?.getBoundingClientRect();
        const midMouthRect = mouth.getBoundingClientRect();
        const midMouthOp = mouth.getAttribute('fill-opacity');
        await p;
        return {
          spokenCount: spoken.length,
          secondStartedEarly,
          midMouthOp,
          afterMouthOp: mouth.getAttribute('fill-opacity'),
          popupVisible: document.getElementById('feedbackPopup').style.display !== 'none',
          fingerY: midFingerRect ? (midFingerRect.top + 6) : 0,
          mouthCy: midMouthRect.top + midMouthRect.height / 2
        };
      } finally {
        window.speak = origSpeak;
      }
    });
    eq(demoSyncRes.spokenCount, 2, 'liveDemo speaks instruction and Now you try');
    eq(demoSyncRes.secondStartedEarly, false, 'second voice line must wait until first voice finishes');
    eq(demoSyncRes.midMouthOp, '0.55', 'mouth spot visibly highlights during demo tap');
    eq(demoSyncRes.afterMouthOp, '0', 'mouth spot resets to 0 after demo so child starts from zero');
    eq(demoSyncRes.popupVisible, false, 'demo tap must not trigger real feedback popup');
    ok(Math.abs(demoSyncRes.fingerY - demoSyncRes.mouthCy) < 40, 'demo finger moves to mouth spot (' + Math.round(demoSyncRes.fingerY) + ' vs ' + Math.round(demoSyncRes.mouthCy) + ')');

    // 3. Compact visual bar + Pick2 idle target + hesitation auto-demo -> Replay button
    const autoRes = await ip.evaluate(async () => {
      localStorage.removeItem('msiHowSeen');
      window.msiAutoDemoDelayMs = 220;
      const origSpeak = window.speak;
      window.speak = function(txt, onEnd) { if (typeof onEnd === 'function') setTimeout(onEnd, 40); };
      try {
        showPage('toilet');
        await new Promise((r) => setTimeout(r, 60));
        const targetBeforeAnswer = msiIdleTarget(document.getElementById('toiletPage'));
        const isNextBtn = targetBeforeAnswer && targetBeforeAnswer.id === 'nextShowerBtn';
        const hasBar = !!document.querySelector('#toiletPage .howto-bar');
        const hasStepsOpen = !!document.querySelector('#toiletPage .howto-steps');
        const beforeLabel = document.querySelector('#toiletPage .howto-replay')?.textContent || '';
        await new Promise((r) => setTimeout(r, 320));
        const autoOpened = !!document.getElementById('liveDemo');
        if (document.querySelector('#liveDemo .ld-stop')) document.querySelector('#liveDemo .ld-stop').click();
        const afterLabel = document.querySelector('#toiletPage .howto-replay')?.textContent || '';
        return { isNextBtn, hasBar, hasStepsOpen, beforeLabel, autoOpened, afterLabel };
      } finally {
        window.speak = origSpeak;
        window.msiAutoDemoDelayMs = 12000;
      }
    });
    eq(autoRes.isNextBtn, false, 'toiletPage idle must not jump to Next before answering');
    eq(autoRes.hasBar, true, 'compact visual .howto-bar shown on exercise');
    eq(autoRes.hasStepsOpen, false, 'text steps collapsed by default for non-readers');
    ok(autoRes.beforeLabel.includes('Show me'), 'initial button reads Show me: ' + autoRes.beforeLabel);
    eq(autoRes.autoOpened, true, 'liveDemo auto-starts after hesitation timeout');
    ok(autoRes.afterLabel.includes('Replay'), 'after demo, button switches to Replay: ' + autoRes.afterLabel);

    await idleCtx.close();
  });

  await test('Question-specific memory feedback across all 22 mini-games, picture captions + VO, and Finish hold on final card', async () => {
    const fbCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await fbCtx.addInitScript(() => {
      localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
      localStorage.setItem('msi_watched', JSON.stringify({ '1-2-place': 1, '2-1-types': 1, '2-1-sort': 1, '3-1-face': 1, '3-2-body': 1, '4-1-change': 1, '5-1-people': 1, '5-1-touch': 1 }));
    });
    const fp = await fbCtx.newPage();
    await fp.goto('file://' + APP_FILE);
    await fp.waitForFunction(() => typeof msiGames === 'object' && typeof msiGameFeedback === 'object');

    // 1. Check all 22 games across all 3 tiers produce question-specific recaps (with second-person phrasing) in en, my, zh + no generic "enjoy it"
    const all22 = await fp.evaluate(() => {
      const missing = [];
      const pronounBad = [];
      const checkYou = (l, tag, r) => {
        if (!r) return;
        if (l === 'en' && !/\byou(r)?\b/i.test(r)) pronounBad.push(tag + '=' + r);
        if (l === 'my' && !/\banda\b/i.test(r)) pronounBad.push(tag + '=' + r);
        if (l === 'zh' && !/你/.test(r)) pronounBad.push(tag + '=' + r);
      };
      for (const l of ['en', 'my', 'zh']) {
        updateLanguage(l);
        for (const lv of [1, 2, 3]) {
          for (const g of msiGames.games) {
            const round = g.build(lv);
            if (g.type === 'sort') {
              for (const c of round.cards) {
                const r = msiGameFeedback.right(g.id, c.image, { answer: c.answer });
                if (!r) missing.push(l + ':t' + lv + ':' + g.id + ':' + c.image);
                else checkYou(l, l + ':t' + lv + ':' + g.id + ':' + c.image, r);
              }
            } else if (g.type === 'match') {
              const MAP = { feelHappy: 'happy', feelSad: 'sad', feelAngry: 'angry', feelScared: 'scared', feelTired: 'tired' };
              for (const pr of round.pairs) {
                const r = msiGameFeedback.right(g.id, pr.id, { answer: MAP[pr.labelKey] || '' });
                if (!r) missing.push(l + ':t' + lv + ':' + g.id + ':' + pr.id);
                else checkYou(l, l + ':t' + lv + ':' + g.id + ':' + pr.id, r);
              }
            } else if (g.type === 'pick' || g.type === 'meter') {
              for (const sc of round.scenes) {
                const r = msiGameFeedback.right(g.id, sc.id, { sceneKey: sc.sceneKey });
                if (!r) missing.push(l + ':t' + lv + ':' + g.id + ':' + sc.sceneKey);
                else checkYou(l, l + ':t' + lv + ':' + g.id + ':' + sc.sceneKey, r);
                if (g.type === 'meter' && !msiGameFeedback.meterStep1Right(sc.sceneKey)) missing.push(l + ':t' + lv + ':meterS1:' + sc.sceneKey);
              }
            } else if (g.type === 'order') {
              for (const s of round.steps) {
                const r = msiGameFeedback.right(g.id, s, {});
                if (!r) missing.push(l + ':t' + lv + ':' + g.id + ':' + s);
                else checkYou(l, l + ':t' + lv + ':' + g.id + ':' + s, r);
              }
            }
          }
        }
      }
      updateLanguage('en');
      const docRecap = msiGameFeedback.right('2-1-sort', '2.2 doctor.jpg', { answer: 'green' });
      const docWYellow = msiGameFeedback.wrong('2-1-sort', '2.2 doctor.jpg', 'yellow', { answer: 'green' });
      const docWRed = msiGameFeedback.wrong('2-1-sort', '2.2 doctor.jpg', 'red', { answer: 'green' });
      return { missing, pronounBad, docRecap, docWYellow, docWRed };
    });
    eq(all22.missing, [], 'every game item across all 22 games & 3 tiers must have question-specific right recap');
    eq(all22.pronounBad, [], 'all game right recaps must use second person (you/your, anda, 你)');
    ok(/health/i.test(all22.docRecap) && /parent/i.test(all22.docRecap) && !/enjoy it/i.test(all22.docRecap), 'doctor recap mentions health & parent: ' + all22.docRecap);
    ok(all22.docWYellow !== all22.docWRed && all22.docWYellow.includes('Try again') && all22.docWRed.includes('Try again'), 'wrong hints vary by tapped choice');

    // 2. Picture-only sort & match cards show captions + 48px VO button, and do not spoil the target label
    const capRes = await fp.evaluate(() => {
      const sortGames = ['2-1-sort', '2-1-types', '1-2-place', '4-1-change', '5-1-people', '3-1-face', '3-2-body'];
      const matchGames = ['2-3-match', '3-1a-match', '4-1b-care'];
      const issues = [];
      for (const id of sortGames) {
        msiGames.open(id);
        const cap = document.querySelector('#gamePlayHost .sort-cap');
        if (!cap || !cap.textContent.trim()) issues.push(id + ':no-cap');
        const btn = cap && cap.querySelector('button');
        if (!btn || btn.offsetHeight < 47.5) issues.push(id + ':small-vo-btn');
      }
      for (const id of matchGames) {
        msiGames.open(id);
        const cap = document.querySelector('#gamePlayHost .match-cap');
        if (!cap || !cap.textContent.trim()) issues.push(id + ':no-cap');
        const btn = cap && cap.querySelector('button');
        if (!btn || btn.offsetHeight < 47.5) issues.push(id + ':small-vo-btn');
      }
      msiGames.open('3-1-face');
      const faceCap = document.querySelector('#gamePlayHost .sort-cap span').textContent.toLowerCase();
      const faceAns = document.querySelector('.sort-card').dataset.answer;
      if (faceCap.includes(faceAns)) issues.push('3-1-face caption leaks ' + faceAns + ': ' + faceCap);
      msiGames.open('3-1a-match');
      const matchCap = document.querySelector('#gamePlayHost .match-cap span').textContent.toLowerCase();
      const ansWord = (document.querySelector('.match-label[data-id="' + document.querySelector('.match-pic').dataset.id + '"] .opt-txt').textContent || '').toLowerCase();
      if (matchCap.includes(ansWord)) issues.push('3-1a-match caption leaks ' + ansWord + ': ' + matchCap);
      return issues;
    });
    eq(capRes, [], 'all picture-only sort & match games show non-spoiling caption + >=48px VO button');

    // 3. Final card holds on Finish button across sort, match, pick, meter, order and speaks final question recap without premature "Well done!"
    const holdRes = await fp.evaluate(() => {
      const spoken = [];
      const origSpeak = window.speak;
      window.speak = function(txt) { spoken.push(String(txt || '')); };
      try {
        const out = {};
        // sort (1-2-place)
        msiGames.open('1-2-place');
        for (let i = 0; i < 4; i++) {
          const c = document.querySelector('.sort-card');
          document.querySelector('.sort-bucket[data-bucket="' + c.dataset.answer + '"]').click();
          const b = document.getElementById('sortNext');
          if (i < 3) b.click();
          else out.sortHold = { shown: b.style.display !== 'none', text: b.textContent, resultEmpty: document.getElementById('gameResult').innerHTML === '', lastSpoken: spoken[spoken.length - 1] || '' };
        }
        document.getElementById('sortNext').click();
        out.sortDone = document.getElementById('gameResult').textContent.includes('⭐');

        // match (3-1a-match)
        msiGames.open('3-1a-match', 1);
        for (let i = 0; i < 3; i++) {
          const p = document.querySelector('.match-pic');
          document.querySelector('.match-label[data-id="' + p.dataset.id + '"]').click();
          const b = document.getElementById('matchNext');
          if (i < 2) b.click();
          else out.matchHold = { shown: b.style.display !== 'none', text: b.textContent, resultEmpty: document.getElementById('gameResult').innerHTML === '', lastSpoken: spoken[spoken.length - 1] || '' };
        }
        document.getElementById('matchNext').click();
        out.matchDone = document.getElementById('gameResult').textContent.includes('⭐');

        // pick (2-4-pick)
        msiGames.open('2-4-pick', 1);
        for (let i = 0; i < 3; i++) {
          document.querySelector('.pick-choice[data-right="1"]').click();
          const b = document.getElementById('pickNext');
          if (i < 2) b.click();
          else out.pickHold = { shown: b.style.display !== 'none', text: b.textContent, resultEmpty: document.getElementById('gameResult').innerHTML === '', lastSpoken: spoken[spoken.length - 1] || '' };
        }
        document.getElementById('pickNext').click();
        out.pickDone = document.getElementById('gameResult').textContent.includes('⭐');

        // meter (3-4-meter)
        msiGames.open('3-4-meter', 1);
        const scenes = msiGames.games.find((x) => x.id === '3-4-meter').build(1).scenes;
        for (let i = 0; i < scenes.length; i++) {
          document.querySelector('.meter-size[data-size="' + scenes[i].size + '"]').click();
          document.querySelector('.meter-tool[data-right="1"]').click();
          const b = document.getElementById('meterNext');
          if (i < scenes.length - 1) b.click();
          else out.meterHold = { shown: b.style.display !== 'none', text: b.textContent, resultEmpty: document.getElementById('gameResult').innerHTML === '', lastSpoken: spoken[spoken.length - 1] || '' };
        }
        document.getElementById('meterNext').click();
        out.meterDone = document.getElementById('gameResult').textContent.includes('⭐');

        // order (2-2-order)
        msiGames.open('2-2-order', 1);
        const steps = ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg'];
        steps.forEach((s) => document.querySelector('.order-card[data-id="' + s + '"]').click());
        const ob = document.getElementById('orderNext');
        out.orderHold = { shown: ob.style.display !== 'none', text: ob.textContent, resultEmpty: document.getElementById('gameResult').innerHTML === '', lastSpoken: spoken[spoken.length - 1] || '' };
        ob.click();
        out.orderDone = document.getElementById('gameResult').textContent.includes('⭐');
        return out;
      } finally {
        window.speak = origSpeak;
      }
    });
    for (const k of ['sortHold', 'matchHold', 'pickHold', 'meterHold', 'orderHold']) {
      eq(holdRes[k].shown, true, k + ' button visible on final card');
      ok(holdRes[k].text.includes('Finish'), k + ' button labeled Finish: ' + holdRes[k].text);
      eq(holdRes[k].resultEmpty, true, k + ' waits for Finish before showing result');
      ok(!/Well done/i.test(holdRes[k].lastSpoken), k + ' speaks final question recap instead of Well done: ' + holdRes[k].lastSpoken);
    }
    ok(holdRes.sortDone && holdRes.matchDone && holdRes.pickDone && holdRes.meterDone && holdRes.orderDone, 'all 5 templates complete with star on Finish tap');

    await fbCtx.close();
  });

  await test('Research scaffolding: capability presets, Stage 0 shaping, silent mode, pointer demos, prompt fading, motor guard, mastery gating & analytics', async () => {
    const scCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await scCtx.addInitScript(() => {
      localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
      localStorage.setItem('msi_watched', JSON.stringify({ '1-2-place': 1, '2-1-types': 1, '2-1-sort': 1, '3-1-face': 1, '3-2-body': 1, '4-1-change': 1, '5-1-people': 1, '5-1-touch': 1 }));
      window.__spLog = [];
      const ss = {
        speaking: false, pending: false, getVoices: () => [], pause() {}, resume() {},
        cancel() { this.speaking = false; },
        speak(u) { this.speaking = true; window.__spLog.push(String(u && u.text || '')); }
      };
      Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
      window.SpeechSynthesisUtterance = function(t) { this.text = t; };
    });
    const sp = await scCtx.newPage();
    await sp.goto('file://' + APP_FILE);
    await sp.waitForFunction(() => typeof msiUxPreset === 'function' && typeof msiGames === 'object' && typeof msiRenderPortalAnalytics === 'function');

    // 1. Capability presets, Portal UI, CSS root classes & backup preservation
    const presetCheck = await sp.evaluate(async () => {
      showPage('parentPortal');
      const errP = msiUxPreset('errorless');
      const errCls = {
        vf: document.documentElement.classList.contains('msi-visual-focus'),
        ms: document.documentElement.classList.contains('msi-motor-safe')
      };
      const nrP = msiUxPreset('nonReader');
      const nrCls = {
        sym: document.documentElement.classList.contains('msi-symbol-only'),
        vf: document.documentElement.classList.contains('msi-visual-focus')
      };
      const nlP = msiUxPreset('nonListener');
      const nlCls = document.documentElement.classList.contains('msi-silent');
      document.querySelector('#uxGameProfileBox .ux-preset-btn[data-preset="standard"]').click();
      const stdP = msiUxProfile();
      const backupPayload = {
        app: 'MySafetyIsland', version: 1,
        localStorage: {
          msiUx: JSON.stringify({
            gamePreset: 'errorless', promptMode: 'errorless0s', textDensity: 'compact',
            silentMode: true, motorGuard: 'dwell', tierControl: 'stage0'
          })
        },
        photos: {}, recordings: {}
      };
      const validated = msiOfflineBackup.validateBackup(backupPayload);
      const parsedUx = JSON.parse(validated.localStorage.msiUx);
      return { errP, errCls, nrP, nrCls, nlP, nlCls, stdP, parsedUx };
    });
    eq(presetCheck.errP.promptMode, 'errorless0s');
    eq(presetCheck.errP.tierControl, 'stage0');
    eq(presetCheck.errCls, { vf: true, ms: true });
    eq(presetCheck.nrP.textDensity, 'symbol');
    eq(presetCheck.nrCls, { sym: true, vf: true });
    eq(presetCheck.nlP.silentMode, true);
    eq(presetCheck.nlCls, true);
    eq(presetCheck.stdP.gamePreset, 'standard');
    eq(presetCheck.parsedUx.motorGuard, 'dwell');
    eq(presetCheck.parsedUx.tierControl, 'stage0');
    eq(presetCheck.parsedUx.silentMode, true);

    // 2. Stage 0 distractor & sequence shaping + 5-1-touch Tier 3 caption fix
    const stage0Res = await sp.evaluate(() => {
      const sort0 = msiGames.games.find((g) => g.id === '2-1-sort').build(0);
      const pick0 = msiGames.games.find((g) => g.id === '2-4-pick').build(0);
      const meter0 = msiGames.games.find((g) => g.id === '3-4-meter').build(0);
      const order0 = msiGames.games.find((g) => g.id === '4-1a-hygiene').build(0);
      msiGames.open('4-1a-hygiene', 0);
      const anchors = document.querySelectorAll('#gamePlayHost .order-slot .order-card.is-anchor').length;
      const trayCards = document.querySelectorAll('#gamePlayHost .order-card:not(.is-anchor)').length;
      const touch3Cap = msiGameFeedback.cardCaption('5-1-touch', '2.1 hug.jpg', {});
      return {
        sortBuckets: sort0.buckets,
        pickCount: pick0.scenes.length,
        pickChoices: pick0.scenes[0].choices.length,
        meterSizes: meter0.sizes,
        meterTools: meter0.scenes[0].tools.length,
        orderSteps: order0.steps.length,
        orderActive: order0.items.length,
        anchors, trayCards, touch3Cap
      };
    });
    eq(stage0Res.sortBuckets, ['green', 'red']);
    eq(stage0Res.pickCount, 2);
    eq(stage0Res.pickChoices, 2);
    eq(stage0Res.meterSizes, [1, 3]);
    eq(stage0Res.meterTools, 2);
    eq(stage0Res.orderSteps, 3);
    eq(stage0Res.orderActive, 2);
    eq(stage0Res.anchors, 1);
    eq(stage0Res.trayCards, 2);
    ok(/hug/i.test(stage0Res.touch3Cap), '5-1-touch Tier 3 caption clarifies warm hug: ' + stage0Res.touch3Cap);

    // 3. Silent mode suppresses auto-speak while explicit speaker button still works
    const silentRes = await sp.evaluate(() => {
      msiUxPreset('nonListener');
      window.__spLog = [];
      msiGames.open('2-4-pick', 1);
      const autoCount = window.__spLog.length;
      document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
      const afterAnsCount = window.__spLog.length;
      document.querySelector('#gamePrompt button[aria-label*="Listen"], #gamePrompt button[aria-label]').click();
      const afterManualCount = window.__spLog.length;
      msiUxPreset('standard');
      return { autoCount, afterAnsCount, afterManualCount };
    });
    eq(silentRes.autoCount, 0, 'silentMode suppresses auto-speak on open');
    eq(silentRes.afterAnsCount, 0, 'silentMode suppresses auto-speak on answer');
    ok(silentRes.afterManualCount >= 1, 'explicit speaker button still reads aloud in silentMode');

    // 4. Animated pointer hand demo across all 5 templates + msi-soft suppression
    const demoRes = await sp.evaluate(() => {
      msiUxPreset('standard');
      const out = {};
      for (const [id, lv] of [['2-1-sort', 1], ['2-2-order', 1], ['2-3-match', 1], ['2-4-pick', 1], ['3-4-meter', 1]]) {
        msiGames.open(id, lv);
        document.getElementById('gameExampleBtn').click();
        out[id] = !!document.querySelector('#gamePlayHost .g-demo-hand');
      }
      msiUxSet({ soft: true });
      msiGames.open('2-4-pick', 1);
      document.getElementById('gameExampleBtn').click();
      out.softSuppressed = !document.querySelector('#gamePlayHost .g-demo-hand') && !!document.querySelector('#gamePlayHost .g-demo-target');
      msiUxSet({ soft: false });
      return out;
    });
    eq(demoRes['2-1-sort'], true, 'pointer demo runs on sort');
    eq(demoRes['2-2-order'], true, 'pointer demo runs on order');
    eq(demoRes['2-3-match'], true, 'pointer demo runs on match');
    eq(demoRes['2-4-pick'], true, 'pointer demo runs on pick');
    eq(demoRes['3-4-meter'], true, 'pointer demo runs on meter');
    eq(demoRes.softSuppressed, true, 'msi-soft hides floating hand while keeping static outline');

    // 5. Prompt fading (errorless0s immediate + delay2s paused during Calm)
    await sp.evaluate(() => { msiUxSet({ gamePreset: 'errorless', promptMode: 'errorless0s', tierControl: 'stage0', motorGuard: 'standard' }); msiGames.open('2-4-pick', 0); });
    ok(await sp.evaluate(() => !!document.querySelector('#gamePlayHost .pick-choice[data-right="1"].g-prompt-target[data-prompt-badge]')), 'errorless0s highlights target immediately with Tap here badge');

    await sp.evaluate(() => { msiUxSet({ gamePreset: 'standard', promptMode: 'delay2s', motorGuard: 'standard', tierControl: 'auto' }); msiGames.open('2-4-pick', 1); });
    await sp.waitForTimeout(900);
    await sp.click('#calmBtn');
    await sp.waitForTimeout(1600);
    eq(await sp.evaluate(() => !!document.querySelector('#gamePlayHost .g-prompt-target')), false, 'Calm overlay pauses delay2s prompt timer');
    await sp.click('#calmReady');
    await sp.waitForTimeout(1500);
    eq(await sp.evaluate(() => !!document.querySelector('#gamePlayHost .g-prompt-target')), true, 'prompt timer resumes and fires after Calm closes');

    // 6. Motor Guard: debounce post-Next lock & dwell 600ms hold
    await sp.evaluate(() => { msiUxSet({ gamePreset: 'standard', promptMode: 'off', motorGuard: 'debounce', tierControl: 'auto' }); msiGames.open('2-4-pick', 1); });
    await sp.waitForTimeout(400);
    await sp.evaluate(() => { document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click(); document.getElementById('pickNext').click(); });
    const blockedAfterNext = await sp.evaluate(() => {
      document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
      return !document.getElementById('pickNext');
    });
    eq(blockedAfterNext, true, 'debounce blocks stray tap within 350ms of Next');
    await sp.waitForTimeout(400);
    const worksAfterCooldown = await sp.evaluate(() => {
      document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
      return !!document.getElementById('pickNext');
    });
    eq(worksAfterCooldown, true, 'debounce allows intentional tap after 350ms cooldown');

    await sp.evaluate(() => { msiUxSet({ gamePreset: 'standard', promptMode: 'off', motorGuard: 'dwell', tierControl: 'auto' }); msiGames.open('2-4-pick', 1); });
    await sp.waitForTimeout(400);
    const shortClickBlocked = await sp.evaluate(() => {
      document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
      return {
        stillWaiting: !document.getElementById('pickNext'),
        hintText: document.getElementById('gameHint').textContent
      };
    });
    eq(shortClickBlocked.stillWaiting, true, 'dwell blocks instant click without hold');
    ok(/hold/i.test(shortClickBlocked.hintText), 'dwell shows hold reminder on short tap');
    await sp.evaluate(() => {
      const btn = document.querySelector('#gamePlayHost .pick-choice[data-right="1"]');
      btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    });
    eq(await sp.evaluate(() => !!document.querySelector('#gamePlayHost .is-dwelling .g-dwell-fill')), true, 'dwell renders active progress indicator');
    await sp.waitForTimeout(680);
    eq(await sp.evaluate(() => !!document.getElementById('pickNext')), true, 'dwell activates choice after 600ms hold');

    // 7. Mastery gating, Easier rollback, Caregiver Pin Tier, and Stage 0 / Independent Analytics
    const masteryRes = await sp.evaluate(() => {
      msiGames.forget();
      msiUxSet({ gamePreset: 'standard', promptMode: 'errorless0s', textDensity: 'full', silentMode: false, motorGuard: 'standard', tierControl: 'auto' });
      // Round A: Tier 0 prompted -> independentAcc 0%
      msiGames.open('2-4-pick', 0);
      for (let i = 0; i < 2; i++) {
        document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
        document.getElementById('pickNext').click();
      }
      const hist0 = msiGames.history().slice(-1)[0];

      // Round B: Tier 1 without prompts, 1 mistake on first item (2/3 = 67% < 80%) -> stays on Tier 1
      msiUxSet({ promptMode: 'off' });
      msiGames.open('2-4-pick', 1);
      document.querySelector('#gamePlayHost .pick-choice:not([data-right="1"])').click();
      document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
      document.getElementById('pickNext').click();
      for (let i = 1; i < 3; i++) {
        document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
        document.getElementById('pickNext').click();
      }
      const hasSummary = !!document.getElementById('gameIndepSummary');
      document.getElementById('gameAgain').click();
      const stayedTier = msiGames.stat('2-4-pick').lastTier;
      // Finish Round C with 100% independent accuracy -> advances to Tier 2
      for (let i = 0; i < 3; i++) {
        document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
        document.getElementById('pickNext').click();
      }
      // Pace rule: ONE clean round is not enough to move up; a 2nd clean round in a row is required.
      document.getElementById('gameAgain').click(); // streak 1 -> stays on Tier 1
      for (let i = 0; i < 3; i++) {
        document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
        document.getElementById('pickNext').click();
      }
      document.getElementById('gameAgain').click(); // streak 2 -> opens Tier 2
      for (let i = 0; i < 3; i++) {
        document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click();
        document.getElementById('pickNext').click();
      }
      const advancedTier = msiGames.stat('2-4-pick').lastTier;
      msiGames.open('2-4-pick', 1); // an easier set is the caregiver's choice now (level lock), not a child button
      const rolledBackCount = document.querySelectorAll('#gamePlayHost .pick-choice').length;
      const rolledBackText = document.getElementById('gamePlayHost').textContent;

      // Pin to Stage 0 via gamesList UI
      msiGames.showList(2);
      const pinSel = document.querySelector('.games-pin-sel[data-game="2-4-pick"]');
      pinSel.value = '0';
      pinSel.dispatchEvent(new Event('change'));
      const pinVal = msiGames.stat('2-4-pick').pinnedTier;

      // Analytics reflects Stage 0 and prompted ring / independent pill
      showPage('parentPortal');
      const hasIndepPill = !!document.querySelector('#portalAnalyticsCard .pa-indep-pill');
      const hasPromptedDot = !!document.querySelector('#portalAnalyticsCard svg.pa-trend-svg .pa-dot.is-prompted');
      const hasStage0Aria = [...document.querySelectorAll('#portalAnalyticsCard svg.pa-trend-svg .pa-hit')]
        .some((el0) => /Stage 0/i.test(el0.getAttribute('aria-label') || ''));

      return { hist0, hasSummary, stayedTier, easierExists: !!document.getElementById('gameEasier'), advancedTier, rolledBackCount, rolledBackText, pinVal, hasIndepPill, hasPromptedDot, hasStage0Aria };
    });
    eq(masteryRes.hist0.tier, 0);
    eq(masteryRes.hist0.independentAcc, 0);
    ok(masteryRes.hist0.prompted > 0, 'prompted item count recorded');
    eq(masteryRes.hasSummary, false, 'no score line is shown to the child');
    eq(masteryRes.stayedTier, 1, 'independentAcc < 80 stays on Tier 1');
    eq(masteryRes.easierExists, false, 'no child-facing Easier button');
    eq(masteryRes.advancedTier, 2, 'independentAcc >= 80 advances Tier 1 -> Tier 2');
    eq(masteryRes.rolledBackCount, 3, 'Tier 1 opens cleanly');
    ok(/do not know|too tight|pushes me/i.test(masteryRes.rolledBackText), 'Tier 1 scenario');
    eq(masteryRes.pinVal, 0, 'caregiver level lock saves pinnedTier 0');
    eq(masteryRes.hasIndepPill, true, 'Analytics shows Independent accuracy pill');
    eq(masteryRes.hasPromptedDot, true, 'Analytics distinguishes guided sessions with hollow ring dot');
    eq(masteryRes.hasStage0Aria, true, 'Analytics labels Stage 0 sessions cleanly');

    await scCtx.close();
  });

  await test('Startup setup guide: learner profile preset onboarding, trilingual switch, mobile overflow & custom preset sync', async () => {
    const wizCtx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    const wp = await wizCtx.newPage();
    const wErrors = [];
    wp.on('pageerror', (e) => wErrors.push(e.message));
    await wp.goto('file://' + APP_FILE);
    await wp.waitForSelector('#setupWizard', { state: 'visible' });

    const step1 = await wp.evaluate(() => ({
      eyebrow: document.querySelector('#setupWizard .sw-step-eyebrow')?.textContent?.trim(),
      previewCount: document.querySelectorAll('#setupWizard .sw-guide-preview li').length,
      roleSubs: document.querySelectorAll('#setupWizard .sw-role-sub').length,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    }));
    ok(/1\s*of\s*2/i.test(step1.eyebrow || ''), 'Step 1 indicator shown: ' + step1.eyebrow);
    eq(step1.previewCount, 3, 'Step 1 previews 3 setup items');
    eq(step1.roleSubs, 4, 'All 4 role cards show plain helper captions');
    eq(step1.overflow, false, 'Step 1 has no horizontal overflow on 375px viewport');

    // Move to Step 2 as Teacher
    await wp.click('.sw-grid .sw-opt >> nth=2');
    await wp.waitForSelector('#swProfileSection', { state: 'visible' });
    await wp.fill('#swPass', 'teach123');
    await wp.fill('#swPass2', 'teach123');
    await wp.click('#swProfileSection .sw-preset[data-preset="nonListener"]');

    // Switch language to zh mid-form: draft password & chosen preset must persist
    await wp.click('#setupWizard .sw-lang >> nth=2');
    const step2Zh = await wp.evaluate(() => ({
      eyebrow: document.querySelector('#setupWizard .sw-step-eyebrow')?.textContent?.trim(),
      p1: document.getElementById('swPass').value,
      p2: document.getElementById('swPass2').value,
      nonListenerOn: document.querySelector('#swProfileSection .sw-preset[data-preset="nonListener"]').classList.contains('on'),
      summary: document.getElementById('swPresetSummary')?.textContent || '',
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    }));
    ok(/2/.test(step2Zh.eyebrow || ''), 'Step 2 indicator translated cleanly: ' + step2Zh.eyebrow);
    eq(step2Zh.p1, 'teach123', 'Language switch keeps password input');
    eq(step2Zh.p2, 'teach123', 'Language switch keeps confirm password input');
    eq(step2Zh.nonListenerOn, true, 'Language switch keeps selected learner profile');
    ok(/静音/.test(step2Zh.summary), 'Summary updates to selected Chinese preset description');
    eq(step2Zh.overflow, false, 'Step 2 has no horizontal overflow on 375px viewport');

    // Switch back to en, pick Girl & Female voice, select Errorless Starter, and finish
    await wp.click('#setupWizard .sw-lang >> nth=0');
    await wp.click('#swProfileSection .sw-preset[data-preset="errorless"]');
    await wp.click('.sw-opt >> nth=1');
    await wp.click('#swStart');
    await wp.waitForTimeout(450);

    const portalAfterWiz = await wp.evaluate(() => {
      const ux = msiUxProfile();
      const activeBtns = [...document.querySelectorAll('#uxGameProfileBox .ux-preset-btn.is-on')].map((b) => b.getAttribute('data-preset'));
      return {
        page: currentPage,
        role: msiProfile()?.role,
        child: msiProfile()?.child,
        gamePreset: ux.gamePreset,
        promptMode: ux.promptMode,
        tierControl: ux.tierControl,
        motorSafeClass: document.documentElement.classList.contains('msi-motor-safe'),
        visualFocusClass: document.documentElement.classList.contains('msi-visual-focus'),
        activeBtns
      };
    });
    eq(portalAfterWiz.page, 'parentPortal');
    eq(portalAfterWiz.role, 'teacher');
    eq(portalAfterWiz.child, 'girl');
    eq(portalAfterWiz.gamePreset, 'errorless');
    eq(portalAfterWiz.promptMode, 'errorless0s');
    eq(portalAfterWiz.tierControl, 'stage0');
    eq(portalAfterWiz.motorSafeClass, true, 'errorless preset enables motor-safe layout');
    eq(portalAfterWiz.visualFocusClass, true, 'errorless preset enables compact visual focus');
    eq(portalAfterWiz.activeBtns, ['errorless'], 'Parent Portal immediately highlights chosen preset');

    // Customizing a setting in Parent Portal clears stale preset highlight -> custom + backup round-trip
    const customCheck = await wp.evaluate(() => {
      msiUxPreset('nonReader');
      const sel = document.getElementById('uxTextDensity');
      sel.value = 'full';
      sel.dispatchEvent(new Event('change'));
      const afterCustom = msiUxProfile();
      const activeBtns = document.querySelectorAll('#uxGameProfileBox .ux-preset-btn.is-on').length;
      const customNoteVisible = !document.getElementById('uxPresetCustomNote').hidden;
      const vfCleared = !document.documentElement.classList.contains('msi-visual-focus');
      const backupRes = msiOfflineBackup.validateBackup({
        app: 'MySafetyIsland',
        version: 1,
        localStorage: { msiUx: JSON.stringify(afterCustom) },
        photos: {},
        recordings: {}
      });
      const parsedBackup = JSON.parse(backupRes.localStorage.msiUx);
      return { afterCustom, activeBtns, customNoteVisible, vfCleared, backupPreset: parsedBackup.gamePreset };
    });
    eq(customCheck.afterCustom.gamePreset, 'custom', 'Custom edit flips gamePreset to custom');
    eq(customCheck.activeBtns, 0, 'No preset pill remains falsely highlighted after custom edit');
    eq(customCheck.customNoteVisible, true, 'Custom mix note shown in Parent Portal');
    eq(customCheck.vfCleared, true, 'Switching nonReader density back to full clears msi-visual-focus');
    eq(customCheck.backupPreset, 'custom', 'Backup validation preserves custom gamePreset');
    eq(wErrors, [], 'No page errors during startup setup & learner profile flow');

    await wizCtx.close();
  });

  await test('Cool/warm theme toggle, progress summary dialog and voice/photo coverage', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
    await ctx.addInitScript(() => {
      localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
      localStorage.setItem('msi_watched', JSON.stringify({ '2-4-pick': 1 }));
    });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto('file://' + APP_FILE);
    await pg.waitForTimeout(500);
    eq(await pg.evaluate(() => document.documentElement.getAttribute('data-msi-theme')), null, 'cool theme is the default');
    const coolMain = await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--nu-green').trim());
    eq(coolMain, '#2f6f8f', 'cool main colour is blue');
    await pg.evaluate(() => { msiGames.open('2-4-pick', 1); for (let i = 0; i < 3; i++) { document.querySelector('#gamePlayHost .pick-choice[data-right="1"]').click(); document.getElementById('pickNext').click(); } showPage('parentPortal'); });
    await pg.waitForSelector('.ux-theme-btn');
    await pg.click('.ux-theme-btn[data-theme="warm"]');
    eq(await pg.evaluate(() => document.documentElement.getAttribute('data-msi-theme')), 'warm', 'warm toggle sets the attribute');
    eq(await pg.evaluate(() => localStorage.getItem('msiTheme')), 'warm', 'theme is saved');
    eq(await pg.getAttribute('.ux-theme-btn[data-theme="warm"]', 'aria-pressed'), 'true', 'warm button pressed');
    await pg.click('.ux-theme-btn[data-theme="cool"]');
    eq(await pg.evaluate(() => document.documentElement.getAttribute('data-msi-theme')), null, 'cool toggle clears the attribute');
    await pg.waitForSelector('#cgOpen');
    const cov = await pg.evaluate(() => ({ v: msiVoiceCoverage(), p: msiPhotoCoverage() }));
    ok(cov.v.total > 0 && cov.p.total > 0 && cov.v.done === 0, 'coverage totals are reported');
    await pg.click('#cgOpen');
    await pg.waitForSelector('#cgSummary .cg-page');
    const txt = await pg.textContent('#cgSummary');
    ok(/What do I do\?/.test(txt) && /Independent accuracy/.test(txt), 'summary lists the played game and independent accuracy');
    await pg.keyboard.press('Escape');
    eq(await pg.evaluate(() => !!document.getElementById('cgSummary')), false, 'Escape closes the summary');
    eq(await pg.evaluate(() => document.activeElement && document.activeElement.id), 'cgOpen', 'focus returns to the opener');
    eq(errs, [], 'no page errors');
    await ctx.close();
  });

  // Popup helpers: wait for both comic images, and measure that the popup fits the viewport with no inner scroll
  const popImgsLoaded = (pg) => pg.waitForFunction(() => {
    const imgs = [...document.querySelectorAll('#msiChoicePopup .cq-panel-img')];
    return imgs.length === 2 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  });
  const popFit = (pg) => pg.evaluate(() => {
    const card = document.querySelector('#msiChoicePopup .msi-pop-card');
    const cr = card.getBoundingClientRect();
    const btns = [...card.querySelectorAll('.msi-pop-btn')];
    const wraps = [...card.querySelectorAll('.cq-img-wrap')].map((w) => w.getBoundingClientRect());
    return {
      inner: card.scrollHeight > card.clientHeight + 2,
      hScroll: card.scrollWidth > card.clientWidth + 2 || document.documentElement.scrollWidth > window.innerWidth + 2,
      inView: cr.top >= -1 && cr.bottom <= window.innerHeight + 1 && btns.every((b) => b.getBoundingClientRect().bottom <= window.innerHeight + 1),
      minH: Math.min(...wraps.map((r) => r.height)),
      stacked: wraps.length === 2 && wraps[1].top >= wraps[0].bottom - 1,
      distinct: new Set([...card.querySelectorAll('.cq-panel-img')].map((i) => i.getAttribute('src'))).size === 2
    };
  });

  await test('Visual consequence comic popups: pick games, Calm Meter Step 2, EN/MY/ZH, boy/girl, silent mode, prompt pause, a11y, mobile & desktop fit', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(() => {
      localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
      localStorage.setItem('msi_watched', JSON.stringify({
        '2-4-pick': 1, '3-3-pick': 1, '5-2-pick': 1, '1-1-privacy': 1, '4-2-care': 1, '5-3-consent': 1, '3-4-meter': 1
      }));
    });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto('file://' + APP_FILE);
    await pg.waitForTimeout(400);

    // 1. All 116+ choice keys + overrides resolve distinct, existing real/cartoon image pairs + valid fallback SVGs & differ between boy/girl
    const coverage = await pg.evaluate(() => {
      const pickGames = ['2-4-pick', '3-3-pick', '5-2-pick', '1-1-privacy', '4-2-care', '5-3-consent'];
      const keys = new Set();
      for (const gid of pickGames) {
        const g = msiGames.games.find((x) => x.id === gid);
        for (const lv of [1, 2, 3]) {
          const r = g.build(lv);
          r.scenes.forEach((sc) => sc.choices.forEach((c) => keys.add(sc.sceneKey + ':' + c.key)));
        }
      }
      // Also test girl 4-2-care and girl image adaptation
      if (typeof msiEditProfile === 'function') msiEditProfile('child', 'girl');
      else localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'girl', voice: 'female', setupDone: true }));
      const gCare = msiGames.games.find((x) => x.id === '4-2-care');
      for (const lv of [1, 2, 3]) {
        gCare.build(lv).scenes.forEach((sc) => sc.choices.forEach((c) => keys.add(sc.sceneKey + ':' + c.key)));
      }
      const gMeter = msiGames.games.find((x) => x.id === '3-4-meter');
      for (const lv of [1, 2, 3]) {
        gMeter.build(lv).scenes.forEach((sc) => sc.tools.forEach((tl) => keys.add(sc.sceneKey + ':' + tl.key)));
      }
      const girlTellSrc = msiConsequence.resolveImages('2-4-pick', 'pickS3', 'pickTellAdult', true).actionSrc;
      if (typeof msiEditProfile === 'function') msiEditProfile('child', 'boy');
      else localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
      const boyTellSrc = msiConsequence.resolveImages('2-4-pick', 'pickS3', 'pickTellAdult', false).actionSrc;

      let validCount = 0;
      const missing = [];
      const referencedRels = new Set();
      for (const pair of keys) {
        const [sceneKey, choiceKey] = pair.split(':');
        const imgs = msiConsequence.resolveImages('', sceneKey, choiceKey, false);
        const s1 = msiConsequence.renderPanelSvg('action', imgs.spec, false);
        const s2 = msiConsequence.renderPanelSvg('outcome', imgs.spec, true);
        if (imgs.actionRel && imgs.outcomeRel && imgs.actionRel !== imgs.outcomeRel && s1 && s1.includes('<svg') && s2 && s2.includes('<svg')) {
          validCount++;
          referencedRels.add(imgs.actionRel);
          referencedRels.add(imgs.outcomeRel);
        } else {
          missing.push(pair);
        }
      }
      return {
        total: keys.size,
        validCount,
        missing,
        rels: [...referencedRels],
        genderImgDiffers: boyTellSrc !== girlTellSrc && girlTellSrc.startsWith('girl/')
      };
    });
    ok(coverage.total >= 100 && coverage.missing.length === 0, 'Every choice across all 6 pick games + meter resolves distinct image pair & fallback SVG: missing=' + JSON.stringify(coverage.missing));
    eq(coverage.genderImgDiffers, true, 'Boy and girl profiles produce gender-adapted image paths when available');
    const missingRelFiles = coverage.rels.filter((rel) => !fs.existsSync(path.join(ROOT, 'app', rel)));
    eq(missingRelFiles, [], 'Every mapped consequence image exists on disk under app/');

    // 2. Pick game: 1st wrong tap = small on-page hint only (no popup); 2nd wrong tap = reveal popup with the WRONG choice's comic + the right answer
    await pg.evaluate(() => msiGames.open('2-4-pick', 1));
    await pg.waitForSelector('#gamePlayHost .pick-choice');
    await pg.click('#gamePlayHost .pick-choice:not([data-right="1"])');
    await pg.waitForTimeout(500);
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup')), true, '1st wrong pick tap opens no popup');
    ok((await pg.evaluate(() => document.getElementById('gameHint').textContent.trim())).length > 3, '1st wrong pick tap shows the small on-page hint');
    const wrongKeys = await pg.evaluate(() => [...document.querySelectorAll('#gamePlayHost .pick-choice')].filter((b) => !b.dataset.right && !b.classList.contains('g-wrong-tried')).map((b) => b.dataset.key));
    await pg.click(`#gamePlayHost .pick-choice[data-key="${wrongKeys[0]}"]`);
    await pg.waitForSelector('#msiChoicePopup[data-msi-open="1"]');
    await popImgsLoaded(pg);
    const rev = await pg.evaluate(() => ({
      cls: document.getElementById('msiChoicePopup').className,
      title: document.getElementById('msiPopTitle').textContent.trim(),
      say: document.getElementById('msiPopSay').textContent.trim(),
      rightLabel: document.querySelector('#gamePlayHost .pick-choice[data-right="1"] .opt-txt').textContent.replace('✓', '').trim(),
      tag1: document.querySelector('#msiChoicePopup .cq-panel-tag').textContent,
      btn: document.getElementById('pickNext').textContent.trim()
    }));
    ok(rev.cls.includes('msi-pop-reveal'), '2nd wrong tap opens a reveal-tone popup');
    ok(rev.say.includes('The right answer is:') && rev.say.includes(rev.rightLabel), 'Reveal popup names the right answer: ' + rev.say);
    ok(rev.tag1.includes('You picked:'), 'Reveal comic is the wrong choice the child made');
    eq(rev.btn, 'Next ›', 'Reveal popup has one Next button #pickNext');
    const fitD = await popFit(pg);
    eq([fitD.inner, fitD.hScroll, fitD.inView, fitD.distinct], [false, false, true, true], 'Reveal popup: 2 distinct loaded panels, fits 1280x860 with no scroll');
    eq(fitD.stacked, false, 'Panels sit side by side on desktop');
    // Image error falls back to a drawn SVG
    eq(await pg.evaluate(() => { document.querySelector('#msiChoicePopup .cq-panel-img').dispatchEvent(new Event('error')); return document.querySelectorAll('#msiChoicePopup svg.cq-svg').length === 1; }), true, 'Image error listener falls back to renderPanelSvg');
    await pg.keyboard.press('Tab');
    eq(await pg.evaluate(() => !!document.activeElement.closest('#msiChoicePopup')), true, 'Tab stays trapped inside the popup');
    await pg.keyboard.press('Escape');
    await pg.waitForSelector('#msiPopResume');
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup')), true, 'Escape hides the popup');
    await pg.click('#msiPopResume');
    await pg.waitForSelector('#pickNext');
    await pg.click('#pickNext');
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup') && document.querySelectorAll('#gamePlayHost .pick-choice').length > 0), true, 'Next closes the popup and shows the next scene');

    // Right answer: popup shows the right-choice comic; labels follow EN/MY/ZH
    await pg.evaluate(() => { updateLanguage('my'); });
    await pg.click('#gamePlayHost .pick-choice[data-right="1"]');
    await pg.waitForSelector('#pickNext');
    await popImgsLoaded(pg);
    ok((await pg.evaluate(() => document.getElementById('msiPopTitle').textContent)).length > 1, 'Right answer opens the answer popup');
    ok(await pg.evaluate(() => document.querySelector('#msiChoicePopup .cq-panel-tag').textContent.includes('Anda pilih:')), 'Malay panel tags render');
    eq(await pg.textContent('#pickNext'), 'Seterusnya ›', 'Malay Next label renders');
    await pg.click('#pickNext');
    await pg.evaluate(() => { updateLanguage('zh'); });
    await pg.click('#gamePlayHost .pick-choice[data-right="1"]');
    await pg.waitForSelector('#pickNext');
    eq(await pg.textContent('#pickNext'), '完成 ›', 'Chinese Finish label renders on the last scene');
    await pg.click('#pickNext');
    await pg.evaluate(() => { updateLanguage('en'); });

    // 3. Calm Meter: Step 1 no popup; Step 2 wrong -> hint only; 2nd wrong -> reveal popup; right -> answer popup
    await pg.evaluate(() => msiGames.open('3-4-meter', 1));
    await pg.click('#gamePlayHost .meter-size[data-size="1"]');
    await pg.waitForTimeout(500);
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup')), true, 'Calm Meter Step 1 stays inline (no popup)');
    await pg.click('#gamePlayHost .meter-tool:not([data-right="1"])');
    await pg.waitForTimeout(500);
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup')), true, 'Calm Meter Step 2 1st wrong tool opens no popup');
    await pg.click('#gamePlayHost .meter-tool:not([data-right="1"]):not(.g-wrong)');
    await pg.waitForSelector('#meterNext');
    await popImgsLoaded(pg);
    ok(await pg.evaluate(() => document.getElementById('msiChoicePopup').className.includes('msi-pop-reveal') && document.getElementById('msiPopSay').textContent.includes('The right answer is:')), 'Calm Meter 2nd wrong opens the reveal popup with the right answer');
    await pg.click('#meterNext');
    await pg.evaluate(() => msiGames.open('3-4-meter', 1));
    await pg.click('#gamePlayHost .meter-size[data-size="1"]');
    await pg.click('#gamePlayHost .meter-tool[data-right="1"]');
    await pg.waitForSelector('#meterNext');
    await popImgsLoaded(pg);
    ok(await pg.evaluate(() => document.getElementById('msiChoicePopup').className.includes('msi-pop-ok')), 'Calm Meter right tool opens the ok answer popup');
    await pg.click('#meterNext');
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup')), true, 'Meter Next closes the popup');

    // 4. Silent mode: popup does not auto-read, Listen still reads once
    const speakSetup = () => pg.evaluate(() => {
      window.__spoke = [];
      const o = window.__origSpeak || (window.__origSpeak = window.speak);
      window.speak = function(txt) { window.__spoke.push(txt); return o ? o.apply(this, arguments) : undefined; };
      msiUxSet({ silentMode: true, promptMode: 'off', textDensity: 'full', motorGuard: 'standard', tierControl: 'auto', gamePreset: 'custom' });
      msiGames.open('5-3-consent', 1);
    });
    await speakSetup();
    await pg.click('#gamePlayHost .pick-choice:not([data-right="1"])');
    await pg.waitForTimeout(500);
    await pg.evaluate(() => { window.__spoke.length = 0; });
    await pg.click('#gamePlayHost .pick-choice:not([data-right="1"]):not(.g-wrong-tried)');
    await pg.waitForSelector('#msiChoicePopup');
    await pg.waitForTimeout(300);
    eq(await pg.evaluate(() => window.__spoke.length), 0, 'Silent mode: popup does not auto-read');
    await pg.click('#msiPopListen');
    eq(await pg.evaluate(() => window.__spoke.length), 1, 'Listen button still reads the popup in silent mode');
    await pg.click('#pickNext');

    // 5. Prompt pause: a delay2s prompt stays paused while a popup is open and resumes after it closes
    const paused = await pg.evaluate(() => new Promise((resolve) => {
      msiUxSet({ silentMode: true, promptMode: 'delay2s', textDensity: 'full', motorGuard: 'standard', tierControl: 'auto', gamePreset: 'custom' });
      msiGames.open('5-3-consent', 1);
      msiChoicePopup.open({ title: 'Test', choices: [{ id: 'tmpPop', label: 'OK', primary: true }] });
      setTimeout(() => resolve(document.querySelectorAll('#gamePlayHost .g-prompt-target').length), 2300);
    }));
    eq(paused, 0, 'delay2s prompt timer stays paused while a popup is open');
    await pg.click('#tmpPop');
    await pg.waitForTimeout(2400);
    ok(await pg.evaluate(() => document.querySelectorAll('#gamePlayHost .g-prompt-target').length) >= 1, 'delay2s prompt resumes after the popup closes');
    await pg.evaluate(() => { window.speak = window.__origSpeak; msiUxSet({ silentMode: false, promptMode: 'off', textDensity: 'full', motorGuard: 'standard', tierControl: 'auto', gamePreset: 'standard' }); });

    // 6. Mobile 375x800: stacked full-width panels (>=160px high) and the Next button fit with no inner scroll
    await pg.setViewportSize({ width: 375, height: 800 });
    await pg.evaluate(() => msiGames.open('4-2-care', 1));
    await pg.click('#gamePlayHost .pick-choice[data-right="1"]');
    await pg.waitForSelector('#pickNext');
    await popImgsLoaded(pg);
    const fitM = await popFit(pg);
    eq([fitM.inner, fitM.hScroll, fitM.inView, fitM.stacked, fitM.distinct], [false, false, true, true, true], 'Right-answer popup fits 375x800: stacked, distinct, no scroll');
    ok(fitM.minH >= 158, 'Each phone panel is at least 160px high: ' + fitM.minH);
    await pg.click('#pickNext');
    await pg.click('#gamePlayHost .pick-choice:not([data-right="1"])');
    await pg.waitForTimeout(500);
    await pg.click('#gamePlayHost .pick-choice:not([data-right="1"]):not(.g-wrong-tried)');
    await pg.waitForSelector('#pickNext');
    await popImgsLoaded(pg);
    const fitR = await popFit(pg);
    eq([fitR.inner, fitR.hScroll, fitR.inView, fitR.stacked], [false, false, true, true], 'Reveal popup (right answer + wrong-choice comic) fits 375x800');
    ok(fitR.minH >= 158, 'Reveal panels are at least 160px high: ' + fitR.minH);
    await pg.click('#pickNext');

    eq(errs, [], 'No page errors during consequence popup test suite');
    await ctx.close();
  });

  await test('When Feelings Are Strong (3-3) scenarios: clue on 1st wrong, reveal popup on 2nd wrong, answer popup on right, all 4 pages, girl photos, congrats & mobile fit', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(() => {
      localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
    });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push(e.message));
    await pg.goto('file://' + APP_FILE);
    await pg.waitForTimeout(350);

    // Verify all 8 ss1..ss4 choice specs resolve distinct existing files + valid fallback SVGs & girl 3-3 toy adaptation
    const ssCov = await pg.evaluate(() => {
      const keys = [['ss1','ss1A'],['ss1','ss1B'],['ss2','ss2A'],['ss2','ss2B'],['ss3','ss3A'],['ss3','ss3B'],['ss4','ss4A'],['ss4','ss4B']];
      const bad = [], rels = [];
      for (const [sc, ck] of keys) {
        const imgs = msiConsequence.resolveImages('3-3-social', sc, ck, false);
        const s1 = msiConsequence.renderPanelSvg('action', imgs.spec, false);
        const s2 = msiConsequence.renderPanelSvg('outcome', imgs.spec, imgs.spec.t === 'ok');
        if (!imgs.actionRel || !imgs.outcomeRel || imgs.actionRel === imgs.outcomeRel || !s1.includes('<svg') || !s2.includes('<svg')) bad.push(ck);
        else { rels.push(imgs.actionRel, imgs.outcomeRel); }
      }
      if (typeof msiEditProfile === 'function') msiEditProfile('child', 'girl');
      const gToy = msiConsequence.resolveImages('3-3-social', 'ss3', 'ss3B', true);
      if (typeof msiEditProfile === 'function') msiEditProfile('child', 'boy');
      return { bad, rels: [...new Set(rels)], girlToyOk: gToy.actionSrc.startsWith('girl/') && gToy.outcomeSrc.startsWith('girl/') };
    });
    eq(ssCov.bad, [], 'All 8 When Feelings Are Strong scenario choices resolve distinct panels & fallback SVGs');
    eq(ssCov.girlToyOk, true, 'Girl profile adapts social scenario 3 images cleanly');
    const missingFiles = ssCov.rels.filter((rel) => !fs.existsSync(path.join(ROOT, 'app', rel)));
    eq(missingFiles, [], 'Every social scenario consequence image exists on disk');

    await pg.evaluate(() => openSubModule('3-3'));
    await pg.waitForSelector('#socialScenarioPage', { state: 'visible' });

    // Scenario 1: 1st wrong tap -> on-page clue only, no popup
    await pg.click('#socialScenarioOptionB');
    const clue = await pg.evaluate(() => ({
      popup: !!document.getElementById('msiChoicePopup'),
      fb: document.getElementById('socialScenarioFeedback').style.display,
      txt: document.getElementById('socialScenarioFeedbackText').textContent.trim(),
      sum: document.getElementById('socialScenarioSummary').style.display,
      next: document.getElementById('socialScenarioNextContainer').style.display
    }));
    eq(clue.popup, false, '1st wrong tap on scenario 1 opens no popup');
    eq(clue.fb, 'block', 'Scenario 1 wrong tap shows the small on-page clue');
    ok(clue.txt.length > 5, 'Clue has text');
    eq([clue.sum, clue.next], ['none', 'none'], 'Bottom summary and Continue stay hidden');

    // Right answer: popup with the right-choice comic; Next -> scenario 2
    await pg.click('#socialScenarioOptionA');
    await pg.waitForSelector('#socialNext');
    await popImgsLoaded(pg);
    const s1Ok = await pg.evaluate(() => ({
      cls: document.getElementById('msiChoicePopup').className,
      say: document.getElementById('msiPopSay').textContent.trim(),
      btn: document.getElementById('socialNext').textContent.trim()
    }));
    ok(s1Ok.cls.includes('msi-pop-ok'), 'Scenario 1 right answer opens an ok popup');
    ok(s1Ok.say.length > 20, 'Right-answer popup includes the result and the takeaway');
    eq(s1Ok.btn, 'Next ›', 'Right-answer popup has a Next button');
    await pg.click('#socialNext');
    await pg.waitForSelector('#socialScenario2Page', { state: 'visible' });
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup')), true, 'Next closes the popup and opens scenario 2');

    // Scenario 2: 2nd wrong tap -> reveal popup with the wrong-choice comic and the right answer
    await pg.click('#socialScenario2OptionB');
    await pg.waitForTimeout(500);
    eq(await pg.evaluate(() => !document.getElementById('msiChoicePopup')), true, 'Scenario 2 1st wrong tap opens no popup');
    await pg.click('#socialScenario2OptionB');
    await pg.waitForSelector('#socialNext');
    await popImgsLoaded(pg);
    const s2Rev = await pg.evaluate(() => ({
      cls: document.getElementById('msiChoicePopup').className,
      title: document.getElementById('msiPopTitle').textContent.trim(),
      right: document.getElementById('socialScenario2OptionAText').textContent.trim(),
      tag: document.querySelector('#msiChoicePopup .cq-panel-tag').textContent
    }));
    ok(s2Rev.cls.includes('msi-pop-reveal'), 'Scenario 2 2nd wrong tap opens a reveal popup');
    ok(s2Rev.title.includes('The right answer is:') && s2Rev.title.includes(s2Rev.right), 'Reveal popup names the right answer');
    ok(s2Rev.tag.includes('You picked:'), 'Reveal comic shows the wrong choice the child made');
    const fit2 = await popFit(pg);
    eq([fit2.inner, fit2.hScroll, fit2.inView, fit2.distinct], [false, false, true, true], 'Scenario 2 reveal popup fits 1280x860 with distinct panels');
    await pg.click('#socialNext');
    await pg.waitForSelector('#socialScenario3Page', { state: 'visible' });

    // Scenario 3: wrong then right
    await pg.click('#socialScenario3OptionB');
    await pg.click('#socialScenario3OptionA');
    await pg.waitForSelector('#socialNext');
    await popImgsLoaded(pg);
    await pg.click('#socialNext');
    await pg.waitForSelector('#socialScenario4Page', { state: 'visible' });

    // Scenario 4 on mobile 375x800: right answer popup with summary fits; Next opens the end popup -> Next opens topic 3-4
    await pg.setViewportSize({ width: 375, height: 800 });
    await pg.click('#socialScenario4OptionA');
    await pg.waitForSelector('#socialNext');
    await popImgsLoaded(pg);
    const fit4 = await popFit(pg);
    eq([fit4.inner, fit4.hScroll, fit4.inView, fit4.stacked, fit4.distinct], [false, false, true, true, true], 'Scenario 4 popup fits 375x800 with stacked distinct panels');
    ok(fit4.minH >= 158, 'Phone panels are at least 160px high: ' + fit4.minH);
    eq(await pg.evaluate(() => document.getElementById('socialScenario4NextContainer').style.display), 'none', 'Bottom Back to Module stays hidden on Scenario 4');
    // Reveal on phone as well (fresh scenario 4 page)
    await pg.evaluate(() => showPage('socialScenario4'));
    await pg.click('#socialScenario4OptionB');
    await pg.waitForTimeout(500);
    await pg.click('#socialScenario4OptionB');
    await pg.waitForSelector('#socialNext');
    await popImgsLoaded(pg);
    const fit4r = await popFit(pg);
    eq([fit4r.inner, fit4r.hScroll, fit4r.inView], [false, false, true], 'Scenario 4 reveal popup fits 375x800');
    await pg.click('#socialNext');
    await pg.waitForSelector('#msiChoicePopup #cgNext', { state: 'visible' });
    await pg.click('#cgNext');
    await pg.waitForSelector('#deepBreathingPage', { state: 'visible' });

    eq(errs, [], 'No page errors during When Feelings Are Strong popup flow');
    await ctx.close();
  });

  await test('Gentle Hints spotlight: stays clear of sticky #msiCrumbs, #planStrip, and <nav> across 840x460, 1024x550, and 390x720', async () => {
    for (const vp of [{ w: 840, h: 460 }, { w: 1024, h: 550 }, { w: 390, h: 720 }]) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      await ctx.addInitScript(() => {
        localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true }));
      });
      const pg = await ctx.newPage();
      await pg.goto('file://' + APP_FILE);
      await pg.waitForFunction(() => typeof showPage === 'function' && typeof msiIdleShowNow === 'function');
      await pg.evaluate(() => { openSubModule('3-3'); showPage('socialScenario3'); msiIdleShowNow(); });
      await pg.waitForTimeout(430);
      const res = await pg.evaluate(() => {
        const cr = document.getElementById('msiCrumbs').getBoundingClientRect();
        const nav = document.querySelector('body > nav').getBoundingClientRect();
        const ring = document.querySelector('.idle-ring')?.getBoundingClientRect();
        const tip = document.querySelector('.idle-tip')?.getBoundingClientRect();
        const calm = document.getElementById('calmBtn').getBoundingClientRect();
        const headerBottom = (cr.height > 0 && cr.top <= 8 && cr.bottom > 0) ? Math.round(cr.bottom) : 0;
        const navTop = (nav.height > 0 && nav.top > window.innerHeight * 0.5 && nav.width > window.innerWidth * 0.5) ? Math.round(nav.top) : window.innerHeight;
        const ringClearsCalm = ring.right <= calm.left + 1 || ring.bottom <= calm.top + 1 || ring.top >= calm.bottom - 1;
        return {
          hasActiveCls: document.body.classList.contains('msi-idle-active'),
          planOpacity: getComputedStyle(document.getElementById('planStrip')).opacity,
          ringAboveNav: !!ring && ring.bottom <= navTop + 4,
          ringBelowHeader: !!ring && ring.top >= headerBottom,
          tipBelowHeader: !!tip && tip.top >= headerBottom,
          tipAboveNav: !!tip && tip.bottom <= navTop,
          ringClearsCalm
        };
      });
      eq(res.hasActiveCls, true, `${vp.w}x${vp.h} sets msi-idle-active class`);
      eq(res.planOpacity, '0', `${vp.w}x${vp.h} hides #planStrip during active spotlight`);
      eq(res.ringBelowHeader, true, `${vp.w}x${vp.h} ring stays below #msiCrumbs`);
      eq(res.ringAboveNav, true, `${vp.w}x${vp.h} ring stays above <nav>`);
      eq(res.tipBelowHeader, true, `${vp.w}x${vp.h} Tap here banner stays below #msiCrumbs`);
      eq(res.tipAboveNav, true, `${vp.w}x${vp.h} Tap here banner stays above <nav>`);
      eq(res.ringClearsCalm, true, `${vp.w}x${vp.h} ring clears #calmBtn`);
      await ctx.close();
    }
  });

  await test('Choice popup: 3 choices, focus, Tab trap, Esc pill, silent mode, fit, languages, Take a break returns', async () => {
    const out = [];
    for (const vp of [{ width: 375, height: 800 }, { width: 1280, height: 800 }]) {
      const ctx = await browser.newContext({ viewport: vp });
      await ctx.addInitScript(() => { localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true })); });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', (e) => errs.push(e.message));
      await pg.goto('file://' + APP_FILE);
      await pg.waitForTimeout(350);
      const r = await pg.evaluate(async () => {
        const o = {}; const log = []; window.speak = (t) => log.push(t); window.__ev = [];
        window.addEventListener('msi:popupopen', () => window.__ev.push('o')); window.addEventListener('msi:popupclose', () => window.__ev.push('c'));
        const media = document.createElement('div');
        media.innerHTML = '<div style="height:170px;background:#ccd"></div><div style="height:170px;background:#cdc"></div>';
        const picked = [];
        msiChoicePopup.open({ title: 'Well done!', say: 'Because it is safe.', media,
          choices: [{ id: 'cpA', label: 'A', primary: true, onPick: () => picked.push('A') }, { id: 'cpB', label: 'B' }, { id: 'cpC', label: 'C' }, { id: 'cpD', label: 'D' }] });
        const d = document.getElementById('msiChoicePopup');
        o.role = d.getAttribute('role'); o.modal = d.getAttribute('aria-modal'); o.open = msiChoicePopup.isOpen();
        o.btns = d.querySelectorAll('.msi-pop-choices button').length; o.focus = document.activeElement.id; o.spokenOnOpen = log.length;
        o.notModal = !d.querySelector('.modal');
        const card = d.querySelector('.msi-pop-card'), last = d.querySelector('.msi-pop-choices').lastElementChild.getBoundingClientRect();
        o.fit = card.scrollHeight <= card.clientHeight + 2 && last.bottom <= innerHeight;
        // Esc -> pill, pill -> same popup
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        o.afterEsc = [msiChoicePopup.isOpen(), !!document.getElementById('msiPopResume')];
        document.getElementById('msiPopResume').click();
        o.afterPill = [msiChoicePopup.isOpen(), !document.getElementById('msiPopResume'), document.activeElement.id];
        document.getElementById('cpA').click();
        o.picked = picked.join(''); o.closed = !msiChoicePopup.isOpen();
        // silent mode: no auto speak; Listen still speaks once
        msiUxPreset('nonListener'); log.length = 0;
        msiChoicePopup.open({ title: 'T', say: 'S', choices: [{ id: 'cpA', label: 'A' }] });
        o.silentAuto = log.length;
        document.getElementById('msiPopListen').click(); o.silentListen = log.length;
        msiChoicePopup.close(); msiUxPreset('standard');
        // end popup: exactly Next / Again / Break, labels follow the language
        msiEndPopup({ title: 'You finished it!', onNext() { window.__nx = 1; }, onAgain() {}, ids: { next: 'epN', again: 'epA' } });
        const lab = () => [...document.querySelectorAll('#msiChoicePopup .msi-pop-choices button')].map((b) => b.textContent);
        o.en = lab(); updateLanguage('my'); o.my = lab(); updateLanguage('zh'); o.zh = lab(); updateLanguage('en');
        o.primary = document.activeElement.id;
        // Take a break -> Calm; closing Calm brings the popup back
        let saved = 0; msiChoicePopup.close();
        msiEndPopup({ title: 'x', onNext() {}, onBreak() { saved++; } });
        [...document.querySelectorAll('#msiChoicePopup button')].find((b) => /break/i.test(b.textContent)).click();
        o.calm = [saved, msiChoicePopup.isOpen(), !!document.getElementById('calmNow').hasAttribute('data-msi-open')];
        document.getElementById('calmReady').click();
        o.back = msiChoicePopup.isOpen(); msiChoicePopup.close();
        o.ev = window.__ev.join('');
        return o;
      });
      out.push(r);
      eq(errs, [], vp.width + ' no page errors');
      await ctx.close();
    }
    for (const r of out) {
      eq([r.role, r.modal, r.open, r.btns, r.focus, r.notModal], ['dialog', 'true', true, 3, 'cpA', true], 'dialog basics, 4th choice dropped, primary focused');
      eq(r.spokenOnOpen, 1, 'reads aloud on open'); eq(r.fit, true, 'card with 2-panel media fits the viewport');
      eq(r.afterEsc, [false, true], 'Esc hides the popup and shows the resume pill'); eq(r.afterPill, [true, true, 'cpA'], 'pill reopens it');
      eq([r.picked, r.closed], ['A', true]); eq([r.silentAuto, r.silentListen], [0, 1], 'silent mode: no auto speak, Listen speaks once');
      eq(r.en, ['› Next', '↻ Do it again', '☾ Take a break']); eq(r.my[0], '› Seterusnya'); eq(r.zh[2], '☾ 休息一下'); eq(r.primary, 'epN');
      eq(r.calm, [1, false, true], 'Take a break saves and opens Calm'); eq(r.back, true, 'closing Calm reopens the popup');
      ok(r.ev.startsWith('o'), 'popupopen fired');
    }
    // Tab stays inside
    const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    await ctx.addInitScript(() => { localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true })); });
    const pg = await ctx.newPage(); await pg.goto('file://' + APP_FILE); await pg.waitForTimeout(350);
    await pg.evaluate(() => msiChoicePopup.open({ title: 'T', choices: [{ id: 'cpA', label: 'A' }, { id: 'cpB', label: 'B' }] }));
    for (let i = 0; i < 6; i++) { await pg.keyboard.press('Tab'); ok(await pg.evaluate(() => !!document.activeElement.closest('#msiChoicePopup')), 'Tab stays in the popup'); }
    await ctx.close();
  });

  // ---- No scroll: every child page and game fits above the bottom nav / Next bar, with popups closed ----
  await test('No scroll: every child page and game fits above the nav and the Next bar (375x800 and 1280x800 in en and my, 375 in zh, Large text at 375 in en and my, plus the leftover answer panels)', async () => {
    const src = appSource().split('\n'), at = src.findIndex((l) => l.startsWith('function showPage('));
    const ids = src.slice(at, at + 680).join('\n').match(/pageId === '([A-Za-z0-9]+)'/g).map((s) => s.match(/'(.+)'/)[1])
      .filter((v, i, a) => a.indexOf(v) === i).filter((i) => !/^parent|^progressReport|^gamePlay$/.test(i));
    ok(ids.length > 50, 'found the child pages (' + ids.length + ')');
    const measure = (pg) => pg.evaluate(async () => {
      await Promise.all([...document.images].filter((i) => i.offsetParent && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 1500); })));
      await new Promise((r) => setTimeout(r, 250));
      const els = [...document.querySelectorAll('main > div[id], body > div[id]')].filter((e) => e.offsetHeight > 0 && !/Modal|Popup|popup|recBar|setupWizard|photoBar|reviewBar|langBox|msiCrumbs|calm|plan/i.test(e.id));
      const pageEl = els[els.length - 1];
      let limit = innerHeight;
      const navs = [...document.querySelectorAll('nav')].filter((n) => n.offsetHeight && getComputedStyle(n).position === 'fixed' && n.getBoundingClientRect().top > innerHeight / 2);
      if (navs.length) limit = Math.min(limit, ...navs.map((n) => n.getBoundingClientRect().top));
      const bar = document.querySelector('.fm-bar, #relCircles .rc-nav');
      if (bar && bar.offsetHeight && getComputedStyle(bar).position === 'fixed') limit = Math.min(limit, bar.getBoundingClientRect().top);
      let bottom = 0, who = '';
      const bad = [];
      if (pageEl) for (const e of pageEl.querySelectorAll('*')) {
        if (e.closest('.fm-bar, #relCircles .rc-nav')) continue;
        const dt = e.closest('details'); if (dt && !dt.open && e.tagName !== 'SUMMARY' && !e.closest('summary')) continue;
        const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
        const r = e.getBoundingClientRect(); if (!(r.height > 0 && r.width > 0)) continue;
        if (!(!e.children.length || e.tagName === 'BUTTON' || e.tagName === 'IMG' || e.tagName === 'SVG')) continue;
        if (r.bottom > bottom) { bottom = r.bottom; who = e.tagName + '#' + e.id + ':' + (e.textContent || '').trim().slice(0, 14); }
        if ((e.tagName === 'BUTTON' || e.onclick) && r.bottom > limit) bad.push(e.id || e.textContent.trim().slice(0, 14));
      }
      return { bottom: Math.round(bottom), limit: Math.round(limit), who, bad: bad.slice(0, 4) };
    });
    // leftover answer / finished panels in their shown state (popups closed)
    const STATES = [
      ['scenario-feedback', () => { showPage('scenario'); let w = 0, wl = -1; shuffledScenarios.forEach((sc, i) => { const l = ((scenarioFeedbacks[currentLang] || {})[sc.image] || '').length; if (l > wl) { wl = l; w = i; } }); currentScenarioIndex = w; loadCurrentScenario(); selectAnswer(shuffledScenarios[w].answer === 'green' ? 'red' : 'green'); }],
      ['boundaries-feedback', () => { showPage('boundariesRules'); document.getElementById('boundariesYesBtn').click(); msiChoicePopup.close(); }],
      ['stopsign-done', () => { showPage('stopSign'); document.getElementById('ssMain').style.display = 'none'; document.getElementById('ssDone').style.display = 'block'; }],
      ['privacyhouse-done', () => { showPage('privacyHouse'); document.getElementById('phMain').style.display = 'none'; document.getElementById('phDone').style.display = 'block'; }],
      ['emotionmirror-done', () => { showPage('emotionMirror'); document.getElementById('emMain').style.display = 'none'; document.getElementById('emDone').style.display = 'block'; }],
      ['game-result', () => { msiGames.open('2-2-order'); const $ = (s) => document.querySelector(s); ['2.4 say no.jpg', '2.4 run.jpg', '2.4 tell mom.jpg'].forEach((i) => $('.order-card[data-id="' + i + '"]').click()); const n = $('#orderNext'); if (n && n.style.display !== 'none') n.click(); msiChoicePopup.close(); }],
    ];
    const offenders = [];
    for (const [w, lang, large] of [[375, 'en'], [375, 'my'], [1280, 'en'], [1280, 'my'], [375, 'zh'], [375, 'en', 'large'], [375, 'my', 'large']]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
      await ctx.addInitScript(() => { localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true })); });
      const pg = await ctx.newPage(); await pg.goto('file://' + APP_FILE); await pg.waitForTimeout(800);
      if (lang !== 'en') await pg.evaluate((l) => updateLanguage(l), lang);
      if (large) await pg.evaluate(() => document.documentElement.classList.add('msi-large'));
      const check = async (name) => { const m = await measure(pg); if (m.bottom > m.limit + 1 || m.bad.length) offenders.push(w + '/' + lang + (large ? '/large' : '') + ' ' + name + ' bottom=' + m.bottom + ' limit=' + m.limit + ' ' + m.who + ' [' + m.bad.join('|') + ']'); };
      for (const id of ids) { await pg.evaluate((i) => { window.scrollTo(0, 0); showPage(i); }, id); await pg.waitForTimeout(60); await check(id); }
      const games = await pg.evaluate(() => msiGames.games.map((g) => g.id));
      for (const gid of games) { await pg.evaluate((g) => { window.scrollTo(0, 0); msiGames.open(g, 1); }, gid); await pg.waitForTimeout(60); await check('game:' + gid); }
      for (const [name, fn] of STATES) { await pg.evaluate('(' + fn.toString() + ')()'); await pg.waitForTimeout(500); await check('state:' + name); }
      await ctx.close();
    }
    eq(offenders, [], 'pages that scroll or hide a button below the fold');
  });

  // ---- Picture sizes: teaching pictures at least 160 (phone) / 240 (laptop), answer pictures at least 96, faces and bodies not cropped ----
  await test('Picture sizes: teaching pictures >=160 at 375 and >=240 at 1280, answer pictures >=96, family photo / situation cards / Privacy House picture not cropped', async () => {
    const page = (id) => "showPage('" + id + "')";
    const game = (id) => "msiGames.open('" + id + "', 1)";
    const T = 'teach', A = 'answer';
    const SLOTS = [];
    ['toothBrushingPage', 'showerSteps', 'morningHygiene', 'morningHygienePage2', 'toiletRoutinePage'].forEach((p) => SLOTS.push([p, page(p), '.fm-cap:not(.fm-hidden) > img', T]));
    SLOTS.push(['commonChangesBodyGrowth', page('commonChangesBodyGrowth'), '.fm-cap:not(.fm-hidden) img', T], ['bodyParts', page('bodyParts'), '#bodyImage, #bodyImagePublic', T], ['handWashingPage', page('handWashingPage'), '.fm-cap:not(.fm-hidden) img', T], ['wetDream', page('wetDream'), '.fm-cap:not(.fm-hidden) img', T], ['skillTrainer', page('skillTrainer'), '.fm-cap:not(.fm-hidden) img', T]);
    ['Happy', 'Sad', 'Angry', 'Scared'].forEach((e) => SLOTS.push(['bodyEmotion' + e, page('bodyEmotion' + e), '.fm-cap:not(.fm-hidden) img', T]));
    ['Sad', 'Angry', 'Scared'].forEach((e) => SLOTS.push(['emotion' + e, page('emotion' + e), 'div[style*="max-width: 700px"] > div:first-child img', T], ['emotion' + e + ' clue icon', page('emotion' + e), '.fm-cap:not(.fm-hidden) .face-ico', A]));
    ['socialScenario', 'socialScenario2', 'socialScenario3', 'socialScenario4'].forEach((p) => SLOTS.push([p + ' scene', page(p), '[id$="Card"] img', T], [p + ' options', page(p), '[id$="OptionA"] img, [id$="OptionB"] img', A]));
    ['emotionMatch', 'emotionSadMatch', 'emotionAngryMatch', 'emotionScaredMatch'].forEach((p) => SLOTS.push([p, page(p), '[id$="MatchGrid"] img', A]));
    SLOTS.push(['scenario', page('scenario'), '#scenarioImage', T], ['deepBreathing flower', page('deepBreathing'), '#breathingFlower', T],
      ['emotionMirror (guide closed)', page('emotionMirror') + "; var g = document.querySelector('.howto-got'); if (g) g.click();", '#emTarget svg', T],
      ['relationshipCategorisation', page('relationshipCategorisation'), '#rcImg', T], ['situations', page('situations'), '.situation-card img', T], ['toilet', page('toilet'), '.situation-card img', T],
      ['privacyHouse', page('privacyHouse'), '#phCard > img, #phCard > .ph-emoji', T],
      ['quiz showering', page('showeringQuiz'), '.shower-draggable-img', A], ['quiz tooth', page('toothBrushingQuizPage'), '.tooth-draggable-img', A], ['quiz hand', page('handWashingQuizPage'), '.draggable-img', A],
      ['game sort', game('2-1-sort'), '#gamePlayHost .sort-card img', T], ['game match', game('3-1a-match'), '#gamePlayHost .match-pic img', T]);
    ['4-1a-hygiene', '2-2-order', '3-5-calm', '1-2-order'].forEach((g) => SLOTS.push(['game ' + g, game(g), '.order-tray .order-card img', A]));
    const bad = [], cropped = [];
    for (const w of [375, 1280]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
      await ctx.addInitScript(() => { localStorage.setItem('msiProfile', JSON.stringify({ role: 'parent', child: 'boy', voice: 'female', setupDone: true })); });
      const pg = await ctx.newPage(); await pg.goto('file://' + APP_FILE); await pg.waitForTimeout(800);
      for (const [name, reach, sel, role] of SLOTS) {
        await pg.evaluate((r) => { window.scrollTo(0, 0); new Function(r)(); }, reach);
        await pg.waitForTimeout(650);
        const r = await pg.evaluate(async (s) => {
          await Promise.all([...document.images].filter((i) => i.offsetParent && !i.complete).map((i) => new Promise((x) => { i.onload = i.onerror = x; setTimeout(x, 1500); })));
          const els = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
          return { n: els.length, min: Math.min(...els.map((e) => { const b = e.getBoundingClientRect(); return Math.round(Math.min(b.width, b.height)); })), fit: els.map((e) => getComputedStyle(e).objectFit) };
        }, sel);
        const need = role === A ? 96 : (w === 375 ? 160 : 240);
        if (!r.n) bad.push(w + ' ' + name + ': no picture found for ' + sel);
        else if (r.min < need) bad.push(w + ' ' + name + ': ' + r.min + 'px < ' + need);
        if (/rcImg|situation-card|phCard/.test(sel) && r.fit.some((f) => f === 'cover')) cropped.push(w + ' ' + name);
      }
      await ctx.close();
    }
    eq(bad, [], 'pictures below their minimum');
    eq(cropped, [], 'pictures cropped with object-fit:cover');
  });

  await browser.close();
}

(async () => {
  try { await apiTests(); } catch (e) { failed++; failures.push('API suite crashed: ' + e.message); console.log(e); }
  try { await appTests(); } catch (e) { failed++; failures.push('App suite crashed: ' + e.message); console.log(e); }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  if (failed) { console.log(failures.map((f) => ' - ' + f).join('\n')); process.exit(1); }
  process.exit(0);
})();
