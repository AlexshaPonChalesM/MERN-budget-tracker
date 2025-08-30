// src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const addTransaction = (data, token) =>
  API.post('/transactions', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
export const setLimit = (data, token) =>
  API.post('/transactions/set-limit', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
export const getSummary = (type, token) =>
  API.get(`/transactions/summary?type=${type}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
