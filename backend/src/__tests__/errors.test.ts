import {
  AppError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  ValidationError,
} from '../utils/errors';

describe('Error classes', () => {
  it('AppError sets statusCode and message', () => {
    const err = new AppError(418, 'I am a teapot');
    expect(err.statusCode).toBe(418);
    expect(err.message).toBe('I am a teapot');
    expect(err.name).toBe('AppError');
    expect(err).toBeInstanceOf(Error);
  });

  it('NotFoundError is 404 with resource name', () => {
    const err = new NotFoundError('Resident');
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('Resident not found');
    expect(err).toBeInstanceOf(AppError);
  });

  it('UnauthorizedError is 401 with default message', () => {
    const err = new UnauthorizedError();
    expect(err.statusCode).toBe(401);
    expect(err.message).toBe('Unauthorized');
  });

  it('UnauthorizedError accepts custom message', () => {
    const err = new UnauthorizedError('Invalid credentials');
    expect(err.message).toBe('Invalid credentials');
  });

  it('ForbiddenError is 403', () => {
    const err = new ForbiddenError();
    expect(err.statusCode).toBe(403);
    expect(err.message).toBe('Forbidden');
  });

  it('ConflictError is 409', () => {
    const err = new ConflictError('Email taken');
    expect(err.statusCode).toBe(409);
    expect(err.message).toBe('Email taken');
  });

  it('ValidationError is 400', () => {
    const err = new ValidationError('Invalid input');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Invalid input');
  });
});
