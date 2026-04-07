import { Router } from 'express';
import { ResidentController } from '../controllers/resident.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
const controller = new ResidentController();

router.use(authenticate, authorize('ADMIN'));

router.get('/', controller.getAll);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;
