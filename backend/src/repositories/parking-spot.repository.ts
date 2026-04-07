import prisma from '../utils/prisma';
import { Prisma } from '@prisma/client';

export class ParkingSpotRepository {
  async findAll() {
    return prisma.parkingSpot.findMany({
      orderBy: { label: 'asc' },
    });
  }

  async findActive() {
    return prisma.parkingSpot.findMany({
      where: { isActive: true },
      orderBy: { label: 'asc' },
    });
  }

  async findById(id: string) {
    return prisma.parkingSpot.findUnique({ where: { id } });
  }

  async findByLabel(label: string) {
    return prisma.parkingSpot.findUnique({ where: { label } });
  }

  async create(data: Prisma.ParkingSpotCreateInput) {
    return prisma.parkingSpot.create({ data });
  }

  async update(id: string, data: Prisma.ParkingSpotUpdateInput) {
    return prisma.parkingSpot.update({ where: { id }, data });
  }

  async softDelete(id: string) {
    return prisma.parkingSpot.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
