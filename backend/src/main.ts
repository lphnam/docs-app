import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.setGlobalPrefix('api');

  // Health endpoint for CD pipeline
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/api/health', (_req: any, reply: any) => {
    reply.send({ status: 'ok' });
  });

  await app.listen(3000, '0.0.0.0');
  console.log('Backend running on http://localhost:3000');
}
bootstrap();
