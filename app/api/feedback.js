// Feedback API for My Safety Island (Vercel serverless function, no dependencies).
// Storage: Upstash Redis from the Vercel Marketplace. Connecting it to the project adds
//   KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
// Team inbox: set FEEDBACK_ADMIN_KEY in the project's environment variables.
//   POST /api/feedback            -> save one feedback message (anyone)
//   GET  /api/feedback?limit=200  -> list newest messages (header x-admin-key required)

const LIST = 'msi:feedback';
const MAX_KEEP = 5000;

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
