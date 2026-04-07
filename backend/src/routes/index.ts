import { Router } from 'express';
import authRoutes from './auth.routes';
import residentRoutes from './resident.routes';
import parkingSpotRoutes from './parking-spot.routes';
import raffleRoutes from './raffle.routes';
import auditLogRoutes from './audit-log.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/residents', residentRoutes);
router.use('/parking-spots', parkingSpotRoutes);
router.use('/raffle', raffleRoutes);
router.use('/audit-logs', auditLogRoutes);

export default router;
