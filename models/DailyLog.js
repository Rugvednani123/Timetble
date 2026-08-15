const mongoose = require('mongoose');

const dailyLogSchema = new mongoose.Schema({
  sectionId: { type: String, required: true },
  topicIds: [String],
  date: { type: String, required: true },
  timeStart: String,
  timeEnd: String,
  notes: String,
  status: { type: String, default: 'studied' },
  photos: [String],
  pdfs: [String],
  links: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DailyLog', dailyLogSchema);
