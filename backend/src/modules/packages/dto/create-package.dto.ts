import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

import { PackageType } from '../../../common/enums';

export class CreatePackageDto {
  @Matches(/^[A-Z0-9-]{2,15}$/, {
    message:
      'Code must contain 2-15 capital letters, digits or dashes',
  })
  code: string;

  @IsString()
  @Length(3, 80)
  name: string;

  @IsEnum(PackageType)
  type: PackageType;

  @IsInt()
  @Min(1)
  price: number;

  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Departure date must be YYYY-MM-DD',
  })
  departureDate: string;

  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Return date must be YYYY-MM-DD',
  })
  returnDate: string;

  @IsInt()
  @Min(1)
  @Max(300)
  totalSeats: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  serviceIds: number[];

  @IsOptional()
  @IsInt()
  @Min(1)
  leaderId?: number | null;
}