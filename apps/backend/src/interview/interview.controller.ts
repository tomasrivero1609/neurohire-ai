import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { InterviewService } from './interview.service';
import { ChatCompletionMessageParam } from 'openai/resources/chat';
import { Express } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';

// Configuración de multer para guardar en /uploads
const storage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${file.originalname.replace(/\s/g, '')}`;
    cb(null, name);
  },
});

@Controller('interview')
export class InterviewController {
  constructor(private readonly interviewService: InterviewService) {}

  @Post()
  async handleInterview(
    @Body('messages') rawMessages: { role: string; content: string }[]
  ) {
    const messages: ChatCompletionMessageParam[] = rawMessages.map((m) => ({
      role: m.role as 'system' | 'user' | 'assistant',
      content: m.content,
    }));

    const response = await this.interviewService.generateReply(messages);
    return { response };
  }

  @Post('save')
  async save(@Body() body: { candidate?: string; messages: any[]; summary?: string[] }) {
    return this.interviewService.saveInterview(body);
  }

  @Get()
  async findAll() {
    return this.interviewService.getAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.interviewService.getById(id);
  }
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() body: { candidate?: string; age?: number; phone?: string; email?: string; messages?: any[]; summary?: string[] }
  ) {
    return this.interviewService.updateInterview(id, body);
  }

  @Patch(':id/review')
  async markAsReviewed(@Param('id') id: string) {
    return this.interviewService.markAsReviewed(id);
  }

  @Get(':id/summary')
  async getSummary(@Param('id') id: string) {
    const summary = await this.interviewService.getProfileSummary(id);
    return { summary };
  }
  @Post('start')
  async startInterview(@Body() body: { jobEntryId: string }) {
    return this.interviewService.startInterview(body.jobEntryId);
  }

  @Patch(':id/upload-video')
  @UseInterceptors(FileInterceptor('video', { storage }))
  async uploadVideo(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const videoUrl = `/uploads/${file.filename}`;
    return this.interviewService.uploadVideo(id, videoUrl);
  }
  
}
