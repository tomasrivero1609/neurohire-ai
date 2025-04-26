import { Module } from '@nestjs/common';
import { JobEntryService } from './job-entry.service';
import { JobEntryController } from './job-entry.controller';

@Module({
  controllers: [JobEntryController],
  providers: [JobEntryService],
})
export class JobEntryModule {}
