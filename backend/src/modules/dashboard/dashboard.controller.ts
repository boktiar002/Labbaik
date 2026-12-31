import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiTags,
} from '@nestjs/swagger';

import { DashboardService } from './dashboard.service';

import { JwtGuard } from '../../common/guard/jwt.guard';
import { RolesGuard } from '../../common/guard/roles.guard';

import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

import { Role } from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@ApiTags('dashboard')
@ApiBearerAuth()
@ApiCookieAuth('session')
@UseGuards(JwtGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(
    private dashboard: DashboardService,
  ) {}

  @Roles(Role.ADMIN)
  @Get('stats')
  stats() {
    return this.dashboard.adminStats();
  }

  @Roles(Role.LEADER)
  @Get('leader')
  leader(
    @CurrentUser() me: AuthUser,
  ) {
    return this.dashboard.leaderStats(me.id);
  }
}