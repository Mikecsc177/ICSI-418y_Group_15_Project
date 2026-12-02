const StudySession = require('../models/StudySession');
const User = require('../models/User');


const { HttpError, asyncHandler } = require('../middleware/errorHandler');
const { isObjectId, toNumber, validatePositiveMins } = require('../utils/validators');

const MODES = ['focus', 'short_break', 'long_break'];
const PREF_FIELD = { focus: 'focusMins', short_break: 'shortBreakMins', long_break: 'longBreakMins' };
// GET /api/timer/preferences
exports.getPreferences = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({
    // check available modes
    // also grabs the default length num for each mode
    modes: MODES.map((m) => ({ mode: m, defaultMins: user[PREF_FIELD[m]] })),
  });
});
// PUT /api/timer/preferences
exports.updatePreferences = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  for (const field of Object.values(PREF_FIELD)) {
    if (req.body[field] === undefined) continue;
    const error = validatePositiveMins(req.body[field], field, 180);
    if (error) throw new HttpError(400, error);
    user[field] = toNumber(req.body[field]);
  }
  await user.save();
  res.json({ modes: MODES.map((m) => ({ mode: m, defaultMins: user[PREF_FIELD[m]] })) });
});

// POST /api/timer/sessions
exports.startSession = asyncHandler(async (req, res) => {
  const mode = req.body.mode || 'focus';
  if (!MODES.includes(mode)) throw new HttpError(400, `Mode must be one of: ${MODES.join(', ')}.`);
  let plannedMins;
  if (req.body.plannedMins !== undefined) {
    const error = validatePositiveMins(req.body.plannedMins, 'Duration');
    if (error) throw new HttpError(400, error);
    plannedMins = toNumber(req.body.plannedMins);
  } else {
    const user = await User.findById(req.user.id);
    plannedMins = user[PREF_FIELD[mode]];
  }

  const session = await StudySession.create({ user: req.user.id, mode, plannedMins });
  res.status(201).json({ session });
});

// PATCH /api/timer/sessions/:id/end
exports.endSession = asyncHandler(async (req, res) => {
  // this should only be calling if session finished/stopped
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid session id.');
  const session = await StudySession.findOne({ _id: req.params.id, user: req.user.id });
  if (!session) throw new HttpError(404, 'Session not found.');
  if (session.status !== 'in_progress') throw new HttpError(400, 'Session has already ended.');

  const status = req.body.status || 'completed';
  if (!['completed', 'cancelled'].includes(status)) throw new HttpError(400, 'Status must be completed or cancelled.');

  const endedAt = new Date();
  let actualMins = Math.round((endedAt - session.startedAt) / 60000);
  if (req.body.actualMins !== undefined) {
    const n = toNumber(req.body.actualMins);
    if (!Number.isInteger(n) || n < 0 || n > 600) throw new HttpError(400, 'actualMins must be a whole number from 0 to 600.');
    actualMins = n;
  }

  session.status = status;
  session.actualMins = actualMins;
  session.endedAt = endedAt;
  await session.save();
  res.json({ session });
});
// GET /api/timer/sessions
exports.listSessions = asyncHandler(async (req, res) => {
  // get the past sessions with newest first, better sorting later prob
  const sessions = await StudySession.find({ user: req.user.id }).sort({ startedAt: -1 }).limit(50);
  res.json({ sessions });
});
