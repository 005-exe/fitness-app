/**
 * Global error handler middleware for Express.
 */

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: unknown
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error('Error:', err);

  // Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // Custom app errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      details: err.details,
    });
  }

  // MySQL errors (foreign key, duplicate key, etc.)
  if ('code' in err && typeof err.code === 'string') {
    const mysqlErr = err as unknown as { code: string; errno: number; sqlMessage?: string };

    switch (mysqlErr.code) {
      case 'ER_DUP_ENTRY':
        return res.status(409).json({ error: 'Duplicate entry', details: mysqlErr.sqlMessage });
      case 'ER_NO_REFERENCED_ROW_2':
      case 'ER_ROW_IS_REFERENCED_2':
        return res.status(400).json({ error: 'Referenced record not found', details: mysqlErr.sqlMessage });
      default:
        return res.status(500).json({ error: 'Database error', details: mysqlErr.sqlMessage });
    }
  }

  // Unknown errors
  return res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
}