const router = require('express').Router();
const { listTips, randomTip } = require('../controllers/tipsController');

router.get('/', listTips);
router.get('/random', randomTip);

module.exports = router;
