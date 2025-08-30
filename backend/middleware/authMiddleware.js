require('dotenv').config();
const jwt = require('jsonwebtoken');

// ✅ Rename the function to match the exported name
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log('🔐 Header:', authHeader);
  console.log('🔐 Secret:', process.env.JWT_SECRET);

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access Denied: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Decoded:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('❌ Token error:', err.message);
    return res.status(401).json({ message: 'Invalid Token' });
  }
};

// ✅ Export the correct function
module.exports = {
  authenticateToken
};
