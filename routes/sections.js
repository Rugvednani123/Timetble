const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');

// Section metadata (static, same as frontend)
const SECTION_META = [
  { id: 'dsa', name: 'DSA', icon: '🧩', color: '#4f8ef7', description: 'Data Structures & Algorithms', type: 'standard',
    defaultTopics: ['Arrays','Strings','Linked Lists','Stacks','Queues','Trees','Graphs','Recursion','Sorting','Searching','Dynamic Programming'] },
  { id: 'aptitude', name: 'Aptitude', icon: '🧮', color: '#34d399', description: 'Quantitative & Logical Reasoning', type: 'standard',
    defaultTopics: ['Percentages','Profit and Loss','Ratio & Proportion','Time & Work','Time, Speed & Distance','Averages','Simple & Compound Interest','Probability','Permutation & Combination','Logical Reasoning','Syllogism','Coding/Decoding'] },
  { id: 'institution', name: 'Institution Classes', icon: '🏫', color: '#fb923c', description: 'College / Coaching Classes', type: 'standard',
    defaultTopics: ['DBMS','Operating Systems','Computer Networks','Machine Learning'] },
  { id: 'practice', name: 'Class Practice', icon: '💻', color: '#a78bfa', description: 'Hands-on Practice Topics', type: 'standard',
    defaultTopics: ['Python','SQL','Power BI','Machine Learning'] },
  { id: 'english', name: 'English Practice', icon: '📖', color: '#fbbf24', description: 'Language & Communication', type: 'standard',
    defaultTopics: ['Grammar','Vocabulary','Reading','Speaking','Listening','Writing'] },
  { id: 'books', name: 'Book Reading', icon: '📚', color: '#34d399', description: 'Books & Reading Tracker', type: 'books', defaultTopics: [] },
  { id: 'workout', name: 'Workout', icon: '💪', color: '#f87171', description: 'Fitness & Exercise Tracker', type: 'workout',
    defaultTopics: ['Running','Push-ups','Squats','Plank'] },
];

// GET /api/sections — returns all section meta + their topics from DB
router.get('/', async (req, res) => {
  try {
    const allTopics = await Topic.find({}).sort({ order: 1, createdAt: 1 }).lean();
    const sections = SECTION_META.map(sec => ({
      ...sec,
      topics: allTopics.filter(t => t.sectionId === sec.id)
    }));
    res.json({ sections });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sections/seed — seeds default topics if DB is empty (called on first load)
router.post('/seed', async (req, res) => {
  try {
    const count = await Topic.countDocuments();
    if (count > 0) return res.json({ seeded: false, message: 'DB already has topics' });

    const topics = [];
    for (const sec of SECTION_META) {
      sec.defaultTopics.forEach((name, i) => {
        topics.push({ sectionId: sec.id, name, order: i, status: 'not_started', progress: 0 });
      });
    }
    await Topic.insertMany(topics);
    res.json({ seeded: true, count: topics.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
