import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Announcement } from './entities/announcement.entity';
import { Package } from '../packages/entities/package.entity';
import { Booking } from '../bookings/entities/booking.entity';

import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { AnnouncementQueryDto } from './dto/announcement-query.dto';

import {
  BookingStatus,
  Role,
} from '../../common/enums';

import { paginate } from '../../common/dto/pagination-query.dto';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@Injectable()
export class AnnouncementsService {
  constructor(
    @InjectRepository(Announcement)
    private repo: Repository<Announcement>,

    @InjectRepository(Package)
    private packages: Repository<Package>,

    @InjectRepository(Booking)
    private bookings: Repository<Booking>,
  ) {}

  // Verify assigned group leader
  private async mustLead(
    packageId: number,
    me: AuthUser,
  ) {
    const pkg = await this.packages.findOneBy({
      id: packageId,
    });

    if (!pkg) {
      throw new NotFoundException('Package not found');
    }

    if (pkg.leaderId !== me.id) {
      throw new ForbiddenException('Not your package');
    }
  }

  // Get package announcements
  async findByPackage(
    { packageId, page, limit }: AnnouncementQueryDto,
    me: AuthUser,
  ) {
    if (me.role === Role.LEADER) {
      await this.mustLead(packageId, me);
    }

    if (me.role === Role.PILGRIM) {
      const booked = await this.bookings.existsBy({
        packageId,
        pilgrimId: me.id,
        status: BookingStatus.ACTIVE,
      });

      if (!booked) {
        throw new ForbiddenException(
          'You have no booking in this package',
        );
      }
    }

    const [data, total] =
      await this.repo.findAndCount({
        where: { packageId },

        relations: {
          author: true,
        },

        order: {
          createdAt: 'DESC',
        },

        skip: (page - 1) * limit,
        take: limit,
      });

    return paginate(
      data.map((a) => ({
        ...a,

        author: a.author
          ? {
              id: a.author.id,
              name: a.author.name,
            }
          : null,
      })),
      total,
      page,
      limit,
    );
  }

  // Create an announcement
  async create(
    dto: CreateAnnouncementDto,
    me: AuthUser,
  ) {
    await this.mustLead(dto.packageId, me);

    return this.repo.save(
      this.repo.create({
        ...dto,
        authorId: me.id,
      }),
    );
  }

  // Verify announcement ownership
  private async findMine(
    id: number,
    me: AuthUser,
  ) {
    const a = await this.repo.findOneBy({ id });

    if (!a) {
      throw new NotFoundException(
        'Announcement not found',
      );
    }

    await this.mustLead(a.packageId, me);

    if (a.authorId !== me.id) {
      throw new ForbiddenException(
        'Not your announcement',
      );
    }

    return a;
  }

  // Update an announcement
  async update(
    id: number,
    dto: UpdateAnnouncementDto,
    me: AuthUser,
  ) {
    const a = await this.findMine(id, me);

    Object.assign(a, dto);

    return this.repo.save(a);
  }

  // Delete an announcement
  async remove(
    id: number,
    me: AuthUser,
  ) {
    await this.repo.remove(
      await this.findMine(id, me),
    );
  }
}