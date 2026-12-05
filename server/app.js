// Express Server Application for Kaam Wale Bhaiya (KWB)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const morgan = require('morgan');

const db = require('./db/database');
const apiRouter = require('./routes/api');
const { requireAuthPage } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

// Security headers & Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Ensure database schema & seed data are initialized before handling API calls
app.use('/api', async (req, res, next) => {
  try {
    await db.initDb();
    next();
  } catch (err) {
    next(err);
  }
});

// API Routes
app.use('/api', apiRouter);

// Public static frontend assets (protect direct .html access for auth-gated pages)
const publicPath = path.resolve(__dirname, '../public');
app.use((req, res, next) => {
  if (req.path === '/admin.html') return res.redirect('/admin');
  if (req.path === '/track.html') return res.redirect('/track');
  if (req.path === '/support.html') return res.redirect('/support');
  next();
});
app.use(express.static(publicPath));

// Login Page Route
app.get('/login', (req, res) => {
  res.sendFile(path.join(publicPath, 'login.html'));
});

// Specific page route helpers
app.get('/appliances', (req, res) => {
  res.sendFile(path.join(publicPath, 'pages/appliances.html'));
});

app.get('/cabs', (req, res) => {
  res.sendFile(path.join(publicPath, 'pages/cabs.html'));
});

app.get('/packers', (req, res) => {
  res.sendFile(path.join(publicPath, 'pages/packers.html'));
});

app.get('/admin', requireAuthPage(['employee', 'admin']), (req, res) => {
  res.sendFile(path.join(publicPath, 'admin.html'));
});

app.get('/track', requireAuthPage(['customer', 'employee', 'admin']), (req, res) => {
  res.sendFile(path.join(publicPath, 'track.html'));
});

app.get('/support', requireAuthPage(['customer', 'employee', 'admin']), (req, res) => {
  res.sendFile(path.join(publicPath, 'support.html'));
});

// Fallback for HTML5 client routing (Express 5 compatible)
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    return res.sendFile(path.join(publicPath, 'index.html'));
  }
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

if (require.main === module) {
  db.initDb()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`====================================================`);
        console.log(`🚀 Kaam Wale Bhaiya (KWB) Server is running!`);
        console.log(`🗄️  Database:   Supabase PostgreSQL`);
        console.log(`🌐 Web App:    http://localhost:${PORT}`);
        console.log(`📊 Admin:      http://localhost:${PORT}/admin`);
        console.log(`📦 Track:      http://localhost:${PORT}/track`);
        console.log(`💬 Support:    http://localhost:${PORT}/support`);
        console.log(`🔌 API:        http://localhost:${PORT}/api/health`);
        console.log(`====================================================`);
      });
    })
    .catch((err) => {
      console.error('❌ Failed to initialize database on startup:', err);
      process.exit(1);
    });
}

module.exports = app;
