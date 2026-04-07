import { RaffleService } from '../services/raffle.service';
import { ValidationError } from '../utils/errors';

// Mock all repository dependencies
const mockUserRepo = {
  findActiveResidents: jest.fn(),
};

const mockSpotRepo = {
  findActive: jest.fn(),
};

const mockRaffleRepo = {
  getLastSession: jest.fn(),
  createSession: jest.fn(),
  createResults: jest.fn(),
  findSessionWithResults: jest.fn(),
  upsertScheduleConfig: jest.fn(),
  findHistory: jest.fn(),
};

const mockAuditRepo = {
  create: jest.fn(),
};

function createService() {
  return new RaffleService(
    mockUserRepo as any,
    mockSpotRepo as any,
    mockRaffleRepo as any,
    mockAuditRepo as any,
  );
}

describe('RaffleService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('run', () => {
    it('throws ValidationError when no active residents', async () => {
      const service = createService();
      mockUserRepo.findActiveResidents.mockResolvedValue([]);
      mockSpotRepo.findActive.mockResolvedValue([{ id: 's1', label: 'A1' }]);

      await expect(service.run('ADMIN', 'admin1')).rejects.toThrow(ValidationError);
      await expect(service.run('ADMIN', 'admin1')).rejects.toThrow(
        'No active residents available for raffle',
      );
    });

    it('throws ValidationError when no active parking spots', async () => {
      const service = createService();
      mockUserRepo.findActiveResidents.mockResolvedValue([{ id: 'u1', name: 'Alice' }]);
      mockSpotRepo.findActive.mockResolvedValue([]);

      await expect(service.run('ADMIN', 'admin1')).rejects.toThrow(
        'No active parking spots available for raffle',
      );
    });

    it('assigns all residents when fewer residents than spots', async () => {
      const service = createService();
      const residents = [
        { id: 'u1', name: 'Alice' },
        { id: 'u2', name: 'Bob' },
      ];
      const spots = [
        { id: 's1', label: 'A1' },
        { id: 's2', label: 'A2' },
        { id: 's3', label: 'A3' },
      ];

      mockUserRepo.findActiveResidents.mockResolvedValue(residents);
      mockSpotRepo.findActive.mockResolvedValue(spots);
      mockRaffleRepo.getLastSession.mockResolvedValue(null);
      mockRaffleRepo.createSession.mockResolvedValue({ id: 'session1' });
      mockRaffleRepo.createResults.mockResolvedValue(undefined);
      mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
      mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: 'session1', results: [] });
      mockAuditRepo.create.mockResolvedValue(undefined);

      await service.run('ADMIN', 'admin1');

      // Should create exactly 2 results (one per resident)
      const createResultsCall = mockRaffleRepo.createResults.mock.calls[0][0];
      expect(createResultsCall).toHaveLength(2);

      // All resident IDs should be represented
      const assignedUserIds = createResultsCall.map((r: any) => r.userId).sort();
      expect(assignedUserIds).toEqual(['u1', 'u2']);

      // Each result should reference the session
      createResultsCall.forEach((r: any) => {
        expect(r.sessionId).toBe('session1');
      });
    });

    it('assigns only as many residents as spots when more residents than spots', async () => {
      const service = createService();
      const residents = [
        { id: 'u1', name: 'Alice' },
        { id: 'u2', name: 'Bob' },
        { id: 'u3', name: 'Charlie' },
        { id: 'u4', name: 'Diana' },
      ];
      const spots = [
        { id: 's1', label: 'A1' },
        { id: 's2', label: 'A2' },
      ];

      mockUserRepo.findActiveResidents.mockResolvedValue(residents);
      mockSpotRepo.findActive.mockResolvedValue(spots);
      mockRaffleRepo.getLastSession.mockResolvedValue(null);
      mockRaffleRepo.createSession.mockResolvedValue({ id: 'session1' });
      mockRaffleRepo.createResults.mockResolvedValue(undefined);
      mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
      mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: 'session1', results: [] });
      mockAuditRepo.create.mockResolvedValue(undefined);

      await service.run('ADMIN', 'admin1');

      const createResultsCall = mockRaffleRepo.createResults.mock.calls[0][0];
      expect(createResultsCall).toHaveLength(2);

      // Each assigned user should be unique
      const userIds = createResultsCall.map((r: any) => r.userId);
      expect(new Set(userIds).size).toBe(2);

      // Each parking spot should be unique
      const spotIds = createResultsCall.map((r: any) => r.parkingSpotId);
      expect(new Set(spotIds).size).toBe(2);
    });

    it('each resident gets exactly one spot and each spot gets exactly one resident', async () => {
      const service = createService();
      const residents = Array.from({ length: 5 }, (_, i) => ({
        id: `u${i}`,
        name: `User${i}`,
      }));
      const spots = Array.from({ length: 5 }, (_, i) => ({
        id: `s${i}`,
        label: `S${i}`,
      }));

      mockUserRepo.findActiveResidents.mockResolvedValue(residents);
      mockSpotRepo.findActive.mockResolvedValue(spots);
      mockRaffleRepo.getLastSession.mockResolvedValue(null);
      mockRaffleRepo.createSession.mockResolvedValue({ id: 'session1' });
      mockRaffleRepo.createResults.mockResolvedValue(undefined);
      mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
      mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: 'session1', results: [] });
      mockAuditRepo.create.mockResolvedValue(undefined);

      await service.run('ADMIN', 'admin1');

      const results = mockRaffleRepo.createResults.mock.calls[0][0];
      expect(results).toHaveLength(5);

      const userIds = results.map((r: any) => r.userId);
      const spotIds = results.map((r: any) => r.parkingSpotId);
      expect(new Set(userIds).size).toBe(5);
      expect(new Set(spotIds).size).toBe(5);
    });

    it('updates schedule config to 3 months from now', async () => {
      const service = createService();
      mockUserRepo.findActiveResidents.mockResolvedValue([{ id: 'u1', name: 'Alice' }]);
      mockSpotRepo.findActive.mockResolvedValue([{ id: 's1', label: 'A1' }]);
      mockRaffleRepo.getLastSession.mockResolvedValue(null);
      mockRaffleRepo.createSession.mockResolvedValue({ id: 'session1' });
      mockRaffleRepo.createResults.mockResolvedValue(undefined);
      mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
      mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: 'session1', results: [] });
      mockAuditRepo.create.mockResolvedValue(undefined);

      const before = new Date();
      await service.run('ADMIN', 'admin1');

      const nextRun: Date = mockRaffleRepo.upsertScheduleConfig.mock.calls[0][0];
      const threeMonthsFromNow = new Date(before);
      threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);

      // Allow 5 second tolerance for test execution time
      expect(Math.abs(nextRun.getTime() - threeMonthsFromNow.getTime())).toBeLessThan(5000);
    });

    it('creates an audit log entry with correct metadata', async () => {
      const service = createService();
      const residents = [{ id: 'u1', name: 'Alice' }, { id: 'u2', name: 'Bob' }];
      const spots = [{ id: 's1', label: 'A1' }];

      mockUserRepo.findActiveResidents.mockResolvedValue(residents);
      mockSpotRepo.findActive.mockResolvedValue(spots);
      mockRaffleRepo.getLastSession.mockResolvedValue(null);
      mockRaffleRepo.createSession.mockResolvedValue({ id: 'session1' });
      mockRaffleRepo.createResults.mockResolvedValue(undefined);
      mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
      mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: 'session1', results: [] });
      mockAuditRepo.create.mockResolvedValue(undefined);

      await service.run('ADMIN', 'admin1');

      expect(mockAuditRepo.create).toHaveBeenCalledWith(
        'RAFFLE_TRIGGERED',
        'admin1',
        expect.objectContaining({
          sessionId: 'session1',
          triggeredBy: 'ADMIN',
          totalResidents: 2,
          totalSpots: 1,
          totalAssigned: 1,
        }),
      );
    });

    it('uses SYSTEM as performedBy when triggered by cron', async () => {
      const service = createService();
      mockUserRepo.findActiveResidents.mockResolvedValue([{ id: 'u1', name: 'Alice' }]);
      mockSpotRepo.findActive.mockResolvedValue([{ id: 's1', label: 'A1' }]);
      mockRaffleRepo.getLastSession.mockResolvedValue(null);
      mockRaffleRepo.createSession.mockResolvedValue({ id: 'session1' });
      mockRaffleRepo.createResults.mockResolvedValue(undefined);
      mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
      mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: 'session1', results: [] });
      mockAuditRepo.create.mockResolvedValue(undefined);

      await service.run('SYSTEM');

      expect(mockAuditRepo.create).toHaveBeenCalledWith(
        'RAFFLE_TRIGGERED',
        'SYSTEM',
        expect.anything(),
      );
    });

    it('prevents concurrent raffle execution', async () => {
      const service = createService();

      // Make the first run take a while
      mockUserRepo.findActiveResidents.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve([{ id: 'u1', name: 'A' }]), 100)),
      );
      mockSpotRepo.findActive.mockResolvedValue([{ id: 's1', label: 'A1' }]);
      mockRaffleRepo.getLastSession.mockResolvedValue(null);
      mockRaffleRepo.createSession.mockResolvedValue({ id: 's1' });
      mockRaffleRepo.createResults.mockResolvedValue(undefined);
      mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
      mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: 's1', results: [] });
      mockAuditRepo.create.mockResolvedValue(undefined);

      const first = service.run('ADMIN', 'admin1');
      const second = service.run('ADMIN', 'admin1');

      await expect(second).rejects.toThrow('A raffle is already in progress');
      await first;
    });

    it('resets isRunning flag even on error', async () => {
      const service = createService();
      mockUserRepo.findActiveResidents.mockRejectedValue(new Error('DB error'));

      await expect(service.run('ADMIN', 'admin1')).rejects.toThrow();

      // The service should allow another run after the error
      mockUserRepo.findActiveResidents.mockResolvedValue([]);
      await expect(service.run('ADMIN', 'admin1')).rejects.toThrow(ValidationError);
    });
  });

  describe('weighted fairness', () => {
    it('favors non-winners over previous winners (statistical)', async () => {
      const service = createService();

      // 2 previous winners, 2 non-winners, 2 spots
      const residents = [
        { id: 'winner1', name: 'W1' },
        { id: 'winner2', name: 'W2' },
        { id: 'new1', name: 'N1' },
        { id: 'new2', name: 'N2' },
      ];
      const spots = [
        { id: 's1', label: 'A1' },
        { id: 's2', label: 'A2' },
      ];

      const lastSession = {
        results: [{ userId: 'winner1' }, { userId: 'winner2' }],
      };

      // Run 200 times and check that non-winners are selected more often
      let nonWinnerSelections = 0;
      const iterations = 200;

      for (let i = 0; i < iterations; i++) {
        mockUserRepo.findActiveResidents.mockResolvedValue(residents);
        mockSpotRepo.findActive.mockResolvedValue(spots);
        mockRaffleRepo.getLastSession.mockResolvedValue(lastSession);
        mockRaffleRepo.createSession.mockResolvedValue({ id: `s${i}` });
        mockRaffleRepo.createResults.mockResolvedValue(undefined);
        mockRaffleRepo.upsertScheduleConfig.mockResolvedValue(undefined);
        mockRaffleRepo.findSessionWithResults.mockResolvedValue({ id: `s${i}`, results: [] });
        mockAuditRepo.create.mockResolvedValue(undefined);

        await service.run('ADMIN', 'admin1');

        const results = mockRaffleRepo.createResults.mock.calls[i][0];
        const selectedIds = results.map((r: any) => r.userId);

        for (const id of selectedIds) {
          if (id === 'new1' || id === 'new2') nonWinnerSelections++;
        }
      }

      // With weights 3:1, non-winners should be selected ~75% of the time
      // Use a generous threshold of 55% to avoid flaky tests
      const ratio = nonWinnerSelections / (iterations * 2);
      expect(ratio).toBeGreaterThan(0.55);
    });
  });

  describe('getHistory', () => {
    it('returns paginated raffle history', async () => {
      const service = createService();
      const sessions = [{ id: 's1', triggeredBy: 'ADMIN', createdAt: new Date() }];
      mockRaffleRepo.findHistory.mockResolvedValue({ data: sessions, total: 1 });

      const result = await service.getHistory({ page: '1', limit: '10' });

      expect(result.data).toEqual(sessions);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
    });
  });
});
