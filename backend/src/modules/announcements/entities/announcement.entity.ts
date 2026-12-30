import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Package } from '../../packages/entities/package.entity';
import { User } from '../../users/entities/user.entity';

@Entity('announcements')
export class Announcement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  packageId: number;

  @ManyToOne(
    () => Package,
    (pkg) => pkg.announcements,
    { onDelete: 'CASCADE' },
  )
  package: Package;

  @Column()
  authorId: number;

  @ManyToOne(() => User)
  author: User;

  @Column()
  title: string;

  @Column('text')
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}