import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Announcement } from './entities/announcement.entity';
import { Package } from '../packages/entities/package.entity';
import { Booking } from '../bookings/entities/booking.entity';

import { AnnouncementsController } from './announcements.controller';
import { AnnouncementsService } from './announcements.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Announcement,
      Package,
      Booking,
    ]),
  ],

  controllers: [AnnouncementsController],

  providers: [AnnouncementsService],
})
export class AnnouncementsModule {}