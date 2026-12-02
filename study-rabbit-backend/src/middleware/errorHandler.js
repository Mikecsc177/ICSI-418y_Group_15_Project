class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// thrown errors reach errorHandler via this
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const notFound = (req, res, next) =>
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));

const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body is not valid JSON..';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.code === 11000) {
    status = 409;
    // could maybe add other exceptions here or validator can handle
    message = 'An account with that email already exists.';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id.';
  }
  if (status >= 500) {
    console.error(err);
    message = 'Something went wrong on server';
  }
  res.status(status).json({ error: message });
};
module.exports = { HttpError, asyncHandler, notFound, errorHandler };