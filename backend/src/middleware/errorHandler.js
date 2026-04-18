const { log } = require('../config/logger');

// Centralized error handler middleware
const errorHandler = (err, req, res, next) => {
  log.error(`${req.method} ${req.originalUrl} — ${err.message}`);

  // Postgres unique violation
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Duplicate entry — record already exists.' });
  }

  // Postgres foreign key violation
  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referenced record does not exist.' });
  }

  // Custom app errors with a status code
  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // Generic server error
  return res.status(500).json({ error: 'Internal server error.' });
};

// Not-found handler
const notFound = (req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
};

// Create a custom error with a status code
const createError = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

module.exports = { errorHandler, notFound, createError };
