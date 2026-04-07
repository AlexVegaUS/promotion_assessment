import { ParkingSpotService } from '../services/parking-spot.service';
import { NotFoundError, ConflictError } from '../utils/errors';

const mockSpotRepo = {
  findAll: jest.fn(),
  findByLabel: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn(),
};

const mockAuditRepo = {
  create: jest.fn(),
};

function createService() {
  return new ParkingSpotService(mockSpotRepo as any, mockAuditRepo as any);
}

describe('ParkingSpotService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('create', () => {
    it('creates a new spot when label is available', async () => {
      const service = createService();
      mockSpotRepo.findByLabel.mockResolvedValue(null);
      mockSpotRepo.create.mockResolvedValue({ id: 's1', label: 'A1', isActive: true });

      const result = await service.create('A1', 'admin1');
      expect(result.label).toBe('A1');
      expect(mockAuditRepo.create).toHaveBeenCalledWith(
        'PARKING_SPOT_CREATED',
        'admin1',
        expect.any(Object),
      );
    });

    it('throws ConflictError when label belongs to an active spot', async () => {
      const service = createService();
      mockSpotRepo.findByLabel.mockResolvedValue({ id: 's1', isActive: true });

      await expect(service.create('A1', 'admin1')).rejects.toThrow(ConflictError);
    });

    it('reactivates an inactive spot with the same label', async () => {
      const service = createService();
      mockSpotRepo.findByLabel.mockResolvedValue({ id: 's1', label: 'A1', isActive: false });
      mockSpotRepo.update.mockResolvedValue({ id: 's1', label: 'A1', isActive: true });

      const result = await service.create('A1', 'admin1');
      expect(result.isActive).toBe(true);
      expect(mockSpotRepo.update).toHaveBeenCalledWith('s1', { isActive: true });
      expect(mockAuditRepo.create).toHaveBeenCalledWith(
        'PARKING_SPOT_REACTIVATED',
        'admin1',
        expect.any(Object),
      );
    });
  });

  describe('update', () => {
    it('updates an active spot', async () => {
      const service = createService();
      mockSpotRepo.findById.mockResolvedValue({ id: 's1', label: 'A1', isActive: true });
      mockSpotRepo.findByLabel.mockResolvedValue(null);
      mockSpotRepo.update.mockResolvedValue({ id: 's1', label: 'B1' });

      const result = await service.update('s1', { label: 'B1' }, 'admin1');
      expect(result.label).toBe('B1');
    });

    it('throws NotFoundError for non-existent spot', async () => {
      const service = createService();
      mockSpotRepo.findById.mockResolvedValue(null);

      await expect(service.update('nope', { label: 'X' }, 'admin1')).rejects.toThrow(
        NotFoundError,
      );
    });

    it('throws ConflictError for inactive spot', async () => {
      const service = createService();
      mockSpotRepo.findById.mockResolvedValue({ id: 's1', isActive: false });

      await expect(service.update('s1', { label: 'X' }, 'admin1')).rejects.toThrow(
        ConflictError,
      );
    });

    it('throws ConflictError when changing to existing label', async () => {
      const service = createService();
      mockSpotRepo.findById.mockResolvedValue({ id: 's1', label: 'A1', isActive: true });
      mockSpotRepo.findByLabel.mockResolvedValue({ id: 's2' });

      await expect(service.update('s1', { label: 'B1' }, 'admin1')).rejects.toThrow(
        ConflictError,
      );
    });

    it('skips label uniqueness check when label is unchanged', async () => {
      const service = createService();
      mockSpotRepo.findById.mockResolvedValue({ id: 's1', label: 'A1', isActive: true });
      mockSpotRepo.update.mockResolvedValue({ id: 's1', label: 'A1' });

      await service.update('s1', { label: 'A1' }, 'admin1');
      expect(mockSpotRepo.findByLabel).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes an active spot', async () => {
      const service = createService();
      mockSpotRepo.findById.mockResolvedValue({ id: 's1', isActive: true });
      mockSpotRepo.softDelete.mockResolvedValue(undefined);

      await service.delete('s1', 'admin1');
      expect(mockSpotRepo.softDelete).toHaveBeenCalledWith('s1');
    });

    it('throws ConflictError for already inactive spot', async () => {
      const service = createService();
      mockSpotRepo.findById.mockResolvedValue({ id: 's1', isActive: false });

      await expect(service.delete('s1', 'admin1')).rejects.toThrow(ConflictError);
    });
  });
});
