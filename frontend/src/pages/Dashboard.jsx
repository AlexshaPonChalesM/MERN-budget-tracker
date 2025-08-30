import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: '',
    description: '',
    date: '',
  });
  const [alert, setAlert] = useState(null);

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/transactions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        'http://localhost:5000/api/transactions',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTransactions();
      setFormData({ amount: '', type: 'expense', category: '', description: '', date: '' });
      setAlert(res.data.alert);
    } catch (err) {
      console.error(err);
      alert('Error adding transaction');
    }
  };

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Welcome, Alexsha Pon Chales M!</h2>
      <h3>Dashboard 📊</h3>

      <div style={{ marginTop: '20px' }}>
        <div style={{ marginTop: '20px', backgroundColor: '#eef', padding: '15px', borderRadius: '8px' }}>
  <h4>Daily Budget Limit</h4>
  <p>Current Daily Limit: ₹{dailyLimit}</p>

  <form onSubmit={handleLimitUpdate}>
    <input
      type="number"
      value={newLimit}
      onChange={(e) => setNewLimit(e.target.value)}
      placeholder="New daily limit"
      style={{ padding: '8px', marginRight: '10px' }}
      required
    />
    <button
      type="submit"
      style={{
        padding: '8px 16px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
      }}
    >
      Update Limit
    </button>
  </form>
</div>
        <p><strong>Total Income:</strong> ₹{totalIncome}</p>
        <p><strong>Total Expense:</strong> ₹{totalExpense}</p>
        {alert && <p style={{ color: 'red' }}>{alert}</p>}
      </div>

      <h4>Add Transaction</h4>
      <form onSubmit={handleSubmit}>
        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          placeholder="Amount"
          required
        />
        <select name="type" value={formData.type} onChange={handleChange}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input
          type="text"
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="Category"
          required
        />
        <input
          type="text"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Description"
        />
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
        />
        <button type="submit">Add</button>
      </form>

      <h4 style={{ marginTop: '30px' }}>Recent Transactions</h4>
      <ul>
        {transactions.map((t) => (
          <li key={t.id}>
            {t.date}: ₹{t.amount} - {t.category} ({t.type})
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Dashboard;
