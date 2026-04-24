import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LeaseStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeaseDto } from './dto/create-lease.dto';

@Injectable()
export class LeasesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(status?: LeaseStatus) {
    return this.prisma.lease.findMany({
      where: status ? { status } : undefined,
      include: {
        property: true,
        tenant: true,
      },
      orderBy: [{ startDate: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async create(dto: CreateLeaseDto) {
    await this.ensurePropertyExists(dto.propertyId);
    await this.ensureTenantExists(dto.tenantId);
    this.validateDates(dto.startDate, dto.endDate);

    if (dto.status === 'ACTIVE') {
      await this.ensureNoActiveLease(dto.propertyId);
    }

    return this.prisma.$transaction(async (tx) => {
      const lease = await tx.lease.create({
        data: {
          propertyId: dto.propertyId,
          tenantId: dto.tenantId,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          monthlyRent: dto.monthlyRent,
          status: dto.status,
        },
      });

      if (dto.status === 'ACTIVE') {
        await tx.property.update({
          where: { id: dto.propertyId },
          data: { status: 'LEASED' },
        });
      }

      return lease;
    });
  }

  async updateStatus(id: string, status: LeaseStatus) {
    const existingLease = await this.prisma.lease.findUnique({ where: { id } });
    if (!existingLease) {
      throw new NotFoundException('Lease not found');
    }

    if (status === 'ACTIVE') {
      await this.ensureNoActiveLease(
        existingLease.propertyId,
        existingLease.id,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const lease = await tx.lease.update({ where: { id }, data: { status } });
      await this.syncPropertyStatus(tx, lease.propertyId);
      return lease;
    });
  }

  private async ensurePropertyExists(propertyId: string) {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
  }

  private async ensureTenantExists(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }
  }

  private validateDates(startDate: string, endDate: string) {
    if (new Date(startDate).getTime() > new Date(endDate).getTime()) {
      throw new BadRequestException(
        'startDate must be before or equal to endDate',
      );
    }
  }

  private async ensureNoActiveLease(
    propertyId: string,
    currentLeaseId?: string,
  ) {
    const activeLease = await this.prisma.lease.findFirst({
      where: {
        propertyId,
        status: 'ACTIVE',
        ...(currentLeaseId ? { id: { not: currentLeaseId } } : {}),
      },
    });

    if (activeLease) {
      throw new ConflictException('Property already has an active lease');
    }
  }

  private async syncPropertyStatus(
    tx: Prisma.TransactionClient,
    propertyId: string,
  ) {
    const activeLease = await tx.lease.findFirst({
      where: { propertyId, status: 'ACTIVE' },
    });

    await tx.property.update({
      where: { id: propertyId },
      data: { status: activeLease ? 'LEASED' : 'AVAILABLE' },
    });
  }
}
