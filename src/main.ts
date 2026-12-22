import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // API versioning
  app.setGlobalPrefix('api/v1');

  // HTTP security headers
  app.use(helmet());

  // CORS
  const corsOrigin = configService.get<string>('CORS_ORIGIN');

  const nodeEnv = configService.get<string>('NODE_ENV');

  app.enableCors({
    origin: corsOrigin
      ? corsOrigin.split(',').map((origin) => origin.trim())
      : nodeEnv === 'production'
        ? false
        : true,
    credentials: true,
  });

  // DTO validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Graceful shutdown
  app.enableShutdownHooks();

  const port = configService.get<number>('PORT', 3000);

  await app.listen(port);

  console.log(`Application running on: http://localhost:${port}/api/v1`);
}

void bootstrap();
