import { AuthService } from '../services/auth.service';
import { UnauthorizedError, ConflictError } from '../utils/errors';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn().mockResolvedValue('hashed-password'),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('mock-jwt-token'),
}));

import bcrypt from 'bcryptjs';

const mockUserRepo = {
  findByEmail: jest.fn(),
  create: jest.fn(),
};

const mockAuditRepo = {
  create: jest.fn(),
};

function createService() {
  return new AuthService(mockUserRepo as any, mockAuditRepo as any);
}

describe('AuthService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('login', () => {
    it('returns token and user on valid credentials', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'u1',
        name: 'Admin',
        email: 'admin@test.com',
        password: 'hashed',
        role: 'ADMIN',
        isActive: true,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login('admin@test.com', 'password');

      expect(result.token).toBe('mock-jwt-token');
      expect(result.user.email).toBe('admin@test.com');
      expect(result.user).not.toHaveProperty('password');
    });

    it('throws UnauthorizedError when user not found', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue(null);

      await expect(service.login('nope@test.com', 'pass')).rejects.toThrow(UnauthorizedError);
    });

    it('throws UnauthorizedError when user is inactive', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue({ id: 'u1', isActive: false });

      await expect(service.login('inactive@test.com', 'pass')).rejects.toThrow(UnauthorizedError);
    });

    it('throws UnauthorizedError on wrong password', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'u1',
        isActive: true,
        password: 'hashed',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login('admin@test.com', 'wrong')).rejects.toThrow(UnauthorizedError);
    });
  });

  describe('register', () => {
    it('creates a new admin user', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue(null);
      mockUserRepo.create.mockResolvedValue({
        id: 'u1',
        name: 'New Admin',
        email: 'new@test.com',
        role: 'ADMIN',
      });

      const result = await service.register('New Admin', 'new@test.com', 'pass', 'admin1');

      expect(result.role).toBe('ADMIN');
      expect(mockUserRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'ADMIN',
          password: 'hashed-password',
        }),
      );
      expect(mockAuditRepo.create).toHaveBeenCalledWith(
        'ADMIN_CREATED',
        'admin1',
        expect.any(Object),
      );
    });

    it('throws ConflictError when email already exists', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue({ id: 'u1' });

      await expect(
        service.register('Admin', 'taken@test.com', 'pass', 'admin1'),
      ).rejects.toThrow(ConflictError);
    });
  });
});
