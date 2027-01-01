import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

import { Service } from './entities/service.entity';

import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

import {
  PaginationQueryDto,
  paginate,
} from '../../common/dto/pagination-query.dto';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly repo: Repository<Service>,
  ) {}

  async findAll({
    page,
    limit,
    search,
  }: PaginationQueryDto) {
    const [data, total] = await this.repo.findAndCount({
      where: search?.trim()
        ? {
            name: ILike(`%${search.trim()}%`),
          }
        : {},

      order: {
        name: 'ASC',
        id: 'ASC',
      },

      skip: (page - 1) * limit,
      take: limit,
    });

    return paginate(data, total, page, limit);
  }

  async findOne(id: number) {
    const service = await this.repo.findOneBy({ id });

    if (!service) {
      throw new NotFoundException(
        'Service not found',
      );
    }

    return service;
  }

  async create(dto: CreateServiceDto) {
    const name = dto.name.trim();

    if (name.length < 2) {
      throw new BadRequestException(
        'Service name must contain at least 2 characters',
      );
    }

    const existing = await this.repo.findOneBy({
      name,
    });

    if (existing) {
      throw new ConflictException(
        'A service with this name already exists',
      );
    }

    const service = this.repo.create({
      name,
      description: dto.description ?? null,
    });

    return this.repo.save(service);
  }

  async update(
    id: number,
    dto: UpdateServiceDto,
  ) {
    const service = await this.findOne(id);

    if (dto.name !== undefined) {
      const name = dto.name.trim();

      if (name.length < 2) {
        throw new BadRequestException(
          'Service name must contain at least 2 characters',
        );
      }

      const existing = await this.repo.findOneBy({
        name,
      });

      if (existing && existing.id !== id) {
        throw new ConflictException(
          'A service with this name already exists',
        );
      }

      service.name = name;
    }

    if (dto.description !== undefined) {
      service.description = dto.description;
    }

    return this.repo.save(service);
  }

  async remove(id: number) {
    await this.repo.manager.transaction(
      async (manager) => {
        const service = await manager.findOne(
          Service,
          {
            where: { id },
            lock: {
              mode: 'pessimistic_write',
            },
          },
        );

        if (!service) {
          throw new NotFoundException(
            'Service not found',
          );
        }

        const assigned = await manager
          .createQueryBuilder(Service, 's')
          .innerJoin('s.packages', 'p')
          .where('s.id = :id', { id })
          .getCount();

        if (assigned > 0) {
          throw new ConflictException(
            'This service is assigned to a package and cannot be deleted',
          );
        }

        await manager.delete(Service, id);
      },
    );
  }
}