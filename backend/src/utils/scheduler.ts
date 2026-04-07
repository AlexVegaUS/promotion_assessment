import cron from 'node-cron';
import { RaffleService } from '../services/raffle.service';
import { RaffleRepository } from '../repositories/raffle.repository';

const raffleService = new RaffleService();
const raffleRepo = new RaffleRepository();

/**
 * Initializes the CRON-based raffle scheduler.
 *
 * Runs daily at midnight (0 0 * * *) and checks whether the next scheduled
 * raffle date (persisted in `ScheduleConfig`) has passed. If so, it triggers
 * an automatic raffle with `triggeredBy: 'SYSTEM'`.
 *
 * The schedule survives server restarts because the next run date is stored
 * in the database. Manual raffle executions also push the date forward by 3 months.
 */
export function initScheduler() {
  cron.schedule('0 0 * * *', async () => {
    try {
      const config = await raffleRepo.getScheduleConfig();
      if (!config) return;

      const now = new Date();
      if (now >= config.nextScheduledRun) {
        console.log('[CRON] Running scheduled raffle...');
        await raffleService.run('SYSTEM');
        console.log('[CRON] Scheduled raffle completed.');
      }
    } catch (error) {
      console.error('[CRON] Scheduled raffle failed:', error);
    }
  });

  console.log('[CRON] Raffle scheduler initialized (checks daily at midnight)');
}
