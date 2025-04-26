import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { CreateJobEntryDto } from './dto/create-job-entry.dto';
import slugify from 'slugify'; // 👈 Importá esto si no lo tenés, lo explico abajo

@Injectable()
export class JobEntryService {
  private prisma = new PrismaClient();

  slugify(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
  }

  async create(dto: CreateJobEntryDto) {
    const generatedSlug = slugify(dto.name, { lower: true, strict: true });

    return this.prisma.jobEntry.create({
      data: {
        name: dto.name,
        slug: generatedSlug,
        description: dto.description ?? null,
      },
    });
  }

  async findAll() {
    const entries = await this.prisma.jobEntry.findMany({
      orderBy: { createdAt: 'desc' },
    });
    console.log('Puestos obtenidos:', entries);
    return entries;
  }

  async findBySlug(slug: string) {
    return this.prisma.jobEntry.findUnique({
      where: { slug },
      include: { interviews: true },
    });
  }
  
  async remove(id: string) {
    return this.prisma.jobEntry.delete({
      where: { id },
    });
  }
}
