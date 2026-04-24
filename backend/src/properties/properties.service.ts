import { Injectable, NotFoundException } from '@nestjs/common';
import { PropertyStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(status?: PropertyStatus) {
    return this.prisma.property.findMany({
      where: status ? { status } : undefined,
      include: {
        leases: {
          where: { status: 'ACTIVE' },
          include: { tenant: true },
          take: 1,
          orderBy: { startDate: 'desc' },
        },
      },
      orderBy: [{ status: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(id: string) {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: {
        leases: {
          include: { tenant: true },
          orderBy: { startDate: 'desc' },
        },
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const activeLease =
      property.leases.find((lease) => lease.status === 'ACTIVE') ?? null;

    return {
      ...property,
      activeLease,
      leaseHistory: property.leases,
    };
  }

  async updateStatus(id: string, status: PropertyStatus) {
    await this.findOne(id);

    return this.prisma.property.update({
      where: { id },
      data: { status },
    });
  }
}
