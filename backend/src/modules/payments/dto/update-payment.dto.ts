import {
  IsEnum,
  IsInt,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

import { PaymentMethod } from '../../../common/enums';

export class UpdatePaymentDto {
  @ValidateIf((_o, value) => value !== undefined)
  @IsInt()
  @Min(1)
  amount?: number;

  @ValidateIf((_o, value) => value !== undefined)
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ValidateIf((_o, value) => value !== undefined)
  @IsString()
  reference?: string;
}