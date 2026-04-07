import { Router } from 'express';
import { AuditLogController } from '../controllers/audit-log.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();
const controller = new AuditLogController();

router.use(authenticate, authorize('ADMIN'));

router.get('/', controller.getAll);

export default router;
