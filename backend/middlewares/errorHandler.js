// Global Express Error Handler
export function errorHandler(err, req, res, next) {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
}
