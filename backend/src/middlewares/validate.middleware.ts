import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

/**
 * Returns an Express middleware that validates `req.body` against a Zod schema.
 * On success, replaces `req.body` with the parsed (and typed) result.
 * On failure, passes the ZodError to the global error handler.
 * @param schema - The Zod schema to validate against
 */
export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      next(err);
    }
  };
}
