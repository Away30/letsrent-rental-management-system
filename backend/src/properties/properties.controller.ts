import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { PropertyStatus } from '@prisma/client';
import { UpdatePropertyStatusDto } from './dto/update-property-status.dto';
import { PropertiesService } from './properties.service';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Get()
  findAll(@Query('status') status?: PropertyStatus) {
    return this.propertiesService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.propertiesService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdatePropertyStatusDto) {
    return this.propertiesService.updateStatus(id, dto.status);
  }
}
