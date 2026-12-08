const express = require('express');
const path = require('path');

const feedbackHandler = require('./app/api/feedback.js');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const APP_DIR = path.join(__dirname, 'app');

// Security headers (global nosniff/referrer/permissions; strict framing/caching block on admin /team.html)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
  // Report-only CSP: reports violations without blocking, so we can tighten the policy safely
  res.setHeader('Content-Security-Policy-Report-Only', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'");
  if (/\/team(?:\.html)?$/.test(req.path || '')) {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

// Mount the Vercel serverless feedback handler before static middleware
app.all('/api/feedback', (req, res) => {
  Promise.resolve(feedbackHandler(req, res)).catch((err) => {
    console.error('Feedback API error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });
});

// Prevent static serving of server files inside app/
app.use(['/api', '/app/api', '/package.json', '/app/package.json', '/vercel.json', '/app/vercel.json'], (_req, res) => {
  res.status(404).send('Not found');
});

// Root serves the main application entry point (matching app/vercel.json rewrite)
app.get('/', (_req, res) => {
  res.sendFile(path.join(APP_DIR, 'test-mini13.html'));
});

// Serve static assets from app/ (at / and /app for compatibility with both Vercel configs)
app.use(express.static(APP_DIR));
app.use('/app', express.static(APP_DIR));

app.listen(PORT, HOST, () => {
  console.log(`My Safety Island listening on http://${HOST}:${PORT}`);
});
