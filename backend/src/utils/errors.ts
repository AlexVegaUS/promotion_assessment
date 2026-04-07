/**
 * Base application error with an associated HTTP status code.
 * All custom errors extend this class so the global error handler
 * can map them to the correct response status.
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/** 404 — The requested resource does not exist. */
export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`);
  }
}

/** 401 — Authentication is required or credentials are invalid. */
export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message);
  }
}

/** 403 — The authenticated user lacks the required permissions. */
export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(403, message);
  }
}

/** 409 — The request conflicts with the current state (e.g., duplicate email). */
export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message);
  }
}

/** 400 — The request data failed business-rule validation. */
export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}
