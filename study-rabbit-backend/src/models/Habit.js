const mongoose = require('mongoose');
const habitSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    isActive: { type: Boolean, default: true },
    startMonth: { type: String, default: null },
    endMonth: { type: String, default: null },
    color: { type: String, default: '#ffffff' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Habit', habitSchema);
