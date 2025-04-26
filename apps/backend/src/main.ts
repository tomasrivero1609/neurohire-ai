import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express'; // 👈 Agregar esto
import { join } from 'path'; // 👈 Agregar esto

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule); // 👈 cambiar el tipo

  app.setGlobalPrefix('api'); // ✅ Tu prefijo ya configurado

  app.enableCors({
    origin: '*', // ✅ Habilitado para desarrollo
  });

  // 👇 NUEVO: Servir carpeta uploads como archivos públicos
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
