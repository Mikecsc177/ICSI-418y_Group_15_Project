const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { HttpError, asyncHandler } = require('./errorHandler');
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new HttpError(401, 'Not logged in.');

  
  let payload;
  try {
    payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Session expired and/or invalid, pls log in again.');
  }
  const user = await User.findById(payload.id).select('_id email');
  if (!user) throw new HttpError(401, 'Account no longer exists. Sorry!');
  req.user = { id: user._id.toString(), email: user.email };
  next();
});
module.exports = { protect };
