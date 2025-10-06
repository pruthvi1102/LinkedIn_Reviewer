const express = require('express');
const { analyzeProfile } = require('../controllers/analysisController');

const router = express.Router();

router.post('/profile', analyzeProfile);

module.exports = router;
