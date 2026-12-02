const mongoose = require('mongoose');
const studySessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['focus', 'short_break', 'long_break'], required: true },
    status: { type: String, enum: ['in_progress', 'completed', 'cancelled'], default: 'in_progress' },
    plannedMins: { type: Number, required: true, min: 1 },
    actualMins: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
  },
  { timestamps: true }
);
module.exports = mongoose.model('StudySession', studySessionSchema);
