import prisma from '../utils/prisma';

export class AuditLogRepository {
  async create(action: string, performedBy: string, details?: object) {
    return prisma.auditLog.create({
      data: {
        action,
        performedBy,
        details: details ? JSON.stringify(details) : null,
      },
    });
  }

  async findAll(skip: number, limit: number) {
    const [data, total] = await Promise.all([
      prisma.auditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.auditLog.count(),
    ]);

    return { data, total };
  }
}
