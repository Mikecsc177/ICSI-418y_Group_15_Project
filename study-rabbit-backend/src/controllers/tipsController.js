const { asyncHandler } = require('../middleware/errorHandler');

const TIPS = [
  { id: 1, category: 'focus', title: 'One task at a time', body: 'Pick a single assignment for each study session. Switching between subjects costs time every time you change.' },
  { id: 2, category: 'focus', title: 'Start with the hardest task', body: 'Focus on the toughest assignment while your energy is highest, usually early in the session.' },
  { id: 3, category: 'focus', title: 'Test yourself', body: 'Close your notes and try to recall what you just read. Retrieval practice works better than rereading.' },
  { id: 4, category: 'distractions', title: 'Silence your phone', body: 'Put your phone in another room or turn on Do Not Disturb. ' },
  { id: 5, category: 'distractions', title: 'Block distracting sites', body: 'Use a site blocker during study sessions so social media is not one click away.' },
  { id: 6, category: 'distractions', title: 'Set up a study spot', body: 'Study in the same quiet place each time, away from your bed and TV, so your brain associates that spot with work.' },
  { id: 7, category: 'breaks', title: 'Work in short bursts', body: 'Study for 25 minutes, then take a 5 minute break. The Study Timer break mode does this for you.' },
  { id: 8, category: 'breaks', title: 'Move during breaks', body: 'Stand up, stretch, or walk during breaks instead of scrolling on your phone.' },
  { id: 9, category: 'breaks', title: 'Keep water nearby', body: 'Dehydration can make it harder to concentrate. Refill your water during breaks.' },
  { id: 10, category: 'habits', title: 'Plan tomorrow tonight', body: 'Before bed, write down the two or three things you want to finish tomorrow.' },
  { id: 11, category: 'habits', title: 'Space out your review', body: 'Review material a day later, then a few days later. Spreading study out helps it stick.' },
  { id: 12, category: 'habits', title: 'Protect your sleep', body: 'Your brain stores memories while you sleep. An all nighter can cost more than it gains.' },
];

// GET all the tips and categories
exports.listTips = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const tips = category ? TIPS.filter((t) => t.category === category) : TIPS;
  res.json({ tips, categories: [...new Set(TIPS.map((t) => t.category))] });
});

// Get a random tip
exports.randomTip = asyncHandler(async (req, res) => {
  res.json({ tip: TIPS[Math.floor(Math.random() * TIPS.length)] });
});