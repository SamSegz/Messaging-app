import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error('Error:', error);

  if (error.isJoi) {
    return res.status(400).json({
      error: 'Validation error',
      details: error.details,
    });
  }

  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      error: 'Unauthorized',
    });
  }

  res.status(error.status || 500).json({
    error: error.message || 'Internal server error',
  });
};
