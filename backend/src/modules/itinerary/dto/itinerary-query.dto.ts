import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class ItineraryQueryDto extends PaginationQueryDto {
  @Type(() => Number)
  @IsInt()
  packageId: number;
}