import * as bcrypt from 'bcrypt';

import dataSource from './database/data-source';

import { User } from './modules/users/entities/user.entity';
import { Service } from './modules/services/entities/service.entity';
import { Package } from './modules/packages/entities/package.entity';

import {
  PackageType,
  Role,
} from './common/enums';

async function seed() {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error(
      'Demo seeding is permitted only in development',
    );
  }

  const password = process.env.SEED_PASSWORD;

  if (
    !password ||
    password.length < 12 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw new Error(
      'Set a local SEED_PASSWORD containing at least 12 characters and at most 72 UTF-8 bytes',
    );
  }

  if (
    dataSource.options.type !== 'postgres' ||
    dataSource.options.database !== 'labbaik'
  ) {
    throw new Error(
      'Expected the local labbaik PostgreSQL database',
    );
  }

  try {
    await dataSource.initialize();

    const passwordHash = await bcrypt.hash(password, 12);

    await dataSource.transaction(async (manager) => {
      const users = manager.getRepository(User);
      const services = manager.getRepository(Service);
      const packages = manager.getRepository(Package);

      async function createUser(
        name: string,
        email: string,
        phone: string,
        role: Role,
      ) {
        const existing = await users.findOneBy({
          email,
        });

        if (existing) {
          if (existing.role !== role) {
            throw new Error(
              `Existing user ${email} has an unexpected role`,
            );
          }

          return existing;
        }

        return users.save(
          users.create({
            name,
            email,
            phone,
            role,
            passwordHash,
            gender: null,
            dateOfBirth: null,
            passportNo: null,
          }),
        );
      }

      await createUser(
        'Rafiq Ahmed',
        'admin@labbaik.com',
        '01700000001',
        Role.ADMIN,
      );

      const leader = await createUser(
        'Abdur Rahman',
        'leader@labbaik.com',
        '01700000002',
        Role.LEADER,
      );

      await createUser(
        'Abdul Karim',
        'pilgrim@labbaik.com',
        '01712345678',
        Role.PILGRIM,
      );

      const catalogue = [
        'Visa processing',
        'Air ticket',
        'Hotel accommodation',
        'Transport',
        'Ziyarah tour',
        'Meals',
      ];

      const serviceRecords: Service[] = [];

      for (const name of catalogue) {
        let service = await services.findOneBy({
          name,
        });

        if (!service) {
          service = await services.save(
            services.create({
              name,
              description: null,
            }),
          );
        }

        serviceRecords.push(service);
      }

      if (
        !(await packages.findOneBy({
          code: 'UMR-ECO-14',
        }))
      ) {
        await packages.save(
          packages.create({
            code: 'UMR-ECO-14',
            name: 'Umrah Economy 14 Days',
            type: PackageType.UMRAH,
            price: 145000,
            departureDate: '2027-01-15',
            returnDate: '2027-01-29',
            totalSeats: 40,
            isActive: true,
            leaderId: leader.id,
            services: serviceRecords.slice(0, 4),
          }),
        );
      }

      if (
        !(await packages.findOneBy({
          code: 'HAJ-STD-40',
        }))
      ) {
        await packages.save(
          packages.create({
            code: 'HAJ-STD-40',
            name: 'Hajj Standard 2027',
            type: PackageType.HAJJ,
            price: 685000,
            departureDate: '2027-05-12',
            returnDate: '2027-06-21',
            totalSeats: 120,
            isActive: true,
            leaderId: null,
            services: serviceRecords,
          }),
        );
      }
    });

    console.log('Labbaik development seeding completed.');
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

seed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
});