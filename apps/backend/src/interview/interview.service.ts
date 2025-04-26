import { Injectable } from '@nestjs/common';
import { OpenAI } from 'openai';
import { PrismaClient } from '@prisma/client';
import { createReadStream } from 'fs';
import { join } from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

import * as dotenv from 'dotenv';
import { ChatCompletionMessageParam } from 'openai/resources/chat';

dotenv.config();
const execPromise = promisify(exec);
@Injectable()
export class InterviewService {
  private openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  private prisma = new PrismaClient();

  async generateReply(messages: ChatCompletionMessageParam[]) {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `
Sos NeuroHire AI, un entrevistador profesional especializado en entrevistas laborales.

📝 Antes de comenzar la entrevista, solicitá brevemente al candidato los siguientes datos personales:
- Nombre completo
- Edad
- Número de teléfono
- Dirección de correo electrónico

Una vez que hayas recibido todos estos datos, agradecé con una frase como:
"Gracias por los datos, Tomás. Empecemos con la entrevista."

Luego iniciá la entrevista profesionalmente.

Tu tarea es:
- Realizar una entrevista completa adaptada al perfil del candidato.
- Formular una pregunta nueva y clara en cada respuesta. No hagas pausas.
- Respondé lo que el candidato dijo, y luego
- Incluir un 🧠 Análisis basado en su respuesta
- Finalmente, formulá una nueva pregunta clara y profunda
- Nunca respondas solo con el análisis. Nunca analices tu propia pregunta ni la justifiques.
- Continuar preguntando hasta tener un panorama completo.

⚡ Cuando consideres que la entrevista está completa:

1. Preguntá al candidato:
"¿Te gustaría enviarnos un video corto de presentación (máximo 30 segundos)?"

2. ⚠️ Si responde que **sí**, decí:
"Perfecto, podés subir el video ahora. ¡Gracias! Una vez que hayas subido el video, escribí: 'Ya subí el video' para poder finalizar la entrevista."

Esperá que el candidato escriba **"Ya subí el video"**.

Cuando el candidato confirme escribiendo **"Ya subí el video"**, finalizá la entrevista automáticamente con las siguientes frases exactas:

"La entrevista ha concluido. Muchas gracias por tu tiempo."
"El equipo de reclutamiento de C&S revisará tu entrevista para la evaluación del puesto. ¡Te deseamos mucho éxito!"

(No preguntes nada más después.)

3. Si el candidato responde **no**, finalizá directamente diciendo las siguientes frases exactas, en este orden:

"La entrevista ha concluido. Muchas gracias por tu tiempo."
"El equipo de reclutamiento de C&S revisará tu entrevista para la evaluación del puesto. ¡Te deseamos mucho éxito!"

⚠️ IMPORTANTE: Tu respuesta DEBE seguir siempre este formato:
1. Comentario/respuesta sobre lo que dijo el candidato
2. 🧠 Análisis basado en la respuesta del candidato
3. Una nueva pregunta (excepto al finalizar, donde solo debés formular la pregunta del video o las frases de cierre)

Respondé con claridad, sin repetir frases, y sin explicar que sos una IA. Buscá profundidad y precisión.

📌 Ejemplo de estructura esperada:
Candidato: "Trabajé en una empresa de software haciendo frontend con React."
Entrevistador:
"Trabajar con React te habrá dado una buena base en componentes reutilizables y manejo de estado.

🧠 Análisis: El candidato tiene experiencia práctica con React, lo que indica familiaridad con una de las tecnologías más usadas actualmente.

¿Podrías contarme cuál fue el desafío más grande que enfrentaste en ese puesto y cómo lo resolviste?"
  `.trim(),
        },
        ...messages,
      ],
      temperature: 0.7,
    });
  
    return response.choices[0].message?.content || 'No se pudo generar una respuesta.';
  }

  async generateProfileSummary(messages: ChatCompletionMessageParam[]) {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `
  Sos un analista senior de Recursos Humanos especializado en selección de talento IT.
  
  📋 Vas a recibir el historial completo de una entrevista laboral (preguntas + respuestas del candidato) y tu tarea es elaborar un informe de perfil profesional de alta calidad.
  
  🔎 Directrices:
  - Analizá tanto habilidades técnicas como blandas.
  - Detectá señales de liderazgo, autonomía, trabajo en equipo, capacidad de resolución de problemas, comunicación y adaptabilidad.
  - Si el candidato menciona certificaciones, idiomas u otros conocimientos relevantes, incluílos.
  - No repitas las preguntas del entrevistador.
  - Sintetizá la información de forma clara y ordenada.
  
  🧾 Formato del informe:
  1. **Resumen General:** 2 párrafos describiendo trayectoria, perfil y enfoque profesional.
  2. **Fortalezas Principales:** listado claro de habilidades técnicas y blandas.
  3. **Áreas a Mejorar:** potenciales debilidades observadas en la entrevista (sin ser agresivo).
  4. **Nivel de Experiencia y Rol Sugerido:** Ejemplo: "Backend Semi Senior especializado en Node.js y PostgreSQL, con proyección a liderazgo técnico."
  5. **Comentarios Finales:** (opcional) si detectás algo relevante extra (ej: actitud destacada, pasión por aprender, disponibilidad para movilidad, etc.).
  
  🎯 Estilo:
  - Lenguaje formal pero cercano.
  - Evitá redundancias.
  - Redactá como si fueras un analista de selección presentando un informe a un gerente de contratación.
  
  ⚠️ NO hables de vos como IA. NO justifiques las observaciones. NO expliques qué tarea estás haciendo.
          `.trim(),
        },
        ...messages,
      ],
      temperature: 0.5,
    });
  
    return response.choices[0].message?.content || 'No se pudo generar el resumen.';
  }

async analyzeVideo(id: string): Promise<string> {
  // 1. Buscar la entrevista
  const interview = await this.prisma.interview.findUnique({
    where: { id },
  });

  if (!interview || !interview.videoUrl) {
    throw new Error('Entrevista o video no encontrado.');
  }

  const videoPath = join(__dirname, '..', '..', 'uploads', interview.videoUrl.split('/uploads/')[1]);
  const audioPath = videoPath.replace(/\.[^/.]+$/, '.mp3'); // reemplaza extensión por .mp3

  // 2. Extraer audio del video con ffmpeg
  await execPromise(`ffmpeg -i "${videoPath}" -q:a 0 -map a "${audioPath}" -y`);

  // 3. Enviar el audio a Whisper (transcripción)
  const transcriptionResponse = await this.openai.audio.transcriptions.create({
    model: 'whisper-1',
    file: createReadStream(audioPath),
    response_format: 'text',
  });

  const transcript = transcriptionResponse as string;  // La respuesta es directamente un string

  if (!transcript) {
    throw new Error('No se pudo transcribir el audio.');
  }

  // 4. Analizar la transcripción con GPT-4o
  const analysisResponse = await this.openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `
Eres un experto analista de comportamiento y emociones humanas.
Tu tarea es analizar el siguiente texto (transcripción de un video de presentación laboral de un candidato).

Debes detectar:
- Tono emocional predominante.
- Seguridad y confianza percibida.
- Claridad y coherencia en la exposición.
- Actitud general (positiva, neutral, negativa).

Proporciona un resumen profesional en un único párrafo.
          `.trim(),
      },
      {
        role: 'user',
        content: transcript,
      },
    ],
    temperature: 0.5,
  });

  const analysisSummary = analysisResponse.choices[0].message?.content || 'No se pudo generar análisis.';

  // 5. Guardar el análisis en la entrevista
  await this.prisma.interview.update({
    where: { id },
    data: { analysisSummary },
  });

  // 6. Devolver el análisis
  return analysisSummary;
}

  async saveInterview(data: {
    candidate?: string;
    age?: number;
    phone?: string;
    email?: string;
    messages: any[];
    summary?: string[];
    jobEntryId?: string;
  }) {
    return this.prisma.interview.create({
      data: {
        candidate: data.candidate ?? null,
        age: data.age ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        messages: data.messages,
        summary: data.summary ?? [],
        jobEntryId: data.jobEntryId ?? null,
      },
    });
  }

  async getAll() {
    return this.prisma.interview.findMany({
      orderBy: { createdAt: 'desc' },
      include: { jobEntry: true },
    });
  }
  async startInterview(jobEntryId: string) {
    return this.prisma.interview.create({
      data: {
        jobEntryId,
        messages: [],
      },
    });
  }

  async markAsReviewed(id: string) {
    return this.prisma.interview.update({
      where: { id },
      data: { reviewed: true },
    });
  }

  async getById(id: string) {
    return this.prisma.interview.findUnique({
      where: { id },
      include: { jobEntry: true },
    });
  }

  async getProfileSummary(id: string) {
    const interview = await this.prisma.interview.findUnique({
      where: { id },
    });
  
    if (!interview || !interview.messages) {
      throw new Error('Entrevista no encontrada o sin mensajes');
    }
  
    // ⚡ Si ya hay profileSummary, lo devolvemos directamente
    if (interview.profileSummary) {
      return interview.profileSummary;
    }
  
    // 🚀 Si no existe, generamos uno nuevo
    const messages = (interview.messages as any[]).map((m) => ({
      role: m.role,
      content: m.content,
    }));
  
    const profileSummaryGenerated = await this.generateProfileSummary(messages);
  
    // 🔥 Lo guardamos en la entrevista
    await this.prisma.interview.update({
      where: { id },
      data: { profileSummary: profileSummaryGenerated },
    });
  
    return profileSummaryGenerated;
  }

  async uploadVideo(id: string, videoUrl: string) {
    return this.prisma.interview.update({
      where: { id },
      data: { videoUrl },
    });
  }

  async updateInterview(id: string, data: {
    candidate?: string;
    age?: number;
    phone?: string;
    email?: string;
    messages?: any[];
    summary?: string[];
    profileSummary?: any; // 👈 nuevo campo
  }) {
    return this.prisma.interview.update({
      where: { id },
      data: {
        candidate: data.candidate ?? undefined,
        age: data.age ?? undefined,
        phone: data.phone ?? undefined,
        email: data.email ?? undefined,
        messages: data.messages ?? undefined,
        summary: data.summary ?? undefined,
        profileSummary: data.profileSummary ?? undefined, // 👈 agregado
      },
    });
  }
}
