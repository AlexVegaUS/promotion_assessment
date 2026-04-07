import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { UserRepository } from '../repositories/user.repository';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { UnauthorizedError, ConflictError } from '../utils/errors';
import { AuthPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '24h') as StringValue;

/**
 * Handles user authentication and admin registration.
 * Uses JWT tokens for session management and bcrypt for password hashing.
 */
export class AuthService {
  constructor(
    private userRepo = new UserRepository(),
    private auditRepo = new AuditLogRepository()
  ) {}

  /**
   * Authenticates a user by email and password.
   * @param email - User's email address
   * @param password - Plain-text password to verify
   * @returns JWT token and sanitized user object (no password)
   * @throws {UnauthorizedError} If credentials are invalid or user is inactive
   */
  async login(email: string, password: string) {
    const user = await this.userRepo.findByEmail(email);

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const payload: AuthPayload = { userId: user.id, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * Registers a new admin account. Only callable by an existing admin.
   * @param name - Full name of the new admin
   * @param email - Email address (must be unique)
   * @param password - Plain-text password (hashed with bcrypt before storage)
   * @param adminId - ID of the admin performing the registration (for audit)
   * @returns The newly created user (without password)
   * @throws {ConflictError} If the email is already registered
   */
  async register(name: string, email: string, password: string, adminId: string) {
    const existing = await this.userRepo.findByEmail(email);
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await this.userRepo.create({
      name,
      email,
      password: hashedPassword,
      role: 'ADMIN',
    });

    await this.auditRepo.create('ADMIN_CREATED', adminId, { createdUserId: user.id, email });

    return user;
  }
}
