
const express = require('express');
const router = express.Router();
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roles');







// GET /tenants/:slug/upgrade (POST in requirement) -> POST below
router.post('/:slug/upgrade', auth, requireRole('admin'), async (req, res) => {
  const { slug } = req.params;
  // Ensure admin belongs to same tenant
  if (req.user.tenant.slug !== slug) return res.status(403).json({ error: 'Cannot upgrade another tenant' });
  const tenant = await Tenant.findOne({ slug });
  if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
  tenant.plan = 'pro';
  await tenant.save();
  return res.json({ ok: true, plan: tenant.plan });
});

// Invite user endpoint (admin only) — creates user with role member by default
// POST /tenants/:slug/invite {email, role}
router.post('/:slug/invite', auth, requireRole('admin'), async (req, res) => {
  const { slug } = req.params;
  if (req.user.tenant.slug !== slug) return res.status(403).json({ error: 'Cannot invite for another tenant' });
  const tenant = await Tenant.findOne({ slug });
  if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
  const { email, role } = req.body;
  if (!email) return res.status(400).json({ error: 'email required' });

  // If already exists, return 409
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: 'User already exists' });

  const pw = 'password'; // default password for ease of tests — in prod you'd send invite flow
  const hash = await bcrypt.hash(pw, 10);
  const user = new User({ email, passwordHash: hash, role: role === 'admin' ? 'admin' : 'member', tenant: tenant._id });
  await user.save();
  res.json({ ok: true, email: user.email, role: user.role, password: pw });
});

module.exports = router;
