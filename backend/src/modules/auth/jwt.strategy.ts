import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';

import {
  ExtractJwt,
  Strategy,
} from 'passport-jwt';

import { Repository } from 'typeorm';

import type { Request } from 'express';

import { User } from '../users/entities/user.entity';
import { Role } from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

type JwtPayload = {
  sub: number;
  email: string;
  role: Role;
  name: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(
  Strategy,
  'jwt',
) {
  constructor(
    config: ConfigService,

    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {
    const secret = config.getOrThrow<string>(
      'JWT_BEARER_SECRET',
    );

    if (
      secret.length < 32 ||
      secret.startsWith('replace-with-')
    ) {
      throw new Error(
        'Configure a strong JWT_BEARER_SECRET',
      );
    }

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          const token =
            request?.cookies?.labbaik_session;

          return typeof token === 'string'
            ? token
            : null;
        },

        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),

      ignoreExpiration: false,

      algorithms: ['HS256'],

      secretOrKey: secret,
    });
  }

  async validate(
    payload: JwtPayload,
  ): Promise<AuthUser> {
    if (
      !Number.isSafeInteger(payload.sub) ||
      payload.sub <= 0
    ) {
      throw new UnauthorizedException(
        'Invalid authentication token',
      );
    }

    const user = await this.users.findOneBy({
      id: payload.sub,
    });

    if (!user || user.role !== payload.role) {
      throw new UnauthorizedException(
        'Invalid authentication session',
      );
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };
  }
}