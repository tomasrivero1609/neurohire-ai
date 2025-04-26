import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateJobEntryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;
}