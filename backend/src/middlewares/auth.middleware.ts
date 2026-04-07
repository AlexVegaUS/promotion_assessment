import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, AuthPayload } from '../types';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

/**
 * Express middleware that validates the JWT Bearer token from the Authorization header.
 * On success, attaches the decoded `AuthPayload` to `req.user`.
 * @throws {UnauthorizedError} If the token is missing, malformed, or expired
 */
export function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing or invalid token'));
  }

  try {
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET) as AuthPayload;
    req.user = payload;
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
}

/**
 * Returns an Express middleware that restricts access to users with specified roles.
 * Must be used after `authenticate` so that `req.user` is populated.
 * @param roles - Allowed roles (e.g., 'ADMIN', 'RESIDENT')
 * @throws {ForbiddenError} If the user's role is not in the allowed list
 */
export function authorize(...roles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }

    next();
  };
}
