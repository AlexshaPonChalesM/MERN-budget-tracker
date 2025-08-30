const express = require('express');
const router = express.Router();

const {
  addTransaction,
  getTransactions,
  setDailyLimit,
  getSummary,
  deleteTransaction,
  exportTransactions
} = require('../controllers/transactionController');

const { authenticateToken } = require('../middleware/authMiddleware');

// Routes with token verification
router.post('/', authenticateToken, addTransaction);
router.get('/', authenticateToken, getTransactions);
router.post('/settings', authenticateToken, setDailyLimit);
router.get('/summary', authenticateToken, getSummary);
router.delete('/:id', authenticateToken, deleteTransaction);
router.get('/export', authenticateToken, exportTransactions);

module.exports = router;
