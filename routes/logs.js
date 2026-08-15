const express = require('express');
const router = express.Router();
const DailyLog = require('../models/DailyLog');
const Topic = require('../models/Topic');

// GET /api/logs — all logs sorted newest first
router.get('/', async (req, res) => {
  try {
    const logs = await DailyLog.find({}).sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/logs — create a study session log + update topic records
router.post('/', async (req, res) => {
  try {
    const { sectionId, topicIds, date, timeStart, timeEnd, notes, status, photos, pdfs, links } = req.body;
    if (!sectionId || !date) return res.status(400).json({ error: 'sectionId and date required' });
    if (!topicIds || !topicIds.length) return res.status(400).json({ error: 'Select at least one topic' });

    // Save master log entry
    const log = new DailyLog({ sectionId, topicIds, date, timeStart, timeEnd, notes, status, photos: photos||[], pdfs: pdfs||[], links: links||[] });
    await log.save();

    // Add record to each topic + update status
    const recordEntry = { date, timeStart, timeEnd, notes, status, photos: photos||[], pdfs: pdfs||[], links: links||[] };
    for (const tid of topicIds) {
      const topic = await Topic.findById(tid);
      if (!topic) continue;
      topic.dailyRecords.unshift(recordEntry);
      if (status === 'completed') { topic.status = 'completed'; topic.progress = 100; }
      else if (status !== 'skipped' && topic.status === 'not_started') topic.status = 'in_progress';
      topic.lastAccessed = new Date();
      await topic.save();
    }

    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
