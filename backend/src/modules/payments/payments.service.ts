import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
  DataSource,
  EntityManager,
  Repository,
} from 'typeorm';

import { Payment } from './entities/payment.entity';
import { Booking } from '../bookings/entities/booking.entity';

import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PaymentQueryDto } from './dto/payment-query.dto';

import {
  BookingStatus,
  PaymentMethod,
  Role,
} from '../../common/enums';

import { paginate } from '../../common/dto/pagination-query.dto';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private repo: Repository<Payment>,

    @InjectRepository(Booking)
    private bookings: Repository<Booking>,

    private db: DataSource,
  ) {}

  // Lock the booking during payment transactions
  private async lockBooking(
    manager: EntityManager,
    id: number,
  ) {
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
      throw new ConflictException('Booking is cancelled');
    }

    return b;
  }

  // Calculate existing payments
  private async paidSoFar(
    manager: EntityManager,
    bookingId: number,
    exceptId?: number,
  ) {
    const payments = await manager.findBy(Payment, {
      bookingId,
    });

    return payments
      .filter((p) => p.id !== exceptId)
      .reduce((sum, p) => sum + p.amount, 0);
  }

  // Validate non-cash transaction references
  private checkReference(
    method: PaymentMethod,
    reference?: string | null,
  ) {
    if (
      method !== PaymentMethod.CASH &&
      !reference?.trim()
    ) {
      throw new BadRequestException(
        'Payment reference required',
      );
    }
  }

  // Get payments for a booking
  async findByBooking(
    { bookingId, page, limit }: PaymentQueryDto,
    me: AuthUser,
  ) {
    const booking = await this.bookings.findOneBy({
      id: bookingId,
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (
      me.role === Role.PILGRIM &&
      booking.pilgrimId !== me.id
    ) {
      throw new ForbiddenException();
    }

    const [data, total] =
      await this.repo.findAndCount({
        where: { bookingId },

        order: {
          paidAt: 'ASC',
        },

        skip: (page - 1) * limit,
        take: limit,
      });

    return paginate(data, total, page, limit);
  }

  // Get an individual payment for receipt generation
  async findOne(id: number, me: AuthUser) {
    const payment = await this.repo.findOne({
      where: { id },

      relations: {
        booking: {
          pilgrim: true,
          package: true,
        },

        receivedBy: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (
      me.role === Role.PILGRIM &&
      payment.booking.pilgrimId !== me.id
    ) {
      throw new ForbiddenException();
    }

    return payment;
  }

  // Record a new payment
  async create(
    dto: CreatePaymentDto,
    staff: AuthUser,
  ) {
    return this.db.transaction(async (manager) => {
      const b = await this.lockBooking(
        manager,
        dto.bookingId,
      );

      const due =
        b.totalAmount -
        await this.paidSoFar(manager, b.id);

      if (dto.amount > due) {
        throw new BadRequestException(
          'Amount exceeds due',
        );
      }

      this.checkReference(
        dto.method,
        dto.reference,
      );

      const payment = await manager.save(
        manager.create(Payment, {
          ...dto,
          reference: dto.reference ?? null,
          receiptNo: 'TMP-' + randomUUID(),
          receivedById: staff.id,
        }),
      );

      payment.receiptNo =
        'RC-' + String(payment.id).padStart(4, '0');

      return manager.save(payment);
    });
  }

  // Update an existing payment
  async update(
    id: number,
    dto: UpdatePaymentDto,
  ) {
    return this.db.transaction(async (manager) => {
      const first = await manager.findOneBy(Payment, {
        id,
      });

      if (!first) {
        throw new NotFoundException(
          'Payment not found',
        );
      }

      const b = await this.lockBooking(
        manager,
        first.bookingId,
      );

      const p = await manager.findOneBy(Payment, {
        id,
      });

      if (!p) {
        throw new NotFoundException(
          'Payment not found',
        );
      }

      const amount = dto.amount ?? p.amount;

      const due =
        b.totalAmount -
        await this.paidSoFar(manager, b.id, id);

      if (amount > due) {
        throw new BadRequestException(
          'Amount exceeds due',
        );
      }

      this.checkReference(
        dto.method ?? p.method,
        dto.reference === undefined
          ? p.reference
          : dto.reference,
      );

      Object.assign(p, dto);

      return manager.save(p);
    });
  }

  // Delete a payment
  async remove(id: number) {
    await this.db.transaction(async (manager) => {
      const first = await manager.findOneBy(Payment, {
        id,
      });

      if (!first) {
        throw new NotFoundException(
          'Payment not found',
        );
      }

      await this.lockBooking(
        manager,
        first.bookingId,
      );

      const p = await manager.findOneBy(Payment, {
        id,
      });

      if (!p) {
        throw new NotFoundException(
          'Payment not found',
        );
      }

      await manager.remove(p);
    });
  }
}