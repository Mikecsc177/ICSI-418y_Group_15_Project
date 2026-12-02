const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const {
  listHabits, getHabit, createHabit, updateHabit, deleteHabit,
} = require('../controllers/habitController');
const { createLog, listLogs } = require('../controllers/logController');

// habit/log route requires login for eachh
router.use(protect);
router.route('/').get(listHabits).post(createHabit);
router.route('/:id').get(getHabit).put(updateHabit).delete(deleteHabit);

// time entries go under each habit
router.route('/:id/logs').get(listLogs).post(createLog);

module.exports = router;
