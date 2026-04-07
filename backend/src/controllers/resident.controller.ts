import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { ResidentService } from '../services/resident.service';
import { AuthRequest } from '../types';

const createSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
});

export class ResidentController {
  constructor(private residentService = new ResidentService()) {}

  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await this.residentService.getAll(req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { name, email, password } = createSchema.parse(req.body);
      const resident = await this.residentService.create(name, email, password, req.user!.userId);
      res.status(201).json(resident);
    } catch (err) {
      next(err);
    }
  };

  update = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = updateSchema.parse(req.body);
      const resident = await this.residentService.update(req.params.id as string, data, req.user!.userId);
      res.json(resident);
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      await this.residentService.delete(req.params.id as string, req.user!.userId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}
