// regex stuff, found from common validation forms online
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_RE = /^[a-f\d]{24}$/i;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const isBlank = (v) => v === null || v === '';


const isObjectId = (id) => OBJECT_ID_RE.test(String(id));
const toNumber = (v) => {
  // form fields would go as strings, then nonempty strings go to numbers
  // should catch some edge cases
  if (typeof v === 'string' && v.trim() !== '') return Number(v);
  return v;
};


function validateRegister({ email, password, confirmPassword } = {}) {
  // NULL when valid each error will return error string tho
  if (!email || !EMAIL_RE.test(String(email).trim())) return 'A valid email is required.';
  if (!password || String(password).length < 8) return 'Password must be at least 8 characters.';
  if (confirmPassword !== undefined && confirmPassword !== password) return 'Passwords do not match.';
  return null;
}

function validateLogin({ email, password } = {}) {
  if (!email || !password) return 'Email and password are required.';
  return null;
}

// partial = true for edits 
// startMonth / endMonth, end cannot be before start
function validateMonthRange(startMonth, endMonth) {
  if (startMonth && endMonth && endMonth < startMonth) return 'End month cannot be before start month.';
  return null; // only validate fields that were actually sent
}

function validateHabit({ name, description, startMonth, endMonth, color } = {}, partial = false) {
  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) return 'Habit name required.';
    // ehh can change this later
    if (name.trim().length > 100) return 'Habit name must be 100 characters or fewer..';
  }

  // maybe good to keep description short so less vulnerabilities
  if (description !== undefined && String(description).length > 500)
    return 'Description must be 500 characters or fewer.';
  if (startMonth !== undefined && !isBlank(startMonth) && !MONTH_RE.test(startMonth))
    return 'startMonth must be in YYYY-MM format (e.g. 2026-09).';
  if (endMonth !== undefined && !isBlank(endMonth) && !MONTH_RE.test(endMonth))
    return 'endMonth must be in YYYY-MM format (e.g. 2026-12).';
  if (color !== undefined && !COLOR_RE.test(String(color)))
    return 'color must be a hex code like #3b82f6.';
  return validateMonthRange(startMonth, endMonth);
}
function parseDuration(body = {}) {
  let mins;
  if (body.durationMins !== undefined) {
    mins = toNumber(body.durationMins);
  } else if (body.hours !== undefined || body.minutes !== undefined) {
    mins = Number(toNumber(body.hours) || 0) * 60 + Number(toNumber(body.minutes) || 0);
  } else {
    return { error: 'A duration is required.' };
  }
  if (typeof mins !== 'number' || !Number.isInteger(mins)) return { error: 'Duration must be a whole num and in mins' };
  if (mins <= 0) return { error: 'Please choose value over zero.' };
  if (mins > 1440) return { error: 'A single entry cannot exceed 24 hours!!' };
  return { value: mins };
}
function validatePositiveMins(value, label, max = 600) {
  const n = toNumber(value);
  if (!Number.isInteger(n) || n < 1 || n > max) return `${label} must be a whole number between 1 and ${max}.`;
  return null;
}


module.exports = {
  isObjectId,
  toNumber,
  validateRegister,
  validateLogin,
  validateHabit,
  validateMonthRange,
  parseDuration,
  validatePositiveMins,
};
