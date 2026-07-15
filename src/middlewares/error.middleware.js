module.exports = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Lỗi máy chủ nội bộ';

  // A missing client route is expected and should not create a noisy stack trace.
  if (statusCode >= 500) {
    console.error(err.stack || err);
  } else if (statusCode !== 404) {
    console.error(`${req.method} ${req.originalUrl}: ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV !== 'production' && statusCode >= 500
      ? err.stack
      : undefined
  });
};
 
