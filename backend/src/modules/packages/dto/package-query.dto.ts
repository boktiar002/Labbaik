import { Transform } from 'class-transformer';

import {
  IsBoolean,
  IsEnum,
  IsOptional,
} from 'class-validator';

import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { PackageType } from '../../../common/enums';

export class PackageQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(PackageType)
  type?: PackageType;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') {
      return true;
    }

    if (value === 'false') {
      return false;
    }

    return value;
  })
  @IsBoolean()
  mine?: boolean;
}