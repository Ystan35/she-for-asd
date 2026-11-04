// Feedback API for My Safety Island (Vercel serverless function, no dependencies).
// Storage: Upstash Redis from the Vercel Marketplace. Connecting it to the project adds
//   KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
// Team inbox: set FEEDBACK_ADMIN_KEY in the project's environment variables.
// Telegram alerts (optional): set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID. Only the messages
//   chosen by shouldNotify() are forwarded; everything is still saved for the team inbox.
//   POST /api/feedback            -> save one feedback message (anyone)
//   GET  /api/feedback?limit=200  -> list newest messages (header x-admin-key required)

const LIST = 'msi:feedback';
const MAX_KEEP = 5000;

// Forwarded to Telegram: general feedback, complaints, bugs, and any thumbs-down page rating.
const NOTIFY_CATEGORIES = ['general', 'complaint', 'bug'];
const CATEGORY_LABELS = {
  general: '💬 General feedback', complaint: '⚠️ Complaint', bug: '🐞 Bug',
  idea: '💡 Idea', content: '📖 Lesson content', other: '📝 Other', problem: '🐞 Something is wrong'
};

function shouldNotify(item) {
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
  if (item.contact) lines.push('Reply to: ' + item.contact);
  if (item.kind === 'general' && item.page) lines.push('Page: ' + item.page);
  const meta = [item.lang, item.version, item.device].filter(Boolean).join(' · ');
  if (meta) lines.push(meta);
  lines.push(item.ts);
  return lines.join('\n').slice(0, 4000);
}

async function notifyTelegram(item) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat || !shouldNotify(item)) return;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: telegramText(item), disable_web_page_preview: true }),
      signal: ctl.signal
    });
    clearTimeout(timer);
    if (!r.ok) console.error('Telegram error', r.status, await r.text());
  } catch (e) {
    console.error('Telegram error', e.message); // the message is already saved, so never fail the request
  }
}

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function redis(cfg, commands) {
  const r = await fetch(cfg.url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands)
  });
  if (!r.ok) throw new Error('storage error ' + r.status);
  return r.json();
}

function clean(v, max) { return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : ''; }

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 20000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const cfg = redisConfig();
  if (!cfg) return res.status(503).json({ error: 'Feedback storage is not connected yet.' });

  if (req.method === 'POST') {
    const b = await readBody(req);
    if (b.website) return res.status(200).json({ ok: true }); // honeypot: bots fill hidden fields
    const kind = ['general', 'page'].includes(b.kind) ? b.kind : 'general';
    const item = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      ts: new Date().toISOString(),
      kind,
      category: clean(b.category, 40),
      rating: ['up', 'down'].includes(b.rating) ? b.rating : '',
      comment: clean(b.comment, 2000),
      contact: clean(b.contact, 120),
      page: clean(b.page, 80),
      lang: clean(b.lang, 5),
      version: clean(b.version, 40),
      device: clean(b.device, 40)
    };
    if (!item.comment && !item.rating) return res.status(400).json({ error: 'Empty feedback.' });
    // simple rate limit: 10 messages per minute per address
    const ip = clean(String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'unknown', 60);
    const rl = 'msi:rl:' + ip + ':' + Math.floor(Date.now() / 60000);
    const out = await redis(cfg, [['INCR', rl], ['EXPIRE', rl, '120']]);
    if (out[0] && out[0].result > 10) return res.status(429).json({ error: 'Too many messages, please try again in a minute.' });
    await redis(cfg, [['LPUSH', LIST, JSON.stringify(item)], ['LTRIM', LIST, '0', String(MAX_KEEP - 1)]]);
    await notifyTelegram(item);
    return res.status(200).json({ ok: true, id: item.id });
  }

  if (req.method === 'GET') {
    const key = process.env.FEEDBACK_ADMIN_KEY;
    if (!key || req.headers['x-admin-key'] !== key) return res.status(401).json({ error: 'Team key required.' });
    const limit = Math.min(1000, Math.max(1, parseInt((req.query && req.query.limit) || '200', 10) || 200));
    const out = await redis(cfg, [['LRANGE', LIST, '0', String(limit - 1)], ['LLEN', LIST]]);
    const items = (out[0].result || []).map((s) => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
    return res.status(200).json({ total: out[1].result || 0, items });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};
