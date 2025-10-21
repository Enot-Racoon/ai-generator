import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Разрешаем CORS для клиента
  app.enableCors({
    origin: 'http://localhost:5173', // URL фронтенда
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  });

  const port = process.env.PORT ?? 3001
  await app.listen(port);
  console.log(`✅ AI сервер запущен на http://localhost:${port}`);
}
bootstrap();
