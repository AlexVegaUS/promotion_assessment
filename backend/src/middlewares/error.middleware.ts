import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { ZodError } from 'zod';

/**
 * Global Express error handler. Must be registered as the last middleware.
 *
 * Handles three categories:
 * - {@link AppError} — maps to the error's `statusCode` with its message
 * - {@link ZodError} — returns 400 with field-level validation details
 * - All other errors — logs to console and returns a generic 500 response
 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: (err as any).issues?.map((e: any) => ({
        field: e.path?.join('.'),
        message: e.message,
      })) || err.message,
    });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: 'Internal server error',
  });
}
