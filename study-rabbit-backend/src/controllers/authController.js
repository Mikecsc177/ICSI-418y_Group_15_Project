const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { HttpError, asyncHandler } = require('../middleware/errorHandler');
const { validateRegister, validateLogin } = require('../utils/validators');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '30d' });


const userDto = (u) => ({
  id: u._id,
  email: u.email,
  preferences: { focusMins: u.focusMins, shortBreakMins: u.shortBreakMins, longBreakMins: u.longBreakMins },
});
// for POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const error = validateRegister(req.body);
  if (error) throw new HttpError(400, error);

  const email = String(req.body.email).trim().toLowerCase();
  if (await User.findOne({ email })) throw new HttpError(409, 'Some account with that email already exists...');

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await User.create({ email, passwordHash });

  res.status(201).json({ token: signToken(user._id), user: userDto(user) });
});
// for POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const error = validateLogin(req.body);
  if (error) throw new HttpError(400, error);

  const user = await User.findOne({ email: String(req.body.email).trim().toLowerCase() });
  const ok = user && (await bcrypt.compare(req.body.password, user.passwordHash));
  if (!ok) throw new HttpError(401, 'Incorrect email or password.');
  res.json({ token: signToken(user._id), user: userDto(user) });
});
// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ user: userDto(user) });
});
exports.userDto = userDto;
