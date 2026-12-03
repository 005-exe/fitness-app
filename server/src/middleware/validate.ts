/**
 * Request validation middleware using Zod schemas.
 */

import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError } from './errorHandler.js';

/**
 * Validate request body, query, and/or params against Zod schemas.
 * Usage: validate({ body: createFoodSchema, query: listFoodsQuerySchema })
 */
export function validate(schemas: { body?: AnyZodObject; query?: AnyZodObject; params?: AnyZodObject }) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        req.body = await schemas.body.parseAsync(req.body);
      }
      if (schemas.query) {
        req.query = await schemas.query.parseAsync(req.query);
      }
      if (schemas.params) {
        req.params = await schemas.params.parseAsync(req.params);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(err); // Pass to global error handler
      } else {
        next(new AppError(400, 'Validation failed', err));
      }
    }
  };
}