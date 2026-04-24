import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { PropertiesModule } from './properties/properties.module';
import { TenantsModule } from './tenants/tenants.module';
import { LeasesModule } from './leases/leases.module';

@Module({
  imports: [PrismaModule, PropertiesModule, TenantsModule, LeasesModule],
  controllers: [HealthController],
})
export class AppModule {}
