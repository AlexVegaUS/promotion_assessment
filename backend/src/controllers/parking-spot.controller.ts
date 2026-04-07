import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { ParkingSpotService } from '../services/parking-spot.service';
import { AuthRequest } from '../types';

const createSchema = z.object({
  label: z.string().min(1, 'Label is required').max(10, 'Label too long'),
});

const updateSchema = z.object({
  label: z.string().min(1).max(10).optional(),
  isActive: z.boolean().optional(),
});

export class ParkingSpotController {
  constructor(private spotService = new ParkingSpotService()) {}

  getAll = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const spots = await this.spotService.getAll();
      res.json(spots);
    } catch (err) {
      next(err);
    }
  };

  create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { label } = createSchema.parse(req.body);
      const spot = await this.spotService.create(label, req.user!.userId);
      res.status(201).json(spot);
    } catch (err) {
      next(err);
    }
  };

  update = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = updateSchema.parse(req.body);
      const spot = await this.spotService.update(req.params.id as string, data, req.user!.userId);
      res.json(spot);
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      await this.spotService.delete(req.params.id as string, req.user!.userId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}
