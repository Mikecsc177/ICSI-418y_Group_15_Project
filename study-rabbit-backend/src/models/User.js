const mongoose = require('mongoose');
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    // default can be changed, just means that they wont be altered from past sessions though
    focusMins: { type: Number, default: 25 },
    shortBreakMins: { type: Number, default: 5 },
    longBreakMins: { type: Number, default: 15 },
  },
  { timestamps: true }
);
module.exports = mongoose.model('User', userSchema);
