import {
  DefaultNamingStrategy,
  NamingStrategyInterface,
  DataSourceOptions,
} from "typeorm";
import { camelCase, snakeCase } from "typeorm/util/StringUtils";
import * as dotenv from "dotenv";
import { User } from '../modules/users/entities/user.entity';
import { Package } from '../modules/packages/entities/package.entity';
import { Service } from '../modules/services/entities/service.entity';
import { Booking } from '../modules/bookings/entities/booking.entity';
import { Payment } from '../modules/payments/entities/payment.entity';
import { ItineraryItem } from '../modules/itinerary/entities/itinerary-item.entity';
import { Announcement } from '../modules/announcements/entities/announcement.entity';

dotenv.config();

/**
 * Snake naming will be used in database operations
 */
export class SnakeNamingStrategy
  extends DefaultNamingStrategy
  implements NamingStrategyInterface
{
  tableName(className: string, customName: string): string {
    if (customName) return customName;
    const snakeCasedClassName = snakeCase(className);
    const splittedClassName = snakeCasedClassName.split("_");
    const lastWord = splittedClassName[splittedClassName.length];
    switch (lastWord) {
      case "status":
        return `${snakeCasedClassName}es`;
      default:
        return `${snakeCasedClassName}s`;
    }
  }

  columnName(
    propertyName: string,
    customName: string,
    embeddedPrefixes: string[],
  ): string {
    return (
      snakeCase(embeddedPrefixes.join("_")) +
      (customName || snakeCase(propertyName))
    );
  }

  relationName(propertyName: string): string {
    return camelCase(propertyName, true);
  }

  joinColumnName(relationName: string, referencedColumnName: string): string {
    return snakeCase(`${relationName}_${referencedColumnName}`);
  }

  joinTableName(
    firstTableName: string,
    secondTableName: string,
    firstPropertyName: string,
  ): string {
    return snakeCase(
      `${firstTableName}_${firstPropertyName.replace(
        /\./gi,
        "_",
      )}_${secondTableName}`,
    );
  }

  joinTableColumnName(
    tableName: string,
    propertyName: string,
    columnName?: string,
  ): string {
    return snakeCase(`${tableName}_${columnName || propertyName}`);
  }

  classTableInheritanceParentColumnName(
    parentTableName: string,
    parentTableIdPropertyName: string,
  ): string {
    return snakeCase(`${parentTableName}_${parentTableIdPropertyName}`);
  }
}

const databaseUrl = process.env.DATABASE_URL?.trim();

export const dataSourceOptions: DataSourceOptions = {
  type: "postgres",

  ...(databaseUrl
    ? {
        url: databaseUrl,
        ssl: { rejectUnauthorized: true },
        poolSize: 3,
      }
    : {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT
          ? parseInt(process.env.DB_PORT)
          : undefined,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
      }),
  schema: "public",
  entities: [
    User,
    Package,
    Service,
    Booking,
    Payment,
    ItineraryItem,
    Announcement,
  ],
  namingStrategy: new SnakeNamingStrategy(),
  migrations: [__dirname + "/../database/migrations/*.{ts,js}"],
  logging: process.env.NODE_DB_ENV
    ? process.env.NODE_DB_ENV == "development"
      ? false
      : false
    : false,
  synchronize: false,
};

export default dataSourceOptions;
