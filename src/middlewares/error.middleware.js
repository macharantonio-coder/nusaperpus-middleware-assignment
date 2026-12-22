export const notFoundHandler = (req, res) => res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found` });
export const errorHandler = (err, req, res, next) => {
  if (err.code === 'P2002') return res.status(409).json({ success: false, message: 'Duplicate value for a unique field' });
  if (err.code === 'P2003') return res.status(400).json({ success: false, message: 'Invalid relation reference' });
  if (err.code === 'P2025') return res.status(404).json({ success: false, message: 'Record not found' });
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({ success: false, message: statusCode === 500 ? 'Internal server error' : err.message, ...(err.errors ? { errors: err.errors } : {}) });
};
