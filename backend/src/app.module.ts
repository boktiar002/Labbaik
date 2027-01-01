import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PostgresDatabaseProviderModule } from './providers/database/postgres/provider.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ServicesModule } from './modules/services/services.module';
import { PackagesModule } from './modules/packages/packages.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ItineraryModule } from './modules/itinerary/itinerary.module';
import { AnnouncementsModule } from './modules/announcements/announcements.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PostgresDatabaseProviderModule,

    AuthModule,
    UsersModule,
    ServicesModule,
    PackagesModule,
    BookingsModule,
    PaymentsModule,
    ItineraryModule,
    AnnouncementsModule,
    DashboardModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}