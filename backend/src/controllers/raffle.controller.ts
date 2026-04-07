import { Response, NextFunction } from 'express';
import { RaffleService } from '../services/raffle.service';
import { AuthRequest } from '../types';
import { NotFoundError } from '../utils/errors';

export class RaffleController {
  constructor(private raffleService = new RaffleService()) {}

  run = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await this.raffleService.run('ADMIN', req.user!.userId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  getHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await this.raffleService.getHistory(req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  getSession = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const session = await this.raffleService.getSessionById(req.params.id as string);
      if (!session) throw new NotFoundError('Raffle session');
      res.json(session);
    } catch (err) {
      next(err);
    }
  };
}
