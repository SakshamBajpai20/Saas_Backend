const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../../config');
const User = require('../models/User');


async function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({error: 'Missing token'});
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // Attach user id and tenant info
    const user = await User.findById(payload.sub).populate('tenant');
    if (!user) return res.status(401).json({ error: 'Invalid token (user not found)' });
    req.user = {
      id: user._id,
      email: user.email,
      role: user.role,
      tenant: user.tenant // tenant doc attached
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = authMiddleware;

