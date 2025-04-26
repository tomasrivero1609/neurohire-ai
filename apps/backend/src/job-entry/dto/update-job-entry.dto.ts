import { PartialType } from '@nestjs/mapped-types';
import { CreateJobEntryDto } from './create-job-entry.dto';

export class UpdateJobEntryDto extends PartialType(CreateJobEntryDto) {}
