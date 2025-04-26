import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { JobEntryService } from './job-entry.service';
import { CreateJobEntryDto } from './dto/create-job-entry.dto';

@Controller('job-entry')
export class JobEntryController {
  constructor(private readonly jobEntryService: JobEntryService) {}

  @Post()
  create(@Body() createJobEntryDto: CreateJobEntryDto) {
    return this.jobEntryService.create(createJobEntryDto);
  }

  @Get()
  findAll() {
    return this.jobEntryService.findAll(); // asegurate que devuelve el array directamente
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.jobEntryService.findBySlug(slug);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.jobEntryService.remove(id);
  }
}
