const sequelize = require('../config/database');
const { nodeEnv } = require('../config/env');
const User = require('./User');

const init = async () => {
  await sequelize.authenticate();
  await sequelize.sync({ alter: nodeEnv !== 'production' });
};

module.exports = {
  sequelize,
  User,
  init,
};
