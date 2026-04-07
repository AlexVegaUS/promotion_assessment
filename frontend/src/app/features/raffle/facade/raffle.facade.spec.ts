import { TestBed } from '@angular/core/testing';
import { RaffleFacade } from './raffle.facade';
import { RaffleService } from '../../../core/services/raffle/raffle.service';
import { ParkingSpotService } from '../../../core/services/parking-spot/parking-spot.service';
import { ToastService } from '../../../shared/services/toast.service';

describe('RaffleFacade', () => {
  let facade: RaffleFacade;
  let raffleService: RaffleService;
  let parkingSpotService: ParkingSpotService;
  let toast: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RaffleFacade, RaffleService, ParkingSpotService, ToastService],
    });

    facade = TestBed.inject(RaffleFacade);
    raffleService = TestBed.inject(RaffleService);
    parkingSpotService = TestBed.inject(ParkingSpotService);
    toast = TestBed.inject(ToastService);
  });

  describe('runRaffle', () => {
    it('executes raffle, updates currentSession, and shows toast', async () => {
      const session = {
        id: 's1',
        triggeredBy: 'ADMIN',
        createdAt: new Date().toISOString(),
        results: [{ id: 'r1', user: { id: 'u1', name: 'Alice', email: 'alice@t.com' }, parkingSpot: { id: 'p1', label: 'A1' } }],
      };
      vi.spyOn(raffleService, 'run').mockResolvedValue(session);
      vi.spyOn(toast, 'success');

      const result = await facade.runRaffle();

      expect(result).not.toBeNull();
      expect(facade.currentSession()?.id).toBe('s1');
      expect(facade.isRunning()).toBe(false);
      expect(toast.success).toHaveBeenCalledWith('Raffle completed successfully!');
    });

    it('sets error and returns null on failure', async () => {
      vi.spyOn(raffleService, 'run').mockRejectedValue(new Error('fail'));

      const result = await facade.runRaffle();

      expect(result).toBeNull();
      expect(facade.error()).toBe('Failed to run raffle');
      expect(facade.isRunning()).toBe(false);
    });
  });

  describe('loadHistory', () => {
    it('fetches paginated history', async () => {
      vi.spyOn(raffleService, 'getHistory').mockResolvedValue({
        data: [{ id: 's1', triggeredBy: 'ADMIN', createdAt: '2025-01-01', results: [] }],
        meta: { total: 1, page: 2, limit: 5, totalPages: 1 },
      });

      await facade.loadHistory(2, 5);

      expect(raffleService.getHistory).toHaveBeenCalledWith(2, 5);
      expect(facade.history()).toHaveLength(1);
      expect(facade.historyMeta().page).toBe(2);
    });
  });

  describe('loadParkingSpots', () => {
    it('fetches spots on first call', async () => {
      vi.spyOn(parkingSpotService, 'getAll').mockResolvedValue([
        { id: 'p1', label: 'A1', isActive: true, createdAt: '', updatedAt: '' },
      ]);

      await facade.loadParkingSpots();

      expect(facade.parkingSpots()).toHaveLength(1);
    });

    it('skips fetch on subsequent calls (cached)', async () => {
      vi.spyOn(parkingSpotService, 'getAll').mockResolvedValue([]);

      await facade.loadParkingSpots();
      await facade.loadParkingSpots();

      expect(parkingSpotService.getAll).toHaveBeenCalledTimes(1);
    });

    it('fetches again when force=true', async () => {
      vi.spyOn(parkingSpotService, 'getAll')
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([{ id: 'p1', label: 'A1', isActive: true, createdAt: '', updatedAt: '' }]);

      await facade.loadParkingSpots();
      await facade.loadParkingSpots(true);

      expect(parkingSpotService.getAll).toHaveBeenCalledTimes(2);
      expect(facade.parkingSpots()).toHaveLength(1);
    });
  });

  describe('createParkingSpot', () => {
    it('creates spot, shows toast, and force-reloads', async () => {
      vi.spyOn(parkingSpotService, 'create').mockResolvedValue({ id: 'p2' });
      vi.spyOn(parkingSpotService, 'getAll').mockResolvedValue([]);
      vi.spyOn(toast, 'success');

      await facade.createParkingSpot('B1');

      expect(parkingSpotService.create).toHaveBeenCalledWith('B1');
      expect(toast.success).toHaveBeenCalledWith('Parking spot created');
    });
  });

  describe('deleteParkingSpot', () => {
    it('deletes spot, shows toast, and force-reloads', async () => {
      vi.spyOn(parkingSpotService, 'delete').mockResolvedValue(null);
      vi.spyOn(parkingSpotService, 'getAll').mockResolvedValue([]);
      vi.spyOn(toast, 'success');

      await facade.deleteParkingSpot('p1');

      expect(parkingSpotService.delete).toHaveBeenCalledWith('p1');
      expect(toast.success).toHaveBeenCalledWith('Parking spot removed');
    });
  });
});
