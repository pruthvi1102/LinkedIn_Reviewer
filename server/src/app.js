const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const sessionMiddleware = require('./middleware/session');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const analysisRoutes = require('./routes/analysisRoutes');
const { clientBaseUrl, nodeEnv } = require('./config/env');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(morgan(nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(
  cors({
    origin: [clientBaseUrl],
    credentials: true,
  })
);
app.use(sessionMiddleware);
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analysis', analysisRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    message: 'Internal server error',
  });
});

module.exports = app;
