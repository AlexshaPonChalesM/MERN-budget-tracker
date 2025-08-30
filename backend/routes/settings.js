const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const { setDailyLimit, getDailyLimit } = require('../controllers/transactionController');

router.post('/', authenticateToken, setDailyLimit);
router.get('/', authenticateToken, getDailyLimit);

module.exports = router;
