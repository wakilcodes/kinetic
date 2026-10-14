export function errorHandler(err, req, res, next) {
  console.error('[KineTic Server Error]:', err);

  const status = err.status || 500;
  res.status(status).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'An unexpected server error occurred',
    timestamp: new Date().toISOString()
  });
}
