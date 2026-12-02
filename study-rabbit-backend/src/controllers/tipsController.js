const { asyncHandler } = require('../middleware/errorHandler');

// can just fill this later with actual information and useful tips
const TIPS = [
  { id: 1, category: 'focus', title: 'Placeholder 1', body: 'Placeholder 1' },
  { id: 2, category: 'focus', title: 'Placeholder 2', body: 'Placeholder 2' },
  { id: 3, category: 'focus', title: 'Placeholder 3', body: 'Placeholder 3' },
  { id: 4, category: 'distractions', title: 'Placeholder 4', body: 'Placeholder 4' },
  { id: 5, category: 'distractions', title: 'Placeholder 5', body: 'Placeholder 5' },
  { id: 6, category: 'distractions', title: 'Placeholder 6', body: 'Placeholder 6' },
  { id: 7, category: 'breaks', title: 'Placeholder 7', body: 'Placeholder 7' },
  { id: 8, category: 'breaks', title: 'Placeholder 8', body: 'Placeholder 8' },
  { id: 9, category: 'breaks', title: 'Placeholder 9', body: 'Placeholder 9' },
  { id: 10, category: 'habits', title: 'Placeholder 10', body: 'Placeholder 10' },
  { id: 11, category: 'habits', title: 'Placeholder 11', body: 'Placeholder 11' },
  { id: 12, category: 'habits', title: 'Placeholder 12', body: 'Placeholder 12' },
];
// GET /api/tips?category=focus
exports.listTips = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const tips = category ? TIPS.filter((t) => t.category === category) : TIPS;
  res.json({ tips, categories: [...new Set(TIPS.map((t) => t.category))] });
});
// GET /api/tips/random
exports.randomTip = asyncHandler(async (req, res) => {
  res.json({ tip: TIPS[Math.floor(Math.random() * TIPS.length)] });
});
