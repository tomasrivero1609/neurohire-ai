import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InterviewModule } from './interview/interview.module';
import { JobEntryModule } from './job-entry/job-entry.module';


@Module({
  imports: [InterviewModule, JobEntryModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
