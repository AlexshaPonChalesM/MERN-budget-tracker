// File: controllers/transactionController.js
const db = require('../db');
const { Parser } = require('json2csv');

// Add transaction (income/expense)
const addTransaction = async (req, res) => {
  const { amount, type, category, description, date } = req.body;
  const userId = req.user.id;

  try {
    await db.query(
      'INSERT INTO transactions (user_id, amount, type, category, description, date) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, amount, type, category, description, date]
    );

    const [result] = await db.query(
      'SELECT SUM(amount) AS total FROM transactions WHERE user_id = ? AND type = "expense" AND date = ?',
      [userId, date]
    );

    const totalExpense = result[0].total || 0;

    const [settings] = await db.query(
      'SELECT daily_limit FROM settings WHERE user_id = ?',
      [userId]
    );

    const dailyLimit = settings[0]?.daily_limit || 500;

    const alert = totalExpense > dailyLimit
      ? `🚨 Daily limit exceeded! Total spent: ₹${totalExpense}`
      : null;

    res.status(201).json({ message: 'Transaction added', alert });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all transactions
const getTransactions = async (req, res) => {
  const userId = req.user.id;

  try {
    const [transactions] = await db.query(
      'SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC',
      [userId]
    );
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching transactions' });
  }
};

// Set or update daily limit
const setDailyLimit = async (req, res) => {
  const userId = req.user.id;
  const { daily_limit } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM settings WHERE user_id = ?', [userId]);

    if (rows.length > 0) {
      await db.query('UPDATE settings SET daily_limit = ? WHERE user_id = ?', [daily_limit, userId]);
    } else {
      await db.query('INSERT INTO settings (user_id, daily_limit) VALUES (?, ?)', [userId, daily_limit]);
    }

    res.json({ message: `Daily limit set to ₹${daily_limit}` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to set limit' });
  }
};
const getDailyLimit = async (req, res) => {
  const userId = req.user.id;

  try {
    const [rows] = await db.query('SELECT daily_limit FROM settings WHERE user_id = ?', [userId]);

    const dailyLimit = rows[0]?.daily_limit || 500;
    res.json({ daily_limit: dailyLimit });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch limit' });
  }
};

// Export transactions as CSV
const exportTransactions = async (req, res) => {
  const userId = req.user.id;
  const { month } = req.query; // e.g., 2025-07

  try {
    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const values = [userId];

    if (month) {
      query += ' AND DATE_FORMAT(date, "%Y-%m") = ?';
      values.push(month);
    }

    const [transactions] = await db.query(query, values);

    const parser = new Parser();
    const csv = parser.parse(transactions);

    res.header('Content-Type', 'text/csv');
    res.attachment('transactions.csv');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error exporting transactions' });
  }
};

// Summary by month or year
const getSummary = async (req, res) => {
  const userId = req.user.id;
  const { type } = req.query;
  const groupFormat = type === 'monthly' ? '%Y-%m' : '%Y';

  try {
    const [data] = await db.query(
      `SELECT DATE_FORMAT(date, ?) AS period, type, SUM(amount) AS total
       FROM transactions
       WHERE user_id = ?
       GROUP BY period, type
       ORDER BY period DESC`,
      [groupFormat, userId]
    );

    const summary = {};
    data.forEach(row => {
      if (!summary[row.period]) summary[row.period] = { income: 0, expense: 0 };
      summary[row.period][row.type] = row.total;
    });

    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during summary' });
  }
};

// Delete transaction
const deleteTransaction = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const [result] = await db.query(
      'DELETE FROM transactions WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting transaction' });
  }
};

module.exports = {
  addTransaction,
  getTransactions,
  setDailyLimit,
  getDailyLimit,
  getSummary,
  deleteTransaction,
  exportTransactions,
};