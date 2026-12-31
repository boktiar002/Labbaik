import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ItineraryItem } from './entities/itinerary-item.entity';
import { Package } from '../packages/entities/package.entity';
import { Booking } from '../bookings/entities/booking.entity';

import { ItineraryController } from './itinerary.controller';
import { ItineraryService } from './itinerary.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ItineraryItem,
      Package,
      Booking,
    ]),
  ],

  controllers: [ItineraryController],

  providers: [ItineraryService],
})
export class ItineraryModule {}