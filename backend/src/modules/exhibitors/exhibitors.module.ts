import { Module } from '@nestjs/common';
import { ExhibitorsController } from './exhibitors/exhibitors.controller.js';
import { ExhibitorsService } from './exhibitors/exhibitors.service.js';
import { ZonesController } from './zones/zones.controller.js';
import { ZonesService } from './zones/zones.service.js';
import { BoothsController } from './booths/booths.controller.js';
import { BoothsService } from './booths/booths.service.js';
import { AllocationsController } from './allocations/allocations.controller.js';
import { AllocationsService } from './allocations/allocations.service.js';

@Module({
  controllers: [
    ExhibitorsController,
    ZonesController,
    BoothsController,
    AllocationsController,
  ],
  providers: [
    ExhibitorsService,
    ZonesService,
    BoothsService,
    AllocationsService,
  ],
  exports: [
    ExhibitorsService,
    ZonesService,
    BoothsService,
    AllocationsService,
  ],
})
export class ExhibitorsModule {}
