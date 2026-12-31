import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PostgresDatabaseProviderModule } from './providers/database/postgres/provider.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ServicesModule } from './modules/services/services.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PostgresDatabaseProviderModule,

    AuthModule,
    UsersModule,
    ServicesModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}