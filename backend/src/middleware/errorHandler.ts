import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('[Server Error Handler]:', error);

  // Standardize error responses
  const statusCode = error.statusCode || error.status || 500;
  const message = error.message || 'An unexpected server error occurred';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
  });
}
