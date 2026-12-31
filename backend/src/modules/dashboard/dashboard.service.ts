import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { Booking } from '../bookings/entities/booking.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Package } from '../packages/entities/package.entity';

import {
  BookingStatus,
  VisaStatus,
} from '../../common/enums';

@Injectable()
export class DashboardService {
  constructor(private db: DataSource) {}

  // Administrator dashboard statistics
  async adminStats() {
    const activeBookings = await this.db
      .getRepository(Booking)
      .countBy({
        status: BookingStatus.ACTIVE,
      });

    const seats = await this.db
      .getRepository(Package)
      .createQueryBuilder('p')
      .select(
        'COALESCE(SUM(p.totalSeats), 0)',
        'sum',
      )
      .where('p.isActive = true')
      .getRawOne<{ sum: string }>();

    const occupiedActiveSeats = await this.db
      .getRepository(Booking)
      .createQueryBuilder('b')
      .innerJoin('b.package', 'p')
      .where('p.isActive = true')
      .andWhere('b.status = :s', {
        s: BookingStatus.ACTIVE,
      })
      .getCount();

    const totalDue = await this.db
      .getRepository(Booking)
      .createQueryBuilder('b')
      .select(
        'COALESCE(SUM(b.totalAmount), 0)',
        'total',
      )
      .where('b.status = :s', {
        s: BookingStatus.ACTIVE,
      })
      .getRawOne<{ total: string }>();

    const paidAll = await this.db
      .getRepository(Payment)
      .createQueryBuilder('p')
      .innerJoin('p.booking', 'b')
      .select(
        'COALESCE(SUM(p.amount), 0)',
        'sum',
      )
      .where('b.status = :s', {
        s: BookingStatus.ACTIVE,
      })
      .getRawOne<{ sum: string }>();

    const collectedThisMonth = await this.db
      .getRepository(Payment)
      .createQueryBuilder('p')
      .select(
        'COALESCE(SUM(p.amount), 0)',
        'sum',
      )
      .where(
        "date_trunc('month', p.paidAt) = date_trunc('month', now())",
      )
      .getRawOne<{ sum: string }>();

    return {
      activeBookings,

      seatsLeft:
        Number(seats?.sum ?? 0) -
        occupiedActiveSeats,

      collectedThisMonth:
        Number(collectedThisMonth?.sum ?? 0),

      totalDue:
        Number(totalDue?.total ?? 0) -
        Number(paidAll?.sum ?? 0),
    };
  }

  // Group leader dashboard statistics
  async leaderStats(leaderId: number) {
    const myGroups = await this.db
      .getRepository(Package)
      .countBy({ leaderId });

    const base = this.db
      .getRepository(Booking)
      .createQueryBuilder('b')
      .innerJoin('b.package', 'p')
      .where('p.leaderId = :leaderId', {
        leaderId,
      })
      .andWhere('b.status = :s', {
        s: BookingStatus.ACTIVE,
      });

    const pilgrims = await base
      .clone()
      .getCount();

    const visasApproved = await base
      .clone()
      .andWhere('b.visaStatus = :v', {
        v: VisaStatus.APPROVED,
      })
      .getCount();

    return {
      myGroups,
      pilgrims,
      visasApproved,
    };
  }
}