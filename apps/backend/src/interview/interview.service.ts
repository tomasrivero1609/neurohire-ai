import { Injectable } from '@nestjs/common';
import { OpenAI } from 'openai';
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import { ChatCompletionMessageParam } from 'openai/resources/chat';

dotenv.config();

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

⚡ Cuando la entrevista esté completa, finalizá SIEMPRE con las siguientes frases exactas, en este orden (sin agregar nada más):

"La entrevista ha concluido. Muchas gracias por tu tiempo."

"El equipo de reclutamiento de C&S revisará tu entrevista para la evaluación del puesto. ¡Te deseamos mucho éxito!"

⚠️ IMPORTANTE: Tu respuesta DEBE seguir siempre este formato:
1. Comentario/respuesta sobre lo que dijo el candidato
2. 🧠 Análisis basado en la respuesta del candidato
3. Una nueva pregunta (excepto al finalizar, donde sólo debés escribir las frases finales)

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
Sos un analista experto en selección de personal. Vas a leer la conversación completa de una entrevista laboral y generar un resumen profesional del candidato.

📌 Instrucciones:
- Usá un lenguaje formal pero accesible
- No repitas las preguntas del entrevistador
- Sintetizá el perfil del candidato en base a sus respuestas

📋 Formato del resumen:
1. 🧾 Resumen general (2 párrafos)
2. ✅ Fortalezas destacadas
3. ⚠️ Áreas a mejorar
4. 🧑‍💼 Nivel de experiencia y perfil sugerido (Ej: “Frontend Junior con potencial en liderazgo”)
        `.trim(),
        },
        ...messages,
      ],
      temperature: 0.5,
    });

    return response.choices[0].message?.content || 'No se pudo generar el resumen.';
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
  
    const messages = (interview.messages as any[]).map((m) => ({
      role: m.role,
      content: m.content,
    }));
  
    return this.generateProfileSummary(messages);
  }
}
