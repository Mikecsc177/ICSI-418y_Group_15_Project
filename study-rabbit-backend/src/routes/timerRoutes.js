const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getPreferences, updatePreferences, startSession, endSession, listSessions,
} = require('../controllers/timerController');
router.use(protect);

router.route('/preferences').get(getPreferences).put(updatePreferences);
router.route('/sessions').get(listSessions).post(startSession);
router.patch('/sessions/:id/end', endSession);
module.exports = router;
