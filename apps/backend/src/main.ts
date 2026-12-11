import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { AllExceptionsFilter } from './shared/filters/all-exceptions.filter';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';

const rootHealthPayload = () => ({
  status: 'ok',
  service: 'd-solar-and-agri-api',
  timestamp: new Date().toISOString(),
});

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const expressApp = app as unknown as NestExpressApplication;
  expressApp.useBodyParser('json', { limit: '2mb' });
  expressApp.useBodyParser('urlencoded', { extended: true, limit: '2mb' });
  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);

  app.enableCors({
    origin: true,
    credentials: true,
  });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/', (_request: Request, response: Response) => {
    response.status(200).json(rootHealthPayload());
  });
  httpAdapter.head('/', (_request: Request, response: Response) => {
    response.status(200).end();
  });

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
