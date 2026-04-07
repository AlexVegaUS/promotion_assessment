import { Router } from 'express';
import { ParkingSpotController } from '../controllers/parking-spot.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
const controller = new ParkingSpotController();

router.use(authenticate, authorize('ADMIN'));

router.get('/', controller.getAll);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;
