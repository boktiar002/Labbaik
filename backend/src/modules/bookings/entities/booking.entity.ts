import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import {
  BookingStatus,
  VisaStatus,
} from '../../../common/enums';

import { User } from '../../users/entities/user.entity';
import { Package } from '../../packages/entities/package.entity';
import { Payment } from '../../payments/entities/payment.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  bookingNo: string;

  @Column()
  pilgrimId: number;

  @ManyToOne(() => User, (user) => user.bookings)
  pilgrim: User;

  @Column()
  packageId: number;

  @ManyToOne(() => Package, (pkg) => pkg.bookings)
  package: Package;

  @Column('int', { default: 0 })
  discount: number;

  @Column('int')
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: VisaStatus,
    default: VisaStatus.NOT_APPLIED,
  })
  visaStatus: VisaStatus;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.ACTIVE,
  })
  status: BookingStatus;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Payment, (payment) => payment.booking)
  payments: Payment[];
}