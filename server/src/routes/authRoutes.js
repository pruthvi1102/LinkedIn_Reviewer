const express = require('express');
const {
  startLinkedInAuth,
  linkedinCallback,
  getCurrentSession,
  logout,
} = require('../controllers/authController');

const router = express.Router();

router.get('/linkedin', startLinkedInAuth);
router.get('/linkedin/callback', linkedinCallback);
router.get('/session', getCurrentSession);
router.post('/logout', logout);

module.exports = router;
