const express = require('express');
const path = require('path');

const feedbackHandler = require('./app/api/feedback.js');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const APP_DIR = path.join(__dirname, 'app');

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
