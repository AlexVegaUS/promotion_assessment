import { Router } from 'express';
import { RaffleController } from '../controllers/raffle.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
const controller = new RaffleController();

router.use(authenticate);

router.post('/run', authorize('ADMIN'), controller.run);
router.get('/history', controller.getHistory);
router.get('/history/:id', controller.getSession);

export default router;
