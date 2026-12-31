import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PostgresDatabaseProviderModule } from './providers/database/postgres/provider.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PostgresDatabaseProviderModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}