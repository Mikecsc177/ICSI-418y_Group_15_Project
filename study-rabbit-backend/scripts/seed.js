// npm run seed for this one
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Habit = require('../src/models/Habit');
const HabitLog = require('../src/models/HabitLog');
const StudySession = require('../src/models/StudySession');
const email = 'demo@studyrabbit.com';
const pw = 'password123';

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  // clear demo and rerun`
  const old = await User.findOne({ email });
  if (old) {
    await Promise.all([
      HabitLog.deleteMany({ user: old._id }),
      Habit.deleteMany({ user: old._id }),
      StudySession.deleteMany({ user: old._id }),
      old.deleteOne(),
    ]);
  }
  const u = await User.create({ email, passwordHash: await bcrypt.hash(pw, 10) });
  const h = await Habit.insertMany([``
    { user: u._id, name: 'Read textbook', color: '#211f1f', startMonth: '2026-09', endMonth: '2026-12' },
    { user: u._id, name: 'Practice problems', color: '#691187', startMonth: '2026-09' },
    { user: u._id, name: 'Review notes' },
  ]);

  // should go like [habit index, minutes]
  const logs = [[0, 45], [0, 30], [1, 60], [2, 20]];
  await HabitLog.insertMany(logs.map(([i, m]) => ({ habit: h[i]._id, user: u._id, durationMins: m })));

  await StudySession.create({
    user: u._id, mode: 'focus', status: 'completed', plannedMins: 25, actualMins: 25, endedAt: new Date(),
  });

  console.log(`Seeded demo user: ${email} / ${pw}`);
  await mongoose.disconnect();
})();
