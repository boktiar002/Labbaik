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

import { PackagesService } from './packages.service';

import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { PackageQueryDto } from './dto/package-query.dto';

import { JwtGuard } from '../../common/guard/jwt.guard';
import { RolesGuard } from '../../common/guard/roles.guard';

import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

import { Role } from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@ApiTags('packages')
@ApiBearerAuth()
@ApiCookieAuth('session')
@UseGuards(JwtGuard, RolesGuard)
@Controller('packages')
export class PackagesController {
  constructor(
    private readonly packages: PackagesService,
  ) {}

  @Get()
  findAll(
    @Query() query: PackageQueryDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.packages.findAll(query, me);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() me: AuthUser,
  ) {
    return this.packages.findOne(id, me);
  }

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreatePackageDto) {
    return this.packages.create(dto);
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePackageDto,
  ) {
    return this.packages.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.packages.remove(id);
  }
}