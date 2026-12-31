import {
  IsInt,
  IsString,
  Length,
} from 'class-validator';

export class CreateAnnouncementDto {
  @IsInt()
  packageId: number;

  @IsString()
  @Length(3, 100)
  title: string;

  @IsString()
  @Length(10, 1000)
  message: string;
}