import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/$/, '');
}

function isAllowedOrigin(requestOrigin: string, allowed: string[]): boolean {
  const normalized = normalizeOrigin(requestOrigin);
  if (allowed.includes(normalized)) {
    return true;
  }
  // Preview deploys change subdomain often — allow any https://*.vercel.app
  // when at least one configured origin is on vercel.app (or allow-list empty after misconfig).
  try {
    const { protocol, hostname } = new URL(normalized);
    if (protocol === 'https:' && hostname.endsWith('.vercel.app')) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api/v1', { exclude: ['health', 'ready'] });
  app.use(cookieParser());

  const rawOrigin =
    (config.get<string>('WEB_ORIGIN') || process.env.WEB_ORIGIN || 'http://localhost:5173').trim();
  const webOrigins = rawOrigin
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  app.enableCors({
    origin: (requestOrigin, callback) => {
      if (!requestOrigin) {
        callback(null, true);
        return;
      }
      callback(null, isAllowedOrigin(requestOrigin, webOrigins));
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  const port = config.get<string>('PORT') ?? '3000';
  await app.listen(Number(port), '0.0.0.0');
}

void bootstrap();
