import {
  IsEnum,
  IsInt,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

import { PaymentMethod } from '../../../common/enums';

export class CreatePaymentDto {
  @IsInt()
  bookingId: number;

  @IsInt()
  @Min(1)
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @ValidateIf(
    (o: CreatePaymentDto) =>
      o.method !== PaymentMethod.CASH ||
      o.reference !== undefined,
  )
  @IsString()
  reference?: string;
}