import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { LeaseStatus } from '@prisma/client';
import { CreateLeaseDto } from './dto/create-lease.dto';
import { UpdateLeaseStatusDto } from './dto/update-lease-status.dto';
import { LeasesService } from './leases.service';

@Controller('leases')
export class LeasesController {
  constructor(private readonly leasesService: LeasesService) {}

  @Get()
  findAll(@Query('status') status?: LeaseStatus) {
    return this.leasesService.findAll(status);
  }

  @Post()
  create(@Body() dto: CreateLeaseDto) {
    return this.leasesService.create(dto);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateLeaseStatusDto) {
    return this.leasesService.updateStatus(id, dto.status);
  }
}
