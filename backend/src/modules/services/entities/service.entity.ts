import {
  Column,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Package } from '../../packages/entities/package.entity';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  description: string | null;

  @ManyToMany(
    () => Package,
    (pkg) => pkg.services,
  )
  packages: Package[];
}