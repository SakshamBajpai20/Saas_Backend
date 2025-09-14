const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const Note = require('../models/Note');
const Tenant = require('../models/Tenant');




// helper: check create note against tenant plan
async function canCreateNoteForTenant(tenantId) {
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) throw new Error('tenant not found');
  if (tenant.plan === 'pro') return true;
  // free plan -> max 3 notes
  const count = await Note.count({ tenant: tenant._id });
  return count < 3;
}

// POST /notes
router.post('/', auth, async (req, res) => {
  const { title, content } = req.body || {};
  // check subscription gating
  const ok = await canCreateNoteForTenant(req.user.tenant._id);
  if (!ok) return res.status(403).json({ error: 'Free plan note limit reached. Upgrade to pro.' });

  const note = new Note({
    tenant: req.user.tenant._id,
    author: req.user.id,
    title,
    content
  });
  await note.save();
  res.status(201).json(note);
});

// GET /notes
router.get('/', auth, async (req, res) => {
  const notes = await Note.find({ tenant: req.user.tenant._id }).sort({ createdAt: -1 });
  res.json(notes);
});

// GET /notes/:id
router.get('/:id', auth, async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, tenant: req.user.tenant._id });
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

// PUT /notes/:id
router.put('/:id', auth, async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, tenant: req.user.tenant._id });
  if (!note) return res.status(404).json({ error: 'Not found' });
  const { title, content } = req.body || {};
  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  note.updatedAt = new Date();
  await note.save();
  res.json(note);
});

// DELETE /notes/:id
router.delete('/:id', auth, async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, tenant: req.user.tenant._id });
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

module.exports = router;
