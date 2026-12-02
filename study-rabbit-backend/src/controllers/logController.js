const HabitLog = require('../models/HabitLog');
const { HttpError, asyncHandler } = require('../middleware/errorHandler');
const { findOwnedHabit } = require('./habitController');
const { parseDuration } = require('../utils/validators');

// POST /api/habits/:id/logs
// works kinda like Body:{durationMins:45} or {hours: 1, minutes:15}
// also if you remember from earlier optional note, loggedAt
exports.createLog = asyncHandler(async (req, res) => {
  const habit = await findOwnedHabit(req);

  const { value, error } = parseDuration(req.body);
  if (error) throw new HttpError(400, error);

  let loggedAt = new Date();
  if (req.body.loggedAt) {
    loggedAt = new Date(req.body.loggedAt);
    if (isNaN(loggedAt)) throw new HttpError(400, 'loggedAt is not real valid date.');
    if (loggedAt > new Date()) throw new HttpError(400, 'loggedAt cannot be at future time');
  }
  const log = await HabitLog.create({
    habit: habit._id,
    user: req.user.id,
    durationMins: value,
    note: req.body.note ? String(req.body.note).trim() : '',
    loggedAt,
  });
  res.status(201).json({ log, totalMins: await HabitLog.totalForHabit(habit._id) });
});
// GET /api/habits/:id/logs
exports.listLogs = asyncHandler(async (req, res) => {
  const habit = await findOwnedHabit(req);
  const logs = await HabitLog.find({ habit: habit._id }).sort({ loggedAt: -1 });
  res.json({ logs, totalMins: logs.reduce((sum, l) => sum + l.durationMins, 0) });
});
