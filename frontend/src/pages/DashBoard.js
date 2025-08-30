import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: '',
    description: '',
    date: '',
  });
  const [summaryData, setSummaryData] = useState({});
  const [dailyLimit, setDailyLimit] = useState(500);
  const [newLimit, setNewLimit] = useState('');
  const [alert, setAlert] = useState(null);
  const [message, setMessage] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  const name = user?.name || 'User';

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Fetch data
  useEffect(() => {
    fetchTransactions();
    fetchSummary();
    fetchLimit();
  }, []);

  useEffect(() => {
    if (filterMonth && summaryData[filterMonth]) {
      calculatePerformance();
    }
  }, [filterMonth, summaryData]);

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

  const fetchSummary = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/transactions/summary?type=monthly', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSummaryData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLimit = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/settings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDailyLimit(res.data.daily_limit);
    } catch (err) {
      console.error('Error fetching limit:', err);
    }
  };

  const handleLimitUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/settings', {
        daily_limit: newLimit
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchLimit();
      setNewLimit('');
      alert('Daily limit updated successfully!');
    } catch (err) {
      console.error('Failed to update limit:', err);
      alert('Error updating daily limit');
    }
  };

  const calculatePerformance = () => {
    const totalExpense = summaryData[filterMonth]?.expense || 0;
    const daysInMonth = new Date(filterMonth.split('-')[0], filterMonth.split('-')[1], 0).getDate();
    const maxAllowed = daysInMonth * dailyLimit;

    if (totalExpense > maxAllowed) {
      setMessage(`🚨 Limit exceeded by ₹${(totalExpense - maxAllowed).toFixed(2)}`);
    } else {
      setMessage(`🎉 You saved ₹${(maxAllowed - totalExpense).toFixed(2)} this month!`);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/transactions', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTransactions();
      fetchSummary();
      setFormData({ amount: '', type: 'expense', category: '', description: '', date: '' });
      setAlert(res.data.alert);
    } catch (err) {
      console.error(err);
      alert('Error adding transaction');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await axios.delete(`http://localhost:5000/api/transactions/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchTransactions();
        fetchSummary();
      } catch (err) {
        console.error(err);
        alert('Error deleting transaction');
      }
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/transactions/export`, {
        params: { month: filterMonth },
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transactions.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export CSV.');
    }
  };

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);

  const pieData = {
    labels: ['Income', 'Expense'],
    datasets: [
      {
        data: [totalIncome, totalExpense],
        backgroundColor: ['#36A2EB', '#FF6384'],
        borderColor: ['#fff'],
        borderWidth: 1,
      },
    ],
  };

  const barData = {
    labels: Object.keys(summaryData).reverse(),
    datasets: [
      {
        label: 'Income',
        data: Object.values(summaryData).map((val) => val.income),
        backgroundColor: '#36A2EB',
      },
      {
        label: 'Expense',
        data: Object.values(summaryData).map((val) => val.expense),
        backgroundColor: '#FF6384',
      },
    ],
  };

  const inputStyle = {
    margin: '5px',
    padding: '8px',
    width: '150px',
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Welcome, {name}!</h2>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#ff4d4d',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ marginTop: '20px' }}>
        <p><strong>Total Income:</strong> ₹{totalIncome}</p>
        <p><strong>Total Expense:</strong> ₹{totalExpense}</p>
        {alert && <p style={{ color: 'red' }}>{alert}</p>}
      </div>

      <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
        <h4>Add Transaction</h4>
        <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
          <input type="number" name="amount" value={formData.amount} onChange={handleChange} placeholder="Amount" style={inputStyle} required />
          <select name="type" value={formData.type} onChange={handleChange} style={inputStyle}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input type="text" name="category" value={formData.category} onChange={handleChange} placeholder="Category" style={inputStyle} required />
          <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="Description" style={inputStyle} />
          <input type="date" name="date" value={formData.date} onChange={handleChange} style={{ ...inputStyle, width: '160px' }} required />
          <button type="submit" style={{ ...inputStyle, width: 'auto' }}>Add</button>
        </form>
      </div>

      <div style={{ backgroundColor: '#f1f1f1', padding: '15px', borderRadius: '8px' }}>
        <div style={{ maxWidth: '400px', margin: '30px auto' }}>
          <h4>Income vs Expense</h4>
          <Pie data={pieData} />
        </div>

        <div style={{ maxWidth: '600px', margin: '30px auto' }}>
          <h4>Monthly Summary (Bar Chart)</h4>
          <Bar data={barData} />
          <button
            onClick={handleExport}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer',
              marginTop: '10px'
            }}
          >
            Export CSV
          </button>
        </div>

        <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', marginTop: '30px' }}>
          <h3>Monthly Insights 📅</h3>
          <label>Choose Month:</label>
          <input
            type="month"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            style={{ marginLeft: '10px', padding: '5px' }}
          />

          {filterMonth && summaryData[filterMonth] && (
            <div style={{ marginTop: '20px' }}>
              <p><strong>Income:</strong> ₹{summaryData[filterMonth].income || 0}</p>
              <p><strong>Expense:</strong> ₹{summaryData[filterMonth].expense || 0}</p>
              <p><strong>Limit:</strong> ₹{(dailyLimit * new Date(filterMonth.split('-')[0], filterMonth.split('-')[1], 0).getDate()).toFixed(2)}</p>
              <p style={{ fontWeight: 'bold', color: message.includes('exceeded') ? 'red' : 'green' }}>
                {message}
              </p>
            </div>
          )}
        </div>

        <div style={{ marginTop: '30px' }}>
          <h4>Update Daily Limit</h4>
          <form onSubmit={handleLimitUpdate}>
            <input
              type="number"
              value={newLimit}
              onChange={(e) => setNewLimit(e.target.value)}
              placeholder="New Daily Limit"
              style={inputStyle}
              required
            />
            <button type="submit" style={{ ...inputStyle, width: 'auto' }}>Update</button>
          </form>
        </div>

        <h4 style={{ marginTop: '30px' }}>Recent Transactions</h4>
        {transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          <ul style={{ paddingLeft: '0' }}>
            {transactions
              .filter((t) => {
                if (!filterMonth) return true;
                const [year, month] = filterMonth.split('-');
                const txDate = new Date(t.date);
                return txDate.getFullYear() === parseInt(year) && txDate.getMonth() + 1 === parseInt(month);
              })
              .map((t) => (
                <li key={t.id} style={{ listStyle: 'none', marginBottom: '10px' }}>
                  {new Date(t.date).toLocaleDateString('en-IN')}: ₹{t.amount} - {t.category} ({t.type})
                  <button
                    onClick={() => handleDelete(t.id)}
                    style={{
                      marginLeft: '10px',
                      color: 'white',
                      backgroundColor: 'red',
                      border: 'none',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Delete
                  </button>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
