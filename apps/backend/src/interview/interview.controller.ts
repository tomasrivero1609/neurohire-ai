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

const storage = diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);

    // 🔥 Normalizar nombre
    const baseName = path.basename(file.originalname, ext)
      .normalize('NFD') // Descompone los acentos
      .replace(/[\u0300-\u036f]/g, '') // Elimina acentos
      .replace(/\s+/g, '-') // Reemplaza espacios por guiones
      .replace(/[^a-zA-Z0-9.-]/g, ''); // Elimina caracteres raros

    const timestamp = Date.now();
    const cleanName = `${timestamp}-${baseName}${ext}`;

    cb(null, cleanName);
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
    @Body() body: { 
      candidate?: string;
      age?: number;
      phone?: string;
      email?: string;
      messages?: any[];
      summary?: string[];
      profileSummary?: any; // 👈 agregamos profileSummary
    }
  ) {
    return this.interviewService.updateInterview(id, body);
  }

  @Patch(':id/analyze-video')
  async analyzeVideo(@Param('id') id: string) {
    try {
      const analysisSummary = await this.interviewService.analyzeVideo(id);
      return { analysisSummary };
    } catch (error) {
      console.error('Error al analizar el video:', error);
      throw new Error('No se pudo generar el análisis');
    }
  }

  @Patch(':id/review')
  async markAsReviewed(@Param('id') id: string) {
    return this.interviewService.markAsReviewed(id);
  }

  @Get(':id/summary')
  async getSummary(@Param('id') id: string) {
    const interview = await this.interviewService.getById(id);
  
    if (!interview) {
      return { summary: 'Entrevista no encontrada.' };
    }
  
    if (interview.profileSummary) {
      // Si ya existe, la devolvemos directamente
      return { summary: interview.profileSummary };
    }
  
    // Si no existe, la generamos
    const generatedSummary = await this.interviewService.getProfileSummary(interview.id);
  
    // Guardamos el resumen generado en la entrevista
    await this.interviewService.updateInterview(interview.id, {
      profileSummary: generatedSummary,
    });
  
    return { summary: generatedSummary };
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
