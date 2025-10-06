const express = require('express');
const { updateMe } = require('../controllers/userController');

const router = express.Router();

router.put('/me', updateMe);

module.exports = router;
