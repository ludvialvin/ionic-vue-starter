import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { SECURITY_ENABLED } from './security/security.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Keamanan: helmet (security headers) hanya aktif di non-development
  if (SECURITY_ENABLED) {
    app.use(helmet());
  }

  // Set global prefix agar semua route diawali dengan /api
  app.setGlobalPrefix('api');

  // Validasi otomatis berbasis DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS configuration untuk Nuxt frontend
  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
  });

  // Konfigurasi Swagger OpenAPI
  const config = new DocumentBuilder()
    .setTitle('API Documentation')
    .setDescription('Dokumentasi API untuk Monorepo NestJS & Nuxt')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Swagger UI di /docs, dan JSON spec di /docs-json
  SwaggerModule.setup('docs', app, document);

  // Jalankan server di port 3001
  await app.listen(3001);

  console.log(`🚀 API Server running on: http://localhost:3001/api`);
  console.log(`📚 Swagger Docs UI on:    http://localhost:3001/docs`);
  console.log(`📄 OpenAPI Spec JSON on:  http://localhost:3001/docs-json`);
}

void bootstrap();
