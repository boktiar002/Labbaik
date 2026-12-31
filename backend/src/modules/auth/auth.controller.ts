import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiTags,
} from '@nestjs/swagger';

import type { Response } from 'express';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

import { JwtGuard } from '../../common/guard/jwt.guard';

import { CurrentUser } from '../../common/decorators/current-user.decorator';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

const COOKIE_NAME = 'labbaik_session';

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { accessToken, user } =
      await this.auth.login(dto);

    response.cookie(
      COOKIE_NAME,
      accessToken,
      {
        ...cookieOptions(),

        maxAge: 8 * 60 * 60 * 1000,
      },
    );

    return { user };
  }

  @Post('logout')
  @HttpCode(204)
  logout(
    @Res({ passthrough: true }) response: Response,
  ) {
    response.clearCookie(
      COOKIE_NAME,
      cookieOptions(),
    );
  }

  @ApiBearerAuth()
  @ApiCookieAuth('session')
  @UseGuards(JwtGuard)
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}