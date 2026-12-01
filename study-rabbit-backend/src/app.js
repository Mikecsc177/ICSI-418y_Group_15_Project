const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const habitRoutes = require('./routes/habitRoutes');
const timerRoutes = require('./routes/timerRoutes');
const tipsRoutes = require('./routes/tipsRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);

// used for serving /api/habits/:id/logs too
app.use('/api/habits', habitRoutes);

app.use('/api/timer', timerRoutes);
app.use('/api/tips', tipsRoutes);
app.use(notFound);
app.use(errorHandler);
module.exports = app;
