import { Response, NextFunction } from 'express';
import { AuditLogService } from '../services/audit-log.service';
import { AuthRequest } from '../types';

export class AuditLogController {
  constructor(private auditService = new AuditLogService()) {}

  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await this.auditService.getAll(req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };
}
