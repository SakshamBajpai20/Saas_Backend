const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const { JWT_SECRET } = require('../../config'); 







// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email, password required' });
  const user = await User.findOne({ email }).populate('tenant');
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({
    sub: user._id.toString(),
    tenantId: user.tenant._id.toString(),
    tenantSlug: user.tenant.slug,
    role: user.role,
    email: user.email
  }, JWT_SECRET, { expiresIn: '7d' });

  res.json({ token, user: { email: user.email, role: user.role, tenant: user.tenant.slug } });
});

module.exports = router;

