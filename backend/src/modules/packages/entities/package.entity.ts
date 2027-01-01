import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { PackageType } from '../../../common/enums';

import { User } from '../../users/entities/user.entity';
import { Service } from '../../services/entities/service.entity';
import { Booking } from '../../bookings/entities/booking.entity';
import { ItineraryItem } from '../../itinerary/entities/itinerary-item.entity';
import { Announcement } from '../../announcements/entities/announcement.entity';

@Entity('packages')
export class Package {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: PackageType,
  })
  type: PackageType;

  @Column('int')
  price: number;

  @Column({ type: 'date' })
  departureDate: string;

  @Column({ type: 'date' })
  returnDate: string;

  @Column('int')
  totalSeats: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({
    type: 'int',
    nullable: true,
  })
  leaderId: number | null;

  @ManyToOne(
    () => User,
    (user) => user.ledPackages,
    {
      nullable: true,
      onDelete: 'SET NULL',
    },
  )
  leader: User | null;

  @ManyToMany(
    () => Service,
    (service) => service.packages,
  )
  @JoinTable({ name: 'package_services' })
  services: Service[];

  @OneToMany(
    () => Booking,
    (booking) => booking.package,
  )
  bookings: Booking[];

  @OneToMany(
    () => ItineraryItem,
    (item) => item.package,
  )
  itinerary: ItineraryItem[];

  @OneToMany(
    () => Announcement,
    (announcement) => announcement.package,
  )
  announcements: Announcement[];
}