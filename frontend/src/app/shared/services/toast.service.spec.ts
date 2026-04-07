import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    service = new ToastService();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with an empty toast list', () => {
    expect(service.toasts()).toEqual([]);
  });

  it('adds a success toast', () => {
    service.success('Done!');
    const toasts = service.toasts();

    expect(toasts).toHaveLength(1);
    expect(toasts[0].type).toBe('success');
    expect(toasts[0].message).toBe('Done!');
  });

  it('adds an error toast', () => {
    service.error('Failed');
    expect(service.toasts()[0].type).toBe('error');
  });

  it('adds an info toast', () => {
    service.info('FYI');
    expect(service.toasts()[0].type).toBe('info');
  });

  it('adds a warning toast', () => {
    service.warning('Watch out');
    expect(service.toasts()[0].type).toBe('warning');
  });

  it('auto-dismisses after the default duration (4000ms)', () => {
    service.success('Temporary');
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(4000);
    expect(service.toasts()).toHaveLength(0);
  });

  it('supports multiple concurrent toasts', () => {
    service.success('First');
    service.error('Second');
    service.info('Third');

    expect(service.toasts()).toHaveLength(3);
  });

  it('assigns unique IDs to each toast', () => {
    service.success('A');
    service.success('B');

    const ids = service.toasts().map((t) => t.id);
    expect(new Set(ids).size).toBe(2);
  });

  it('dismiss removes a specific toast by ID', () => {
    service.success('Keep');
    service.error('Remove');

    const toRemove = service.toasts().find((t) => t.type === 'error')!;
    service.dismiss(toRemove.id);

    expect(service.toasts()).toHaveLength(1);
    expect(service.toasts()[0].type).toBe('success');
  });
});
