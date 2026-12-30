import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiTags,
} from '@nestjs/swagger';

import { BookingsService } from './bookings.service';

import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQueryDto } from './dto/booking-query.dto';

import { JwtGuard } from '../../common/guard/jwt.guard';
import { RolesGuard } from '../../common/guard/roles.guard';

import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

import { Role } from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@ApiTags('bookings')
@ApiBearerAuth()
@ApiCookieAuth('session')
@UseGuards(JwtGuard, RolesGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private bookings: BookingsService) {}

  @Get()
  findAll(
    @Query() query: BookingQueryDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.bookings.findAll(query, me);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() me: AuthUser,
  ) {
    return this.bookings.findOne(id, me);
  }

  @Roles(Role.ADMIN)
  @Post()
  create(
    @Body() dto: CreateBookingDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.bookings.create(dto, me);
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookingDto,
  ) {
    return this.bookings.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.bookings.remove(id);
  }
}