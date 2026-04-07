import prisma from '../utils/prisma';

export class RaffleRepository {
  async createSession(triggeredBy: string) {
    return prisma.raffleSession.create({
      data: { triggeredBy },
    });
  }

  async createResults(results: { sessionId: string; userId: string; parkingSpotId: string }[]) {
    return prisma.raffleResult.createMany({ data: results });
  }

  async findSessionWithResults(sessionId: string) {
    return prisma.raffleSession.findUnique({
      where: { id: sessionId },
      include: {
        results: {
          include: {
            user: { select: { id: true, name: true, email: true } },
            parkingSpot: { select: { id: true, label: true } },
          },
        },
      },
    });
  }

  async findHistory(skip: number, limit: number) {
    const [data, total] = await Promise.all([
      prisma.raffleSession.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          results: {
            include: {
              user: { select: { id: true, name: true, email: true } },
              parkingSpot: { select: { id: true, label: true } },
            },
          },
        },
      }),
      prisma.raffleSession.count(),
    ]);

    return { data, total };
  }

  async getLastSession() {
    return prisma.raffleSession.findFirst({
      orderBy: { createdAt: 'desc' },
      include: {
        results: true,
      },
    });
  }

  async getScheduleConfig() {
    return prisma.scheduleConfig.findUnique({
      where: { id: 'raffle-schedule' },
    });
  }

  async upsertScheduleConfig(nextScheduledRun: Date, intervalMonths: number = 3) {
    return prisma.scheduleConfig.upsert({
      where: { id: 'raffle-schedule' },
      update: { nextScheduledRun },
      create: { nextScheduledRun, intervalMonths },
    });
  }
}
