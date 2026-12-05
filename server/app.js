const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { GeminiService } = require('./services/geminiService');
const { createRunsRouter } = require('./routes/runs');

function buildCorsOptions() {
  const raw = process.env.CORS_ORIGIN;
  if (!raw || !raw.trim()) {
    return { origin: true };
  }
  const allowedOrigins = raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  };
}

function createApp({ geminiService = new GeminiService() } = {}) {
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()
      ),
      geminiModel: process.env.GEMINI_MODEL
        ? process.env.GEMINI_MODEL.trim()
        : null,
    });
  });

  app.use('/api/runs', createRunsRouter(geminiService));

  app.use('/api', (req, res) => {
    res.status(404).json({
      error: 'NOT_FOUND',
      message: 'API route not found.',
    });
  });

  // Serve built frontend in production (single unified server)
  const distDir = path.resolve(__dirname, '../dist');
  const distIndex = path.join(distDir, 'index.html');
  if (fs.existsSync(distIndex)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (req, res) => {
      res.sendFile(distIndex);
    });
  }

  // Global error handler
  app.use((err, req, res, next) => {
    const status = err.statusCode || 500;
    const message = err.message || 'An unexpected server error occurred.';
    if (status >= 500) {
      console.error('[Server Error]', err);
    }
    res.status(status).json({
      error: err.code || 'SERVER_ERROR',
      message,
    });
  });

  return app;
}

module.exports = { createApp };
