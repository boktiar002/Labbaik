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

  @IsDateString(
    { strict: true },
    { message: 'Enter a valid calendar date' },
  )
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'date must be YYYY-MM-DD',
  })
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