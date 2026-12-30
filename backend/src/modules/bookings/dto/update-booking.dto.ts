import {
  IsEnum,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

import {
  BookingStatus,
  VisaStatus,
} from '../../../common/enums';

export class UpdateBookingDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  discount?: number;

  @IsOptional()
  @IsEnum(VisaStatus)
  visaStatus?: VisaStatus;

  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}