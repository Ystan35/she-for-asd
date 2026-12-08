// Feedback API for My Safety Island (Vercel serverless function + Express adapter).
// Storage: Upstash Redis from the Vercel Marketplace. Connecting it to the project adds
//   KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
// Team inbox: set FEEDBACK_ADMIN_KEY in the project's environment variables.
// Telegram alerts (optional): set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID. Only the messages
//   chosen by shouldNotify() are forwarded; everything is still saved for the team inbox.
//   POST /api/feedback            -> save one feedback message (anyone)
//   GET  /api/feedback?limit=200  -> list newest messages (header x-admin-key required)

// Vercel's Node runtime (not this code) calls url.parse() for each request, which makes Node log a red
// DEP0169 deprecation warning. It is harmless, so hide only that one to keep real errors easy to spot.
const _emitWarning = process.emitWarning;
process.emitWarning = function (warning, ...rest) {
  const code = (rest[0] && typeof rest[0] === 'object') ? rest[0].code : rest[1];
  if (code === 'DEP0169' || (warning && warning.code === 'DEP0169')) return;
  return _emitWarning.call(process, warning, ...rest);
};

const crypto = require('crypto');

const LIST = 'msi:feedback';
const REPLIED = 'msi:replied'; // hash: feedback id -> time the team marked it replied
const REPLIES = 'msi:replies'; // hash: feedback id -> JSON { at, text } of the email the team sent
const MAX_KEEP = 5000;
const MAX_BODY_BYTES = 20000;
const ADMIN_FAIL_LIMIT = 10;
const ADMIN_WINDOW_MS = 5 * 60 * 1000;

// Forwarded to Telegram: general feedback, complaints, bugs, and any thumbs-down page rating.
const NOTIFY_CATEGORIES = ['general', 'complaint', 'bug'];
const CATEGORY_LABELS = {
  general: '💬 General feedback', complaint: '⚠️ Complaint', bug: '🐞 Bug',
  idea: '💡 Idea', content: '📖 Lesson content', other: '📝 Other', problem: '🐞 Something is wrong'
};

async function fetchWithTimeout(url, options, timeoutMs) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function shouldNotify(item) {
  if (item.spam) return false;
  if (item.rating === 'down') return true;
  return item.kind === 'general' && NOTIFY_CATEGORIES.includes(item.category);
}

function telegramText(item) {
  const title = item.rating === 'down'
    ? '👎 Page not clear: ' + (item.page || 'unknown page')
    : (CATEGORY_LABELS[item.category] || '💬 Feedback');
  const lines = ['My Safety Island – ' + title, ''];
  lines.push(item.comment || '(no comment)');
  lines.push('');
  if (item.contact) lines.push('📧 The parent left an email. Reply from the team page.');
  if (item.kind === 'general' && item.page) lines.push('Page: ' + item.page);
  const meta = [item.lang, item.version, item.device].filter(Boolean).join(' · ');
  if (meta) lines.push(meta);
  lines.push(item.ts);
  return lines.join('\n').slice(0, 4000);
}

function telegramConfig() {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim(), chat = (process.env.TELEGRAM_CHAT_ID || '').trim();
  return token && chat ? { token, chat } : null;
}

// Sends one Telegram message. Never throws; returns { ok, error }.
async function sendTelegram(text) {
  const tg = telegramConfig();
  if (!tg) return { ok: false, error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set (redeploy after adding them).' };
  try {
    const r = await fetchWithTimeout('https://api.telegram.org/bot' + tg.token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: tg.chat, text, disable_web_page_preview: true })
    }, 5000);
    if (r.ok) return { ok: true };
    let d = {}; try { d = await r.json(); } catch (e) {}
    const error = 'Telegram ' + r.status + ': ' + (d.description || 'error') +
      (d.parameters && d.parameters.migrate_to_chat_id ? ' – use TELEGRAM_CHAT_ID ' + d.parameters.migrate_to_chat_id : '');
    console.error(error);
    return { ok: false, error };
  } catch (e) {
    console.error('Telegram error', e.message);
    return { ok: false, error: 'Could not reach Telegram: ' + e.message };
  }
}

async function notifyTelegram(item) {
  if (!telegramConfig() || !shouldNotify(item)) return { ok: false, skipped: true };
  return sendTelegram(telegramText(item));
}

const memStore = { lists: new Map(), hashes: new Map(), counters: new Map(), expiries: new Map() };
const adminFailCache = new Map();

function pruneMemoryCounters() {
  const now = Date.now();
  for (const [k, exp] of memStore.expiries.entries()) {
    if (exp <= now) {
      memStore.expiries.delete(k);
      memStore.counters.delete(k);
    }
  }
  if (memStore.counters.size > 5000) memStore.counters.clear();
}

function redisConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (url && token) return { url: url.replace(/\/$/, ''), token };
  if (process.env.FEEDBACK_ALLOW_MEMORY === '1') return { memory: true };
  return null;
}

function runMemoryCommand(c) {
  const [cmd, key, ...a] = c;
  switch (cmd) {
    case 'PING': return 'PONG';
    case 'INCR': {
      pruneMemoryCounters();
      const next = (memStore.counters.get(key) || 0) + 1;
      memStore.counters.set(key, next);
      return next;
    }
    case 'EXPIRE': {
      const sec = Math.max(1, parseInt(a[0], 10) || 60);
      memStore.expiries.set(key, Date.now() + sec * 1000);
      return 1;
    }
    case 'LPUSH': {
      const list = memStore.lists.get(key) || [];
      list.unshift(a[0]);
      memStore.lists.set(key, list);
      return list.length;
    }
    case 'LTRIM': {
      const list = memStore.lists.get(key) || [];
      memStore.lists.set(key, list.slice(+a[0], +a[1] + 1));
      return 'OK';
    }
    case 'LRANGE': {
      const list = memStore.lists.get(key) || [];
      return list.slice(+a[0], +a[1] + 1);
    }
    case 'LLEN': return (memStore.lists.get(key) || []).length;
    case 'HSET': {
      const hash = memStore.hashes.get(key) || new Map();
      hash.set(a[0], a[1]);
      memStore.hashes.set(key, hash);
      return 1;
    }
    case 'HDEL': {
      const hash = memStore.hashes.get(key);
      if (hash) a.forEach((f) => hash.delete(f));
      return 1;
    }
    case 'HMGET': {
      const hash = memStore.hashes.get(key);
      return a.map((f) => (hash && hash.has(f) ? hash.get(f) : null));
    }
    case 'HGETALL': {
      const hash = memStore.hashes.get(key);
      if (!hash) return [];
      const out = [];
      for (const [k, v] of hash.entries()) out.push(k, v);
      return out;
    }
    default: return null;
  }
}

async function redis(cfg, commands) {
  if (cfg && cfg.memory) {
    return commands.map((c) => ({ result: runMemoryCommand(c) }));
  }
  const r = await fetchWithTimeout(cfg.url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands)
  }, 6000);
  if (!r.ok) throw new Error('storage error ' + r.status);
  return r.json();
}

function clean(v, max) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
}

function cleanMultiline(v, max) {
  if (typeof v !== 'string') return '';
  return v
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    try {
      if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > MAX_BODY_BYTES) return { __tooLarge: true };
    } catch (e) {}
    return req.body;
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) return { __tooLarge: true };
    try { return JSON.parse(req.body); } catch (e) { return { __badJson: true }; }
  }
  return new Promise((resolve) => {
    const chunks = [];
    let totalBytes = 0, tooLarge = false, done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    req.on('data', (c) => {
      if (done || tooLarge) return;
      const buf = Buffer.isBuffer(c) ? c : Buffer.from(String(c));
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
        finish({ __tooLarge: true });
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (done) return;
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text.trim()) return finish({});
      try { finish(JSON.parse(text)); } catch (e) { finish({ __badJson: true }); }
    });
    req.on('error', () => finish({ __badJson: true }));
    // Client disconnected mid-upload: ignore the request instead of processing it as empty
    req.on('close', () => finish({ __aborted: true }));
  });
}

function clientIp(req) {
  if (process.env.VERCEL === '1') {
    const raw = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0];
    const ip = clean(String(raw || ''), 60);
    if (ip) return ip;
  } else if (process.env.TRUST_PROXY === '1') {
    const raw = req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0];
    const ip = clean(String(raw || ''), 60);
    if (ip) return ip;
  }
  return clean(String((req.socket && req.socket.remoteAddress) || ''), 60) || 'unknown';
}

// ---- Reply emails, sent from the app's own sender address (never a team member's personal email) ----
function isEmail(v) {
  return typeof v === 'string' && v.length <= 120 &&
    /^[^\s@,;"'<>()\\]+(?:\.[^\s@,;"'<>()\\]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,63}$/.test(v);
}
function maskEmail(v) {
  if (!isEmail(v)) return v ? '(not an email)' : '';
  const [u, d] = v.split('@');
  return u.slice(0, 1) + '***@' + d;
}
// Senders, first one set up wins: a shared team Gmail (GMAIL_USER + GMAIL_APP_PASSWORD), Brevo, or Resend.
const SETUP_HINT = 'add GMAIL_USER and GMAIL_APP_PASSWORD (or REPLY_FROM_EMAIL with BREVO_API_KEY / RESEND_API_KEY), then redeploy';
function emailConfig() {
  const rawName = (process.env.REPLY_FROM_NAME || 'My Safety Island').replace(/[\r\n"<>]/g, ' ').trim() || 'My Safety Island';
  const replyToRaw = (process.env.REPLY_TO_EMAIL || '').trim();
  const replyTo = isEmail(replyToRaw) ? replyToRaw : '';
  const gUser = (process.env.GMAIL_USER || '').trim(), gPass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (gUser && gPass) return { via: 'gmail', from: gUser, gPass, name: rawName, replyTo };
  const from = (process.env.REPLY_FROM_EMAIL || '').trim();
  const brevo = (process.env.BREVO_API_KEY || '').trim(), resend = (process.env.RESEND_API_KEY || '').trim();
  if (!from || !(brevo || resend)) return null;
  return { via: brevo ? 'brevo' : 'resend', from, name: rawName, replyTo, brevo, resend };
}
async function sendEmail(to, subject, text) {
  const ec = emailConfig();
  if (!ec) return { ok: false, error: 'Email is not set up: ' + SETUP_HINT + '.' };
  if (ec.via === 'gmail') {
    try {
      const nodemailer = require('nodemailer');
      const t = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: ec.from, pass: ec.gPass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000
      });
      await t.sendMail({ from: { name: ec.name, address: ec.from }, to, subject, text, ...(ec.replyTo ? { replyTo: ec.replyTo } : {}) });
      return { ok: true };
    } catch (e) {
      const error = 'Gmail: ' + (e.responseCode === 535 || /Username and Password not accepted|Invalid login/i.test(e.message)
        ? 'login not accepted. Check GMAIL_USER and that GMAIL_APP_PASSWORD is an App password (needs 2-Step Verification).'
        : e.message);
      console.error(error);
      return { ok: false, error };
    }
  }
  try {
    let r;
    if (ec.brevo) {
      r = await fetchWithTimeout('https://api.brevo.com/v3/smtp/email', {
        method: 'POST', headers: { 'api-key': ec.brevo, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ sender: { name: ec.name, email: ec.from }, to: [{ email: to }], subject, textContent: text, ...(ec.replyTo ? { replyTo: { email: ec.replyTo } } : {}) })
      }, 8000);
    } else {
      r = await fetchWithTimeout('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: 'Bearer ' + ec.resend, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: '"' + ec.name + '" <' + ec.from + '>', to: [to], subject, text, ...(ec.replyTo ? { reply_to: ec.replyTo } : {}) })
      }, 8000);
    }
    if (r.ok) return { ok: true };
    let d = {}; try { d = await r.json(); } catch (e) {}
    const error = (ec.brevo ? 'Brevo ' : 'Resend ') + r.status + ': ' + (d.message || d.error || 'error');
    console.error(error);
    return { ok: false, error };
  } catch (e) {
    return { ok: false, error: 'Could not reach the email service: ' + e.message };
  }
}
const SUBJECTS = { en: 'Re: your feedback on My Safety Island', my: 'Re: maklum balas anda tentang My Safety Island', zh: '回复：您对 My Safety Island 的反馈' };

function isTeam(req) {
  const key = (process.env.FEEDBACK_ADMIN_KEY || '').trim();
  const given = req.headers['x-admin-key'];
  if (!key || typeof given !== 'string') return false;
  // Compare SHA-256 digests so key length never leaks via early return.
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(key).digest();
  return crypto.timingSafeEqual(a, b);
}

function memAdminCheck(ip, increment) {
  const now = Date.now();
  const win = Math.floor(now / ADMIN_WINDOW_MS);
  if (adminFailCache.size > 2000) {
    for (const [k, v] of adminFailCache.entries()) {
      if (v.win !== win) adminFailCache.delete(k);
    }
  }
  const cur = adminFailCache.get(ip);
  const count = (cur && cur.win === win ? cur.count : 0) + (increment ? 1 : 0);
  if (increment) adminFailCache.set(ip, { win, count });
  return count;
}

async function checkAdminRateLimit(req, res, cfg) {
  const ip = clientIp(req);
  const win = Math.floor(Date.now() / ADMIN_WINDOW_MS);
  const rlKey = 'msi:admin_rl:' + ip + ':' + win;

  let failsBefore = memAdminCheck(ip, false);
  if (cfg) {
    try {
      const out = await redis(cfg, [['GET', rlKey]]);
      const remote = Number(out && out[0] && out[0].result);
      if (Number.isFinite(remote) && remote > failsBefore) {
        failsBefore = remote;
        adminFailCache.set(ip, { win, count: failsBefore });
      }
    } catch (e) {}
  }
  if (failsBefore >= ADMIN_FAIL_LIMIT) {
    res.status(429).json({ error: 'Too many failed attempts. Please wait a few minutes.' });
    return false;
  }
  if (isTeam(req)) return true;

  let fails = memAdminCheck(ip, true);
  if (cfg) {
    try {
      const out = await redis(cfg, [['INCR', rlKey], ['EXPIRE', rlKey, String(Math.ceil(ADMIN_WINDOW_MS / 1000) + 60)]]);
      if (out[0] && typeof out[0].result === 'number') {
        fails = Math.max(fails, out[0].result);
        adminFailCache.set(ip, { win, count: fails });
      }
    } catch (e) {}
  }
  if (fails > ADMIN_FAIL_LIMIT) {
    res.status(429).json({ error: 'Too many failed attempts. Please wait a few minutes.' });
    return false;
  }
  res.status(401).json({ error: 'Team key required.' });
  return false;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const cfg = redisConfig();

  if (req.method === 'POST') {
    const b = await readBody(req);
    if (b && b.__aborted) return; // client disconnected mid-upload: nothing to answer
    if (b && b.__tooLarge) return res.status(413).json({ error: 'Feedback message is too large.' });
    if (b && b.__badJson) return res.status(400).json({ error: 'Invalid request body.' });

    if (b.action === 'reply') {
      // Team only: email a reply to the parent. The address is looked up here and never sent to the browser.
      if (!(await checkAdminRateLimit(req, res, cfg))) return;
      if (!cfg) return res.status(503).json({ error: 'Feedback storage is not connected yet.' });
      const id = clean(b.id, 40), text = typeof b.message === 'string' ? b.message.replace(/\r/g, '').trim().slice(0, 5000) : '';
      if (!id || !text) return res.status(400).json({ error: 'Write a reply first.' });
      let item = null;
      try {
        for (let offset = 0; offset < MAX_KEEP; offset += 500) {
          const batch = await redis(cfg, [['LRANGE', LIST, String(offset), String(Math.min(MAX_KEEP - 1, offset + 499))]]);
          const rows = (batch[0] && batch[0].result) || [];
          for (const raw of rows) {
            try { const it = JSON.parse(raw); if (it.id === id) { item = it; break; } } catch (e) {}
          }
          if (item || rows.length < 500) break;
        }
      } catch (e) {
        console.error('Redis lookup error:', e.message);
        return res.status(503).json({ error: 'Feedback storage is temporarily unavailable.' });
      }
      if (!item) return res.status(404).json({ error: 'Message not found.' });
      if (!isEmail(item.contact)) return res.status(400).json({ error: 'This parent did not leave an email address.' });
      const sent = await sendEmail(item.contact, SUBJECTS[item.lang] || SUBJECTS.en, text);
      if (!sent.ok) return res.status(502).json({ error: sent.error });
      const at = new Date().toISOString();
      try {
        await redis(cfg, [['HSET', REPLIED, id, at], ['HSET', REPLIES, id, JSON.stringify({ at, text })]]);
      } catch (e) {
        console.error('Redis reply status save error:', e.message);
        return res.status(200).json({ ok: true, id, repliedAt: at, warning: 'Reply email was sent, but saving status failed.' });
      }
      return res.status(200).json({ ok: true, id, repliedAt: at });
    }

    if (b.action === 'replied') {
      // Team only: mark a message as replied (or undo).
      if (!(await checkAdminRateLimit(req, res, cfg))) return;
      if (!cfg) return res.status(503).json({ error: 'Feedback storage is not connected yet.' });
      const id = clean(b.id, 40);
      if (!id) return res.status(400).json({ error: 'Missing id.' });
      const at = new Date().toISOString();
      try {
        await redis(cfg, b.undo ? [['HDEL', REPLIED, id], ['HDEL', REPLIES, id]] : [['HSET', REPLIED, id, at]]);
      } catch (e) {
        console.error('Redis replied error:', e.message);
        return res.status(503).json({ error: 'Feedback storage is temporarily unavailable.' });
      }
      return res.status(200).json({ ok: true, id, repliedAt: b.undo ? null : at });
    }

    const kind = ['general', 'page'].includes(b.kind) ? b.kind : 'general';
    const item = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      ts: new Date().toISOString(),
      kind,
      category: clean(b.category, 40),
      rating: ['up', 'down'].includes(b.rating) ? b.rating : '',
      comment: cleanMultiline(b.comment, 2000),
      contact: clean(b.contact, 120),
      page: clean(b.page, 80),
      lang: clean(b.lang, 5),
      version: clean(b.version, 40),
      device: clean(b.device, 40)
    };
    // Hidden 'website' box: robots fill it, but so can phone autofill. Keep the message, flag it, skip Telegram.
    if (b.website) item.spam = true;
    if (!item.comment && !item.rating) return res.status(400).json({ error: 'Empty feedback.' });
    if (!cfg) {
      // No storage yet: still deliver alert-worthy messages to Telegram; anything else stays queued on the device.
      if (shouldNotify(item) && telegramConfig()) {
        const tg = await notifyTelegram(item);
        if (tg.ok) return res.status(200).json({ ok: true, id: item.id, stored: false });
      }
      return res.status(503).json({ error: 'Feedback storage is not connected yet.' });
    }

    try {
      // simple rate limit: 10 messages per minute per client address
      const ip = clientIp(req);
      const rl = 'msi:rl:' + ip + ':' + Math.floor(Date.now() / 60000);
      const out = await redis(cfg, [['INCR', rl], ['EXPIRE', rl, '120']]);
      if (out[0] && out[0].result > 10) return res.status(429).json({ error: 'Too many messages, please try again in a minute.' });

      const pushRes = await redis(cfg, [['LPUSH', LIST, JSON.stringify(item)], ['LRANGE', LIST, String(MAX_KEEP), String(MAX_KEEP + 50)], ['LTRIM', LIST, '0', String(MAX_KEEP - 1)]]);
      const evicted = (pushRes[1] && pushRes[1].result) || [];
      if (evicted.length) {
        const evictedIds = evicted.map((raw) => { try { return JSON.parse(raw).id; } catch (e) { return null; } }).filter(Boolean);
        if (evictedIds.length) {
          await redis(cfg, [['HDEL', REPLIED, ...evictedIds], ['HDEL', REPLIES, ...evictedIds]]);
        }
      }
    } catch (e) {
      console.error('Redis feedback save error:', e.message);
      return res.status(503).json({ error: 'Feedback storage is temporarily unavailable.' });
    }

    const tg = await notifyTelegram(item);
    // One log line per message, so it can be traced in Vercel → Logs (no message text or email logged).
    console.log('feedback saved', item.id, item.kind, item.category || item.rating, item.spam ? 'FLAGGED-SPAM' : '',
      'telegram:', tg.skipped ? 'not needed' : (tg.ok ? 'sent' : 'FAILED ' + tg.error));
    return res.status(200).json({ ok: true, id: item.id, stored: true, alerted: !!tg.ok });
  }

  if (req.method === 'GET') {
    if (!(await checkAdminRateLimit(req, res, cfg))) return;
    if (req.query && req.query.check) {
      // Setup check for the team: what is connected, plus a test message to Telegram.
      const out = {
        storage: !!cfg,
        storageMode: cfg ? (cfg.memory ? 'memory' : 'redis') : 'unconfigured',
        telegramConfigured: !!telegramConfig()
      };
      if (cfg) { try { await redis(cfg, [['PING']]); } catch (e) { out.storage = false; out.storageError = e.message; } }
      const tg = await sendTelegram('✅ My Safety Island: test message. Telegram alerts are working.');
      out.telegram = tg.ok; if (!tg.ok) out.telegramError = tg.error;
      const ec = emailConfig();
      out.email = !!ec; if (ec) out.emailFrom = ec.from + ' via ' + ec.via; else out.emailError = SETUP_HINT;
      return res.status(200).json(out);
    }
    if (!cfg) return res.status(503).json({ error: 'Feedback storage is not connected yet.' });
    const limit = Math.min(1000, Math.max(1, parseInt((req.query && req.query.limit) || '200', 10) || 200));
    let out;
    try {
      out = await redis(cfg, [['LRANGE', LIST, '0', String(limit - 1)], ['LLEN', LIST]]);
    } catch (e) {
      console.error('Redis list error:', e.message);
      return res.status(503).json({ error: 'Feedback storage is temporarily unavailable.' });
    }
    const items = (out[0].result || []).map((s) => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
    const ids = items.map((it) => it.id).filter(Boolean);
    const replied = {}, replies = {};
    if (ids.length) {
      try {
        const meta = await redis(cfg, [['HMGET', REPLIED, ...ids], ['HMGET', REPLIES, ...ids]]);
        const repDates = (meta[0] && meta[0].result) || [];
        const repTexts = (meta[1] && meta[1].result) || [];
        ids.forEach((id, idx) => {
          if (repDates[idx]) replied[id] = repDates[idx];
          if (repTexts[idx]) replies[id] = repTexts[idx];
        });
      } catch (e) {
        console.error('Redis reply metadata error:', e.message);
      }
    }
    items.forEach((it) => {
      if (replied[it.id]) it.repliedAt = replied[it.id];
      if (replies[it.id]) { try { it.reply = JSON.parse(replies[it.id]); } catch (e) {} }
      // Parents' email addresses never leave the server.
      it.canReply = isEmail(it.contact);
      it.contact = maskEmail(it.contact);
    });
    return res.status(200).json({ total: out[1].result || 0, items });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};
