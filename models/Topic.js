const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  type: { type: String, enum: ['photo', 'pdf', 'link', 'youtube', 'note', 'practice', 'document'], required: true },
  name: String,
  url: String,         // Cloudinary URL for files, or web URL for links
  publicId: String,    // Cloudinary public_id for deletion
  text: String,        // for notes and practice questions
  difficulty: String,  // for practice questions: Easy / Medium / Hard
  meta: String,
  addedAt: { type: Date, default: Date.now }
});

const dailyRecordSchema = new mongoose.Schema({
  date: String,
  timeStart: String,
  timeEnd: String,
  notes: String,
  status: { type: String, default: 'studied' },
  photos: [String],
  pdfs: [String],
  links: [String],
  createdAt: { type: Date, default: Date.now }
});

const topicSchema = new mongoose.Schema({
  sectionId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  status: { type: String, enum: ['not_started', 'in_progress', 'completed', 'archived'], default: 'not_started' },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  startDate: String,
  targetDate: String,
  lastAccessed: Date,
  order: { type: Number, default: 0 },
  noteText: { type: String, default: '' },    // persistent note for the topic

  // Book-specific
  author: String,
  currentPage: { type: Number, default: 0 },
  totalPages: { type: Number, default: 0 },

  // Workout-specific
  workoutType: { type: String, default: 'reps' },
  defaultReps: { type: Number, default: 0 },
  defaultSets: { type: Number, default: 0 },
  defaultDuration: String,

  resources: [resourceSchema],
  dailyRecords: [dailyRecordSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Topic', topicSchema);
