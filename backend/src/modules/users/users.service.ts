import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { Package } from '../packages/entities/package.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Announcement } from '../announcements/entities/announcement.entity';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UserQueryDto } from './dto/user-query.dto';

import { paginate } from '../../common/dto/pagination-query.dto';
import { Role } from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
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

  async findAll({
    page,
    limit,
    search,
    role,
  }: UserQueryDto) {
    const qb = this.repo
      .createQueryBuilder('u')
      .orderBy('u.name', 'ASC')
      .addOrderBy('u.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    if (role) {
      qb.andWhere('u.role = :role', { role });
    }

    if (search?.trim()) {
      qb.andWhere(
        new Brackets((where) => {
          where
            .where('u.name ILIKE :search')
            .orWhere('u.email ILIKE :search')
            .orWhere('u.phone ILIKE :search');
        }),
        {
          search: `%${search.trim()}%`,
        },
      );
    }

    const [data, total] = await qb.getManyAndCount();

    return paginate(
      data.map((user) => this.toProfile(user)),
      total,
      page,
      limit,
    );
  }

  private async getUser(id: number, me: AuthUser) {
    if (me.role !== Role.ADMIN && me.id !== id) {
      throw new ForbiddenException(
        'You cannot access this user',
      );
    }

    const user = await this.repo.findOneBy({ id });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findOne(id: number, me: AuthUser) {
    const user = await this.getUser(id, me);

    return this.toProfile(user);
  }

  async create(dto: CreateUserDto) {
    if (
      dto.role !== Role.LEADER &&
      dto.role !== Role.PILGRIM
    ) {
      throw new ForbiddenException(
        'Invalid account role',
      );
    }

    const email = dto.email.trim().toLowerCase();
    const name = dto.name.trim();

    if (name.length < 2) {
      throw new BadRequestException(
        'Name must contain at least 2 characters',
      );
    }

    const existing = await this.repo.findOneBy({
      email,
    });

    if (existing) {
      throw new ConflictException(
        'This email is already registered',
      );
    }

    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password exceeds 72 UTF-8 bytes',
      );
    }

    const user = this.repo.create({
      name,
      email,
      phone: dto.phone,
      role: dto.role,
      gender: dto.gender ?? null,
      dateOfBirth: dto.dateOfBirth ?? null,
      passportNo: dto.passportNo ?? null,
      passwordHash: await bcrypt.hash(dto.password, 12),
    });

    const saved = await this.repo.save(user);

    return this.toProfile(saved);
  }

  async update(
    id: number,
    dto: UpdateUserDto,
    me: AuthUser,
  ) {
    const user = await this.getUser(id, me);

    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();

      const existing = await this.repo.findOneBy({
        email,
      });

      if (existing && existing.id !== id) {
        throw new ConflictException(
          'This email is already registered',
        );
      }

      user.email = email;
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();

      if (name.length < 2) {
        throw new BadRequestException(
          'Name must contain at least 2 characters',
        );
      }

      user.name = name;
    }

    if (dto.phone !== undefined) {
      user.phone = dto.phone;
    }

    if (dto.gender !== undefined) {
      user.gender = dto.gender;
    }

    if (dto.dateOfBirth !== undefined) {
      user.dateOfBirth = dto.dateOfBirth;
    }

    if (dto.passportNo !== undefined) {
      user.passportNo = dto.passportNo;
    }

    const saved = await this.repo.save(user);

    return this.toProfile(saved);
  }

  async changePassword(
    me: AuthUser,
    dto: ChangePasswordDto,
  ) {
    if (
      Buffer.byteLength(dto.currentPassword, 'utf8') > 72 ||
      Buffer.byteLength(dto.newPassword, 'utf8') > 72
    ) {
      throw new BadRequestException(
        'Password exceeds 72 UTF-8 bytes',
      );
    }

    const user = await this.repo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.id = :id', { id: me.id })
      .getOne();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const valid = await bcrypt.compare(
      dto.currentPassword,
      user.passwordHash,
    );

    if (!valid) {
      throw new BadRequestException(
        'Current password is incorrect',
      );
    }

    user.passwordHash = await bcrypt.hash(
      dto.newPassword,
      12,
    );

    await this.repo.save(user);

    return {
      message: 'Password changed successfully',
    };
  }

  async remove(id: number) {
    await this.repo.manager.transaction(
      async (manager) => {
        const user = await manager.findOne(User, {
          where: { id },
          lock: {
            mode: 'pessimistic_write',
          },
        });

        if (!user) {
          throw new NotFoundException(
            'User not found',
          );
        }

        if (user.role === Role.ADMIN) {
          throw new ForbiddenException(
            'Administrator accounts cannot be deleted',
          );
        }

        const bookings = await manager.countBy(
          Booking,
          { pilgrimId: id },
        );

        const packages = await manager.countBy(
          Package,
          { leaderId: id },
        );

        const payments = await manager.countBy(
          Payment,
          { receivedById: id },
        );

        const announcements = await manager.countBy(
          Announcement,
          { authorId: id },
        );

        if (
          bookings > 0 ||
          packages > 0 ||
          payments > 0 ||
          announcements > 0
        ) {
          throw new ConflictException(
            'This user has associated records and cannot be deleted',
          );
        }

        await manager.delete(User, id);
      },
    );
  }
}