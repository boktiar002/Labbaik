import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class CreateItineraryItemDto {
  @IsInt()
  packageId: number;

  @IsInt()
  @Min(1)
  @Max(60)
  dayNo: number;

  @IsDateString()
  date: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'time must be HH:MM',
  })
  time: string;

  @IsString()
  @Length(3, 80)
  title: string;

  @IsString()
  @Length(2, 100)
  location: string;

  @IsOptional()
  @IsString()
  notes?: string;
}