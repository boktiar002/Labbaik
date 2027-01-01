import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Role } from '../../../common/enums';

import { Package } from '../../packages/entities/package.entity';
import { Booking } from '../../bookings/entities/booking.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  phone: string;

  @Column({ select: false })
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.PILGRIM,
  })
  role: Role;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  gender: string | null;

  @Column({
    type: 'date',
    nullable: true,
  })
  dateOfBirth: string | null;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  passportNo: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(
    () => Package,
    (pkg) => pkg.leader,
  )
  ledPackages: Package[];

  @OneToMany(
    () => Booking,
    (booking) => booking.pilgrim,
  )
  bookings: Booking[];
}