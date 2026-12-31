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

import { AnnouncementsService } from './announcements.service';

import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { AnnouncementQueryDto } from './dto/announcement-query.dto';

import { JwtGuard } from '../../common/guard/jwt.guard';
import { RolesGuard } from '../../common/guard/roles.guard';

import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

import { Role } from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@ApiTags('announcements')
@ApiBearerAuth()
@ApiCookieAuth('session')
@UseGuards(JwtGuard, RolesGuard)
@Controller('announcements')
export class AnnouncementsController {
  constructor(
    private announcements: AnnouncementsService,
  ) {}

  @Get()
  findByPackage(
    @Query() query: AnnouncementQueryDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.announcements.findByPackage(query, me);
  }

  @Roles(Role.LEADER)
  @Post()
  create(
    @Body() dto: CreateAnnouncementDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.announcements.create(dto, me);
  }

  @Roles(Role.LEADER)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAnnouncementDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.announcements.update(id, dto, me);
  }

  @Roles(Role.LEADER)
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() me: AuthUser,
  ) {
    return this.announcements.remove(id, me);
  }
}