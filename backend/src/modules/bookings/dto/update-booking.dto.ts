import {
  IsEnum,
  IsInt,
  Min,
  ValidateIf,
} from 'class-validator';

import {
  BookingStatus,
  VisaStatus,
} from '../../../common/enums';

export class UpdateBookingDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @Min(0)
  discount?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(VisaStatus)
  visaStatus?: VisaStatus;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}