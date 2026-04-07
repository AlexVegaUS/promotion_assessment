import { TestBed } from '@angular/core/testing';
import { ResidentFacade } from './resident.facade';
import { ResidentService } from '../../../core/services/resident/resident.service';
import { ToastService } from '../../../shared/services/toast.service';

describe('ResidentFacade', () => {
  let facade: ResidentFacade;
  let residentService: ResidentService;
  let toast: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ResidentFacade, ResidentService, ToastService],
    });

    facade = TestBed.inject(ResidentFacade);
    residentService = TestBed.inject(ResidentService);
    toast = TestBed.inject(ToastService);
  });

  describe('loadResidents', () => {
    it('fetches residents and updates signals', async () => {
      vi.spyOn(residentService, 'getAll').mockResolvedValue({
        data: [{ id: 'u1', name: 'Alice', email: 'a@t.com', role: 'RESIDENT', isActive: true, createdAt: '', updatedAt: '' }],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });

      await facade.loadResidents(1, 10);

      expect(residentService.getAll).toHaveBeenCalledWith(1, 10);
      expect(facade.residents()).toHaveLength(1);
      expect(facade.residents()[0].name).toBe('Alice');
      expect(facade.meta().total).toBe(1);
      expect(facade.isLoading()).toBe(false);
    });

    it('sets error on failure', async () => {
      vi.spyOn(residentService, 'getAll').mockRejectedValue(new Error('fail'));

      await facade.loadResidents();

      expect(facade.error()).toBe('Failed to load residents');
      expect(facade.isLoading()).toBe(false);
    });
  });

  describe('createResident', () => {
    it('creates resident, shows toast, and reloads list', async () => {
      vi.spyOn(residentService, 'create').mockResolvedValue({ id: 'u2' });
      vi.spyOn(residentService, 'getAll').mockResolvedValue({
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      });
      vi.spyOn(toast, 'success');

      await facade.createResident({ name: 'Bob', email: 'bob@t.com', password: 'pass' });

      expect(residentService.create).toHaveBeenCalledWith({ name: 'Bob', email: 'bob@t.com', password: 'pass' });
      expect(toast.success).toHaveBeenCalledWith('Resident created successfully');
    });
  });

  describe('updateResident', () => {
    it('updates resident and shows toast', async () => {
      vi.spyOn(residentService, 'update').mockResolvedValue({ id: 'u1' });
      vi.spyOn(residentService, 'getAll').mockResolvedValue({
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      });
      vi.spyOn(toast, 'success');

      await facade.updateResident('u1', { name: 'Updated' });

      expect(residentService.update).toHaveBeenCalledWith('u1', { name: 'Updated' });
      expect(toast.success).toHaveBeenCalledWith('Resident updated successfully');
    });
  });

  describe('deleteResident', () => {
    it('deletes resident and shows toast', async () => {
      vi.spyOn(residentService, 'delete').mockResolvedValue(null);
      vi.spyOn(residentService, 'getAll').mockResolvedValue({
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      });
      vi.spyOn(toast, 'success');

      await facade.deleteResident('u1');

      expect(residentService.delete).toHaveBeenCalledWith('u1');
      expect(toast.success).toHaveBeenCalledWith('Resident removed successfully');
    });
  });
});
