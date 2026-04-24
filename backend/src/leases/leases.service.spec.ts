import { ConflictException } from '@nestjs/common';
import { LeaseStatus } from '@prisma/client';
import { LeasesService } from './leases.service';

describe('LeasesService', () => {
  const prisma = {
    property: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    tenant: {
      findUnique: jest.fn(),
    },
    lease: {
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(async (callback: (tx: typeof prisma) => unknown) =>
      callback(prisma),
    ),
  } as any;

  let service: LeasesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LeasesService(prisma);
    prisma.property.findUnique.mockResolvedValue({ id: 'property-1' });
    prisma.tenant.findUnique.mockResolvedValue({ id: 'tenant-1' });
    prisma.lease.create.mockResolvedValue({
      id: 'lease-1',
      propertyId: 'property-1',
      tenantId: 'tenant-1',
    });
    prisma.lease.findUnique.mockResolvedValue({
      id: 'lease-1',
      propertyId: 'property-1',
      status: LeaseStatus.ACTIVE,
    });
    prisma.lease.findFirst.mockResolvedValue(null);
  });

  it('creates an active lease and updates property status', async () => {
    await service.create({
      propertyId: 'property-1',
      tenantId: 'tenant-1',
      startDate: '2026-05-01',
      endDate: '2027-04-30',
      monthlyRent: 2500,
      status: LeaseStatus.ACTIVE,
    });

    expect(prisma.lease.create).toHaveBeenCalled();
    expect(prisma.property.update).toHaveBeenCalledWith({
      where: { id: 'property-1' },
      data: { status: 'LEASED' },
    });
  });

  it('rejects a second active lease for one property', async () => {
    prisma.lease.findFirst.mockResolvedValueOnce({ id: 'existing-active' });

    await expect(
      service.create({
        propertyId: 'property-1',
        tenantId: 'tenant-1',
        startDate: '2026-05-01',
        endDate: '2027-04-30',
        monthlyRent: 2500,
        status: LeaseStatus.ACTIVE,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
