import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ItineraryItem } from './entities/itinerary-item.entity';
import { Package } from '../packages/entities/package.entity';
import { Booking } from '../bookings/entities/booking.entity';

import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';
import { UpdateItineraryItemDto } from './dto/update-itinerary-item.dto';
import { ItineraryQueryDto } from './dto/itinerary-query.dto';

import {
  BookingStatus,
  Role,
} from '../../common/enums';

import { paginate } from '../../common/dto/pagination-query.dto';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@Injectable()
export class ItineraryService {
  constructor(
    @InjectRepository(ItineraryItem)
    private repo: Repository<ItineraryItem>,

    @InjectRepository(Package)
    private packages: Repository<Package>,

    @InjectRepository(Booking)
    private bookings: Repository<Booking>,
  ) {}

  // Check permission to view a package schedule
  private async canRead(
    packageId: number,
    me: AuthUser,
  ) {
    if (me.role === Role.ADMIN) {
      return;
    }

    if (me.role === Role.LEADER) {
      return this.mustLead(packageId, me);
    }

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

  // Check permission to manage a package schedule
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

    if (
      me.role !== Role.ADMIN &&
      pkg.leaderId !== me.id
    ) {
      throw new ForbiddenException('Not your package');
    }

    return pkg;
  }

  // Get itinerary items with pagination
  async findByPackage(
    { packageId, page, limit }: ItineraryQueryDto,
    me: AuthUser,
  ) {
    await this.canRead(packageId, me);

    const [data, total] =
      await this.repo.findAndCount({
        where: { packageId },

        order: {
          dayNo: 'ASC',
          time: 'ASC',
        },

        skip: (page - 1) * limit,
        take: limit,
      });

    return paginate(data, total, page, limit);
  }

  // Create a schedule item
  async create(
    dto: CreateItineraryItemDto,
    me: AuthUser,
  ) {
    const pkg = await this.mustLead(
      dto.packageId,
      me,
    );

    if (
      dto.date < pkg.departureDate ||
      dto.date > pkg.returnDate
    ) {
      throw new BadRequestException(
        'Date must be between the package departure and return dates',
      );
    }

    return this.repo.save(
      this.repo.create(dto),
    );
  }

  // Update a schedule item
  async update(
    id: number,
    dto: UpdateItineraryItemDto,
    me: AuthUser,
  ) {
    const item = await this.repo.findOneBy({ id });

    if (!item) {
      throw new NotFoundException(
        'Schedule item not found',
      );
    }

    const pkg = await this.mustLead(
      item.packageId,
      me,
    );

    const date = dto.date ?? item.date;

    if (
      date < pkg.departureDate ||
      date > pkg.returnDate
    ) {
      throw new BadRequestException(
        'Date outside package dates',
      );
    }

    Object.assign(item, dto);

    return this.repo.save(item);
  }

  // Delete a schedule item
  async remove(
    id: number,
    me: AuthUser,
  ) {
    const item = await this.repo.findOneBy({ id });

    if (!item) {
      throw new NotFoundException(
        'Schedule item not found',
      );
    }

    await this.mustLead(item.packageId, me);

    await this.repo.remove(item);
  }
}