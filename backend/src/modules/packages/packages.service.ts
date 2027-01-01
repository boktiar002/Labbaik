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
  In,
  Repository,
  EntityManager,
} from 'typeorm';

import { Package } from './entities/package.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { Service } from '../services/entities/service.entity';
import { User } from '../users/entities/user.entity';

import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { PackageQueryDto } from './dto/package-query.dto';

import { paginate } from '../../common/dto/pagination-query.dto';

import {
  BookingStatus,
  Role,
} from '../../common/enums';

import type { AuthUser } from '../../common/interfaces/auth-user.interface';

@Injectable()
export class PackagesService {
  constructor(
    @InjectRepository(Package)
    private readonly repo: Repository<Package>,

    private readonly db: DataSource,
  ) {}

  private withSeats() {
    return this.repo
      .createQueryBuilder('p')
      .leftJoin('p.leader', 'leader')
      .addSelect(['leader.id', 'leader.name'])
      .loadRelationCountAndMap(
        'p.bookedSeats',
        'p.bookings',
        'b',
        (qb) =>
          qb.andWhere('b.status = :active', {
            active: BookingStatus.ACTIVE,
          }),
      );
  }

  private addSeatsLeft(pkg: Package) {
    const bookedSeats =
      (pkg as Package & { bookedSeats?: number })
        .bookedSeats ?? 0;

    return {
      ...pkg,

      leader: pkg.leader
        ? {
            id: pkg.leader.id,
            name: pkg.leader.name,
          }
        : null,

      bookedSeats,
      seatsLeft: pkg.totalSeats - bookedSeats,
    };
  }

  private async getDetail(id: number) {
    const pkg = await this.withSeats()
      .leftJoinAndSelect('p.services', 'service')
      .where('p.id = :id', { id })
      .getOne();

    if (!pkg) {
      throw new NotFoundException('Package not found');
    }

    return pkg;
  }

  async findAll(
    { page, limit, search, type }: PackageQueryDto,
    me: AuthUser,
  ) {
    const qb = this.withSeats()
      .orderBy('p.departureDate', 'ASC')
      .addOrderBy('p.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    if (search?.trim()) {
      qb.andWhere(
        '(p.name ILIKE :search OR p.code ILIKE :search)',
        {
          search: `%${search.trim()}%`,
        },
      );
    }

    if (type) {
      qb.andWhere('p.type = :type', { type });
    }

    if (me.role === Role.LEADER) {
      qb.andWhere('p.leaderId = :leaderId', {
        leaderId: me.id,
      });
    }

    const [data, total] = await qb.getManyAndCount();

    return paginate(
      data.map((pkg) => this.addSeatsLeft(pkg)),
      total,
      page,
      limit,
    );
  }

  async findOne(id: number, me: AuthUser) {
    const pkg = await this.getDetail(id);

    if (
      me.role === Role.LEADER &&
      pkg.leaderId !== me.id
    ) {
      throw new ForbiddenException(
        'This package is not assigned to you',
      );
    }

    return this.addSeatsLeft(pkg);
  }

  private validateDates(
    departureDate: string,
    returnDate: string,
  ) {
    if (returnDate <= departureDate) {
      throw new BadRequestException(
        'Return date must be after departure date',
      );
    }
  }

  private normalizeName(name: string) {
    const value = name.trim();

    if (value.length < 3) {
      throw new BadRequestException(
        'Package name must contain at least 3 characters',
      );
    }

    return value;
  }

  private async validateLeader(
    manager: EntityManager,
    leaderId?: number | null,
  ) {
    if (leaderId === undefined || leaderId === null) {
      return;
    }

    const leader = await manager.findOneBy(User, {
      id: leaderId,
      role: Role.LEADER,
    });

    if (!leader) {
      throw new BadRequestException(
        'Selected user must be a group leader',
      );
    }
  }

  private async getServices(
    manager: EntityManager,
    serviceIds: number[],
  ) {
    const services = await manager.findBy(Service, {
      id: In(serviceIds),
    });

    if (services.length !== new Set(serviceIds).size) {
      throw new BadRequestException(
        'One or more service IDs are invalid',
      );
    }

    return services;
  }

  async create(dto: CreatePackageDto) {
    const saved = await this.db.transaction(
      async (manager) => {
        this.validateDates(
          dto.departureDate,
          dto.returnDate,
        );

        await this.validateLeader(
          manager,
          dto.leaderId,
        );

        const existing = await manager.findOneBy(
          Package,
          { code: dto.code },
        );

        if (existing) {
          throw new ConflictException(
            'Package code already exists',
          );
        }

        const services = await this.getServices(
          manager,
          dto.serviceIds,
        );

        const pkg = manager.create(Package, {
          code: dto.code,
          name: this.normalizeName(dto.name),
          type: dto.type,
          price: dto.price,
          departureDate: dto.departureDate,
          returnDate: dto.returnDate,
          totalSeats: dto.totalSeats,
          isActive: dto.isActive ?? true,
          leaderId: dto.leaderId ?? null,
          services,
        });

        return manager.save(pkg);
      },
    );

    return this.addSeatsLeft(
      await this.getDetail(saved.id),
    );
  }

  async update(
    id: number,
    dto: UpdatePackageDto,
  ) {
    await this.db.transaction(async (manager) => {
      const pkg = await manager.findOne(Package, {
        where: { id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!pkg) {
        throw new NotFoundException(
          'Package not found',
        );
      }

      this.validateDates(
        dto.departureDate ?? pkg.departureDate,
        dto.returnDate ?? pkg.returnDate,
      );

      await this.validateLeader(
        manager,
        dto.leaderId,
      );

      if (dto.code !== undefined) {
        const existing = await manager.findOneBy(
          Package,
          { code: dto.code },
        );

        if (existing && existing.id !== id) {
          throw new ConflictException(
            'Package code already exists',
          );
        }

        pkg.code = dto.code;
      }

      if (dto.totalSeats !== undefined) {
        const activeBookings = await manager.countBy(
          Booking,
          {
            packageId: id,
            status: BookingStatus.ACTIVE,
          },
        );

        if (dto.totalSeats < activeBookings) {
          throw new ConflictException(
            'Capacity cannot be below active bookings',
          );
        }

        pkg.totalSeats = dto.totalSeats;
      }

      if (dto.name !== undefined) {
        pkg.name = this.normalizeName(dto.name);
      }

      if (dto.type !== undefined) {
        pkg.type = dto.type;
      }

      if (dto.price !== undefined) {
        pkg.price = dto.price;
      }

      if (dto.departureDate !== undefined) {
        pkg.departureDate = dto.departureDate;
      }

      if (dto.returnDate !== undefined) {
        pkg.returnDate = dto.returnDate;
      }

      if (dto.isActive !== undefined) {
        pkg.isActive = dto.isActive;
      }

      if (dto.leaderId !== undefined) {
        pkg.leaderId = dto.leaderId;
      }

      if (dto.serviceIds !== undefined) {
        pkg.services = await this.getServices(
          manager,
          dto.serviceIds,
        );
      }

      await manager.save(pkg);
    });

    return this.addSeatsLeft(
      await this.getDetail(id),
    );
  }

  async remove(id: number) {
    await this.db.transaction(async (manager) => {
      const pkg = await manager.findOne(Package, {
        where: { id },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!pkg) {
        throw new NotFoundException(
          'Package not found',
        );
      }

      const bookings = await manager.countBy(
        Booking,
        {
          packageId: id,
        },
      );

      if (bookings > 0) {
        throw new ConflictException(
          'This package has bookings. Set it to inactive instead.',
        );
      }

      await manager.remove(pkg);
    });
  }
}