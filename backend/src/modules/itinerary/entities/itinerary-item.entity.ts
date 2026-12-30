import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Package } from '../../packages/entities/package.entity';

@Entity('itinerary_items')
export class ItineraryItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  packageId: number;

  @ManyToOne(
    () => Package,
    (pkg) => pkg.itinerary,
    { onDelete: 'CASCADE' },
  )
  package: Package;

  @Column('int')
  dayNo: number;

  @Column({ type: 'date' })
  date: string;

  @Column({ length: 5 })
  time: string;

  @Column()
  title: string;

  @Column()
  location: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes: string | null;
}