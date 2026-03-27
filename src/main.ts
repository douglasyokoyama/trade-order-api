import 'reflect-metadata';

import { ValidationPipe } from '@nestjs/common/pipes/validation.pipe';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AppLogger } from './core/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const logger = await app.resolve(AppLogger);
  app.useLogger(logger);

  const config = new DocumentBuilder()
    .setTitle('Trade Order API')
    .setDescription('The FX Replay Trade Order management API documentation')
    .setVersion('1.0')
    .addTag('trade-orders')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );
  app.enableCors();
  app.use(compression());
  app.use(helmet());

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
