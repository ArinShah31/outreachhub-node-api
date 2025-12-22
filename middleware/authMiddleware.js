const jwt = require('jsonwebtoken');
const { blacklistedTokenModel } = require('../models/blacklistedTokenModel');

const authMiddleware = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const blacklisted = await blacklistedTokenModel.isBlacklisted(req.app.locals.db, token);
    if (blacklisted) {
      return res.status(401).json({ message: 'Token is no longer valid' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const requireEditor = (req, res, next) => {
  if (req.user.role !== 'editor') {
    return res.status(403).json({ message: 'Editor access required' });
  }
  next();
};

module.exports = { authMiddleware, requireEditor };