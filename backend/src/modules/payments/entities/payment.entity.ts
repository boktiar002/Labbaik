import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { PaymentMethod } from '../../../common/enums';
import { Booking } from '../../bookings/entities/booking.entity';
import { User } from '../../users/entities/user.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  receiptNo: string;

  @Column()
  bookingId: number;

  @ManyToOne(() => Booking, (booking) => booking.payments)
  booking: Booking;

  @Column('int')
  amount: number;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
  })
  method: PaymentMethod;

  @Column({ type: 'varchar', nullable: true })
  reference: string | null;

  @CreateDateColumn()
  paidAt: Date;

  @Column({ type: 'int', nullable: true })
  receivedById: number | null;

  @ManyToOne(() => User, { nullable: true })
  receivedBy: User | null;
}