import { LeaseStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateLeaseStatusDto {
  @IsEnum(LeaseStatus)
  status!: LeaseStatus;
}
