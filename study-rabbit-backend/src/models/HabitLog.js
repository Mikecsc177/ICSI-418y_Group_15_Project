const mongoose = require('mongoose');
const habitLogSchema = new mongoose.Schema(
  {
    habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    durationMins: { type: Number, required: true, min: 1 },
    loggedAt: { type: Date, default: Date.now },
    // kind of arbitrary can change
    note: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);
// Total time for one habit = sum of its log entries (never stored separately)
habitLogSchema.statics.totalForHabit = async function (habitId) {
  const res = await this.aggregate([
    // take time  for one habit, which would be sum of the log entries
    { $match: { habit: new mongoose.Types.ObjectId(habitId) } },
    { $group: { _id: null, total: { $sum: '$durationMins' } } },
  ]);
  return res[0] ? res[0].total : 0;
};

// Returns { habitId: totalMins } for every habit the user has logged time on
habitLogSchema.statics.totalsForUser = async function (userId) {
  const res = await this.aggregate([
    // get totalMins from habitId (habitId:)
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$habit', total: { $sum: '$durationMins' } } },
  ]);
  // and for every habit the user has logged time on
  const map = {};
  res.forEach((r) => (map[r._id.toString()] = r.total));
  return map;
};

module.exports = mongoose.model('HabitLog', habitLogSchema);
