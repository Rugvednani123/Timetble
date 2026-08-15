const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');

// GET /api/topics — all topics (optionally filtered by sectionId)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.sectionId ? { sectionId: req.query.sectionId } : {};
    const topics = await Topic.find(filter).sort({ order: 1, createdAt: 1 });
    res.json(topics);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/topics/:id — single topic
router.get('/:id', async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    if (!topic) return res.status(404).json({ error: 'Not found' });
    res.json(topic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/topics — create new topic
router.post('/', async (req, res) => {
  try {
    const { sectionId, name, description, priority, status, startDate, targetDate,
            author, totalPages, workoutType, defaultReps, defaultSets, defaultDuration } = req.body;
    if (!sectionId || !name) return res.status(400).json({ error: 'sectionId and name are required' });

    const count = await Topic.countDocuments({ sectionId });
    const topic = new Topic({
      sectionId, name, description, priority, status, startDate, targetDate,
      author, totalPages: totalPages || 0,
      workoutType, defaultReps: defaultReps || 0, defaultSets: defaultSets || 0, defaultDuration,
      order: count
    });
    await topic.save();
    res.status(201).json(topic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/topics/:id — update topic fields
router.patch('/:id', async (req, res) => {
  try {
    const allowed = ['name','description','priority','status','progress','startDate','targetDate',
      'lastAccessed','author','currentPage','totalPages','workoutType','defaultReps','defaultSets',
      'defaultDuration','noteText'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const topic = await Topic.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    if (!topic) return res.status(404).json({ error: 'Not found' });
    res.json(topic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/topics/:id
router.delete('/:id', async (req, res) => {
  try {
    const topic = await Topic.findByIdAndDelete(req.params.id);
    if (!topic) return res.status(404).json({ error: 'Not found' });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/topics/:id/records — add daily record to a topic
router.post('/:id/records', async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    if (!topic) return res.status(404).json({ error: 'Not found' });
    topic.dailyRecords.unshift(req.body);
    // update status if session marks completed
    if (req.body.status === 'completed') { topic.status = 'completed'; topic.progress = 100; }
    else if (req.body.status !== 'skipped' && topic.status === 'not_started') topic.status = 'in_progress';
    topic.lastAccessed = new Date();
    await topic.save();
    res.json(topic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
