const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { ObjectId } = require('mongodb');

const login = async (req, res) => {
  const { username, password } = req.body;
  const db = req.app.locals.db;

  if (!username || !password) {
    return res.status(400).json({ message: 'Please provide username and password' });
  }

  const user = await db.collection('users').findOne({
    username,
    workspaceId: req.workspaceId
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    {
      userId: user._id.toString(),
      username: user.username,
      role: user.role,
      workspaceId: req.workspaceId.toString()
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    role: user.role,
    username: user.username
  });
};

const logout = async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (token) {
    const decoded = jwt.decode(token);
    if (decoded?.exp) {
      const { blacklistedTokenModel } = require('../models/blacklistedTokenModel');
      await blacklistedTokenModel.addToken(req.app.locals.db, token, decoded.exp);
    }
  }
  res.json({ message: 'Logged out successfully' });
};

module.exports = { login, logout };