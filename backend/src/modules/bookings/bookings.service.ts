import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { Booking } from './entities/booking.entity';
import { Package } from '../packages/entities/package.entity';
import { User } from '../users/entities/user.entity';
import { Payment } from '../payments/entities/payment.entity';

import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQueryDto } from './dto/booking-query.dto';

import { paginate } from '../../common/dto/pagination-query.dto';

import {
  BookingStatus,
  PaymentMethod,
  Role,
} from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private repo: Repository<Booking>,

    private dataSource: DataSource,
  ) {}

  // Calculate paid and outstanding amounts
  private withTotals(b: Booking) {
    const paidAmount = (b.payments ?? []).reduce(
      (sum, p) => sum + p.amount,
      0,
    );

    return {
      ...b,
      paidAmount,
      dueAmount: b.totalAmount - paidAmount,
    };
  }

  // Get bookings with pagination and filtering
  async findAll(
    {
      page,
      limit,
      search,
      status,
      packageId,
    }: BookingQueryDto,
    me: AuthUser,
  ) {
    const qb = this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.pilgrim', 'pilgrim')
      .leftJoinAndSelect('b.package', 'pkg')
      .leftJoinAndSelect('b.payments', 'pay')
      .orderBy('b.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (me.role === Role.PILGRIM) {
      qb.andWhere('b.pilgrimId = :me', {
        me: me.id,
      });
    }

    if (me.role === Role.LEADER) {
      qb.andWhere('pkg.leaderId = :me', {
        me: me.id,
      });
    }

    if (status) {
      qb.andWhere('b.status = :status', {
        status,
      });
    }

    if (packageId) {
      qb.andWhere('b.packageId = :packageId', {
        packageId,
      });
    }

    if (search) {
      qb.andWhere(
        '(b.bookingNo ILIKE :s OR pilgrim.name ILIKE :s)',
        { s: `%${search}%` },
      );
    }

    const [data, total] = await qb.getManyAndCount();

    return paginate(
      data.map((b) => this.withTotals(b)),
      total,
      page,
      limit,
    );
  }

  // Get a single booking
  async findOne(id: number, me: AuthUser) {
    const b = await this.repo.findOne({
      where: { id },

      relations: {
        pilgrim: true,
        package: true,
        payments: true,
      },

      order: {
        payments: {
          paidAt: 'ASC',
        },
      },
    });

    if (!b) {
      throw new NotFoundException('Booking not found');
    }

    if (
      me.role === Role.PILGRIM &&
      b.pilgrimId !== me.id
    ) {
      throw new ForbiddenException();
    }

    if (
      me.role === Role.LEADER &&
      b.package.leaderId !== me.id
    ) {
      throw new ForbiddenException();
    }

    return this.withTotals(b);
  }

  // Create booking and advance payment
  async create(dto: CreateBookingDto, staff: AuthUser) {
    return this.dataSource.transaction(async (manager) => {
      const pkg = await manager.findOne(Package, {
        where: {
          id: dto.packageId,
        },

        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!pkg || !pkg.isActive) {
        throw new BadRequestException(
          'Package not found or inactive',
        );
      }

      const pilgrim = await manager.findOneBy(User, {
        id: dto.pilgrimId,
        role: Role.PILGRIM,
      });

      if (!pilgrim) {
        throw new BadRequestException('Pilgrim not found');
      }

      const booked = await manager.countBy(Booking, {
        packageId: pkg.id,
        status: BookingStatus.ACTIVE,
      });

      if (booked >= pkg.totalSeats) {
        throw new ConflictException(
          'No seats left in this package',
        );
      }

      const existingBooking = await manager.existsBy(
        Booking,
        {
          packageId: pkg.id,
          pilgrimId: pilgrim.id,
          status: BookingStatus.ACTIVE,
        },
      );

      if (existingBooking) {
        throw new ConflictException(
          'Pilgrim already has an active booking',
        );
      }

      const discount = dto.discount ?? 0;

      if (discount > pkg.price) {
        throw new BadRequestException(
          'Discount is more than the package price',
        );
      }

      const totalAmount = pkg.price - discount;
      const advance = dto.advance ?? 0;

      if (advance > totalAmount) {
        throw new BadRequestException(
          'Advance is more than the total amount',
        );
      }

      if (
        advance > 0 &&
        (dto.method ?? PaymentMethod.CASH) !==
          PaymentMethod.CASH &&
        !dto.reference?.trim()
      ) {
        throw new BadRequestException(
          'Payment reference required',
        );
      }

      let booking = manager.create(Booking, {
        bookingNo: `TMP-${randomUUID()}`,
        pilgrimId: pilgrim.id,
        packageId: pkg.id,
        discount,
        totalAmount,
      });

      booking = await manager.save(booking);

      booking.bookingNo =
        `LB-${String(booking.id).padStart(4, '0')}`;

      await manager.save(booking);

      if (advance > 0) {
        const payment = await manager.save(
          manager.create(Payment, {
            receiptNo: `TMP-${randomUUID()}`,
            bookingId: booking.id,
            amount: advance,
            method: dto.method ?? PaymentMethod.CASH,
            reference: dto.reference ?? null,
            receivedById: staff.id,
          }),
        );

        payment.receiptNo =
          `RC-${String(payment.id).padStart(4, '0')}`;

        await manager.save(payment);
      }

      return booking;
    });
  }

  // Update booking information
  async update(id: number, dto: UpdateBookingDto) {
    return this.dataSource.transaction(async (manager) => {
      const b = await manager.findOne(Booking, {
        where: { id },

        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!b) {
        throw new NotFoundException('Booking not found');
      }

      if (b.status === BookingStatus.CANCELLED) {
        throw new ConflictException(
          'This booking is cancelled',
        );
      }

      if (dto.discount !== undefined) {
        const originalPrice =
          b.totalAmount + b.discount;

        const payments = await manager.findBy(Payment, {
          bookingId: id,
        });

        const paid = payments.reduce(
          (sum, p) => sum + p.amount,
          0,
        );

        if (
          dto.discount > originalPrice ||
          originalPrice - dto.discount < paid
        ) {
          throw new BadRequestException(
            'Discount exceeds unpaid balance',
          );
        }

        b.discount = dto.discount;
        b.totalAmount = originalPrice - dto.discount;
      }

      if (dto.visaStatus) {
        b.visaStatus = dto.visaStatus;
      }

      if (dto.status) {
        b.status = dto.status;
      }

      return manager.save(b);
    });
  }

  // Delete bookings without payment records
  async remove(id: number) {
    await this.dataSource.transaction(async (manager) => {
      const b = await manager.findOne(Booking, {
        where: { id },

        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!b) {
        throw new NotFoundException('Booking not found');
      }

      if (
        await manager.existsBy(Payment, {
          bookingId: id,
        })
      ) {
        throw new ConflictException(
          'This booking has payments; cancel it instead',
        );
      }

      await manager.remove(b);
    });
  }
}