const jwt = require('jsonwebtoken');
const config = require('../config');

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const parts = header.split(' ');

  if (parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({ message: 'Please log in first.' });
  }

  try {
    const payload = jwt.verify(parts[1], config.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token. Please log in again.' });
  }
}

module.exports = authRequired;
