const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');


const { HttpError, asyncHandler } = require('../middleware/errorHandler');
const { isObjectId, validateHabit, validateMonthRange } = require('../utils/validators');

// if it belongs to the logged-in user
async function findOwnedHabit(req) {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid habit id.');
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user.id });
  if (!habit) throw new HttpError(404, 'Habit not found.');
  // gets habit if true
  return habit;
}

const habitDto = (h, totalMins = 0) => ({
  id: h._id,
  name: h.name,
  description: h.description,
  isActive: h.isActive,
  startMonth: h.startMonth || null,
  endMonth: h.endMonth || null,
  color: h.color || '#ffffff', // default color
  createdAt: h.createdAt,
  totalMins,
});


// GET /api/habits
exports.listHabits = asyncHandler(async (req, res) => {
  const [habits, totals] = await Promise.all([
    Habit.find({ user: req.user.id, isActive: true }).sort({ createdAt: 1 }),
    HabitLog.totalsForUser(req.user.id),
  ]);
  // apply for each habit to have the correct minutes that were accumulated over time
  res.json({ habits: habits.map((h) => habitDto(h, totals[h._id.toString()] || 0)) });
});
// GET /api/habits/:id
exports.getHabit = asyncHandler(async (req, res) => {
  const habit = await findOwnedHabit(req);
  res.json({ habit: habitDto(habit, await HabitLog.totalForHabit(habit._id)) });
});

// post /api/habits
exports.createHabit = asyncHandler(async (req, res) => {
  const error = validateHabit(req.body);

  if (error) throw new HttpError(400, error);
  const habit = await Habit.create({
    user: req.user.id,
    name: req.body.name.trim(),
    description: req.body.description ? String(req.body.description).trim() : '',
    startMonth: req.body.startMonth || null,
    endMonth: req.body.endMonth || null,
    ...(req.body.color ? { color: String(req.body.color).toLowerCase() } : {}), // build/clean properties for obj + conditional add
  });
  res.status(201).json({ habit: habitDto(habit, 0) });
});

// for PUT / api/habits/:id 
exports.updateHabit = asyncHandler(async (req, res) => {
  const habit = await findOwnedHabit(req);
  const error = validateHabit(req.body, true);
  if (error) throw new HttpError(400, error);
  // if our input invalid just leave saved habit
  if (req.body.name !== undefined) habit.name = req.body.name.trim();
  if (req.body.description !== undefined) habit.description = String(req.body.description).trim();
  if (typeof req.body.isActive === 'boolean') habit.isActive = req.body.isActive;
  // color, month
  if (req.body.startMonth !== undefined) habit.startMonth = req.body.startMonth || null;
  if (req.body.endMonth !== undefined) habit.endMonth = req.body.endMonth || null;
  if (req.body.color !== undefined) habit.color = String(req.body.color).toLowerCase();

  // only save the result if combined

  const rangeError = validateMonthRange(habit.startMonth, habit.endMonth);
  if (rangeError) throw new HttpError(400, rangeError);

  await habit.save();

  res.json({ habit: habitDto(habit, await HabitLog.totalForHabit(habit._id)) });
});
// for DELETE /api/habits/:id
exports.deleteHabit = asyncHandler(async (req, res) => {
  const habit = await findOwnedHabit(req);
  // also deletes time entries for habit (tied)
  await HabitLog.deleteMany({ habit: habit._id });
  await habit.deleteOne();
  res.json({ message: 'Habit deleted.' });
});
exports.findOwnedHabit = findOwnedHabit;
