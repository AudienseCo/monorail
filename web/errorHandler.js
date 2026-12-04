'use strict';

const http = require('http');
const logger = require('../lib/logger');

// Final Express error handler: logs the real error and answers with a generic
// body, so stack traces and internal paths never reach the client.
module.exports = function createErrorHandler(name) {
  // Express recognises error handlers by their arity, so `next` must stay.
  return function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const candidate = err && (err.status || err.statusCode);
    const status = candidate >= 400 && candidate < 600 ? candidate : 500;

    logger.error(`[${name}] ${req.method} ${req.originalUrl} failed with ${status}`, err);

    res.status(status).type('text/plain').send(http.STATUS_CODES[status] || 'Error');
  };
};
