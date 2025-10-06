const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  linkedinId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  profilePicture: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  headline: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  publicProfileUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  summary: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  about: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  experiences: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
  },
  education: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
  },
  skills: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
  },
  media: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
  },
});

module.exports = User;
