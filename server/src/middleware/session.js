const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const { sessionSecret, nodeEnv } = require('../config/env');
const { sequelize } = require('../models');

const store = new SequelizeStore({
  db: sequelize,
  tableName: 'sessions',
});

store.sync();

module.exports = session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  store,
  cookie: {
    secure: nodeEnv === 'production',
    httpOnly: true,
    sameSite: nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
});
