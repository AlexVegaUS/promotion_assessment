import { ResidentService } from '../services/resident.service';
import { NotFoundError, ConflictError } from '../utils/errors';

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password'),
}));

const mockUserRepo = {
  findAll: jest.fn(),
  findByEmail: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn(),
};

const mockAuditRepo = {
  create: jest.fn(),
};

function createService() {
  return new ResidentService(mockUserRepo as any, mockAuditRepo as any);
}

describe('ResidentService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getAll', () => {
    it('returns paginated residents with activeTotal in meta', async () => {
      const service = createService();
      mockUserRepo.findAll.mockResolvedValue({
        data: [{ id: 'u1', name: 'Alice' }],
        total: 5,
        activeTotal: 3,
      });

      const result = await service.getAll({ page: '1', limit: '10' });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(5);
      expect(result.meta.activeTotal).toBe(3);
      expect(result.meta.page).toBe(1);
    });
  });

  describe('create', () => {
    it('creates a new resident when email is not taken', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue(null);
      mockUserRepo.create.mockResolvedValue({ id: 'u1', name: 'Alice', email: 'alice@test.com' });
      mockAuditRepo.create.mockResolvedValue(undefined);

      const result = await service.create('Alice', 'alice@test.com', 'pass123', 'admin1');

      expect(result.name).toBe('Alice');
      expect(mockUserRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Alice',
          email: 'alice@test.com',
          password: 'hashed-password',
          role: 'RESIDENT',
        }),
      );
      expect(mockAuditRepo.create).toHaveBeenCalledWith(
        'RESIDENT_CREATED',
        'admin1',
        expect.any(Object),
      );
    });

    it('throws ConflictError when email belongs to an active user', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue({ id: 'u1', isActive: true });

      await expect(service.create('Alice', 'taken@test.com', 'pass', 'admin1')).rejects.toThrow(
        ConflictError,
      );
    });

    it('reactivates an inactive user with the same email', async () => {
      const service = createService();
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'u1',
        isActive: false,
        email: 'old@test.com',
      });
      mockUserRepo.update.mockResolvedValue({ id: 'u1', name: 'Alice', isActive: true });
      mockAuditRepo.create.mockResolvedValue(undefined);

      const result = await service.create('Alice', 'old@test.com', 'newpass', 'admin1');

      expect(result.isActive).toBe(true);
      expect(mockUserRepo.update).toHaveBeenCalledWith(
        'u1',
        expect.objectContaining({ name: 'Alice', isActive: true }),
      );
      expect(mockAuditRepo.create).toHaveBeenCalledWith(
        'RESIDENT_REACTIVATED',
        'admin1',
        expect.any(Object),
      );
    });
  });

  describe('update', () => {
    it('updates an active resident', async () => {
      const service = createService();
      mockUserRepo.findById.mockResolvedValue({ id: 'u1', isActive: true, email: 'old@test.com' });
      mockUserRepo.update.mockResolvedValue({ id: 'u1', name: 'Updated' });
      mockAuditRepo.create.mockResolvedValue(undefined);

      const result = await service.update('u1', { name: 'Updated' }, 'admin1');
      expect(result.name).toBe('Updated');
    });

    it('throws NotFoundError for non-existent resident', async () => {
      const service = createService();
      mockUserRepo.findById.mockResolvedValue(null);

      await expect(service.update('nope', { name: 'X' }, 'admin1')).rejects.toThrow(
        NotFoundError,
      );
    });

    it('throws ConflictError for inactive resident', async () => {
      const service = createService();
      mockUserRepo.findById.mockResolvedValue({ id: 'u1', isActive: false });

      await expect(service.update('u1', { name: 'X' }, 'admin1')).rejects.toThrow(ConflictError);
    });

    it('throws ConflictError when updating email to one already taken', async () => {
      const service = createService();
      mockUserRepo.findById.mockResolvedValue({ id: 'u1', isActive: true, email: 'a@test.com' });
      mockUserRepo.findByEmail.mockResolvedValue({ id: 'u2' });

      await expect(
        service.update('u1', { email: 'taken@test.com' }, 'admin1'),
      ).rejects.toThrow(ConflictError);
    });
  });

  describe('delete', () => {
    it('soft-deletes an active resident', async () => {
      const service = createService();
      mockUserRepo.findById.mockResolvedValue({ id: 'u1', isActive: true });
      mockUserRepo.softDelete.mockResolvedValue(undefined);
      mockAuditRepo.create.mockResolvedValue(undefined);

      await service.delete('u1', 'admin1');

      expect(mockUserRepo.softDelete).toHaveBeenCalledWith('u1');
      expect(mockAuditRepo.create).toHaveBeenCalledWith('RESIDENT_DELETED', 'admin1', {
        residentId: 'u1',
      });
    });

    it('throws NotFoundError for non-existent resident', async () => {
      const service = createService();
      mockUserRepo.findById.mockResolvedValue(null);

      await expect(service.delete('nope', 'admin1')).rejects.toThrow(NotFoundError);
    });

    it('throws ConflictError for already inactive resident', async () => {
      const service = createService();
      mockUserRepo.findById.mockResolvedValue({ id: 'u1', isActive: false });

      await expect(service.delete('u1', 'admin1')).rejects.toThrow(ConflictError);
    });
  });
});
