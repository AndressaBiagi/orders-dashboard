module.exports = (err, req, res, next) => {
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map(e => e.message);
    return res.status(400).json({
      error: messages.length > 0 ? messages : err.message,
      status: 400
    });
  }
  // Mongoose bad ObjectId or not found
  if (err.name === 'CastError') {
    return res.status(404).json({
      error: 'Resource not found',
      status: 404
    });
  }
  // Custom 404
  if (err.status === 404) {
    return res.status(404).json({
      error: err.message || 'Not found',
      status: 404
    });
  }
  // General error
  return res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    status: err.status || 500
  });
};