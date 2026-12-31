import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';

import { User } from '../users/entities/user.entity';
import { Role } from '../../common/enums';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,

    private readonly jwt: JwtService,
  ) {}

  private toProfile(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth,
      passportNo: user.passportNo,
      createdAt: user.createdAt,
    };
  }

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const name = dto.name.trim();

    if (name.length < 2) {
      throw new BadRequestException(
        'Enter a valid name',
      );
    }

    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password exceeds 72 UTF-8 bytes',
      );
    }

    const existingUser = await this.users.findOneBy({
      email,
    });

    if (existingUser) {
      throw new ConflictException(
        'This email is already registered',
      );
    }

    const passwordHash = await bcrypt.hash(
      dto.password,
      12,
    );

    const user = this.users.create({
      name,
      email,
      phone: dto.phone,
      passwordHash,
      role: Role.PILGRIM,

      gender: dto.gender ?? null,

      dateOfBirth: dto.dateOfBirth ?? null,

      passportNo: dto.passportNo?.trim() || null,
    });

    const saved = await this.users.save(user);

    return this.toProfile(saved);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email })
      .getOne();

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const accessToken =
      await this.jwt.signAsync(payload);

    return {
      accessToken,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async me(id: number) {
    const user = await this.users.findOneBy({
      id,
    });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    return this.toProfile(user);
  }
}