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

import { ItineraryService } from './itinerary.service';

import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';
import { UpdateItineraryItemDto } from './dto/update-itinerary-item.dto';
import { ItineraryQueryDto } from './dto/itinerary-query.dto';

import { JwtGuard } from '../../common/guard/jwt.guard';
import { RolesGuard } from '../../common/guard/roles.guard';

import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

import { Role } from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@ApiTags('itinerary')
@ApiBearerAuth()
@ApiCookieAuth('session')
@UseGuards(JwtGuard, RolesGuard)
@Controller('itinerary')
export class ItineraryController {
  constructor(
    private itinerary: ItineraryService,
  ) {}

  @Get()
  findByPackage(
    @Query() query: ItineraryQueryDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.itinerary.findByPackage(query, me);
  }

  @Roles(Role.LEADER, Role.ADMIN)
  @Post()
  create(
    @Body() dto: CreateItineraryItemDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.itinerary.create(dto, me);
  }

  @Roles(Role.LEADER, Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateItineraryItemDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.itinerary.update(id, dto, me);
  }

  @Roles(Role.LEADER, Role.ADMIN)
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() me: AuthUser,
  ) {
    return this.itinerary.remove(id, me);
  }
}