import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import {
  DocumentBuilder,
  SwaggerModule,
} from '@nestjs/swagger';

import { NestExpressApplication } from '@nestjs/platform-express';

import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import * as dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

dotenv.config();

async function bootstrap() {
  const cookieSecret = process.env.COOKIE_SECRET;

  if (!cookieSecret || cookieSecret.length < 32) {
    throw new Error(
      'COOKIE_SECRET must contain at least 32 characters',
    );
  }

  const configuredOrigins = (
    process.env.CORS_ORIGINS ?? ''
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const deploymentOrigins =
    process.env.VERCEL === '1'
      ? [
          process.env.VERCEL_URL,
          process.env.VERCEL_BRANCH_URL,
          process.env.VERCEL_PROJECT_PRODUCTION_URL,
        ]
          .filter((host): host is string => Boolean(host))
          .map((host) => `https://${host}`)
      : [];

  const allowedOrigins = [
    ...new Set([...configuredOrigins, ...deploymentOrigins]),
  ];

  if (allowedOrigins.length === 0) {
    throw new Error('CORS_ORIGINS is required');
  }

  const app =
    await NestFactory.create<NestExpressApplication>(
      AppModule,
    );

  app.setGlobalPrefix('api');

  const expressApp =
    app.getHttpAdapter().getInstance();

  expressApp.set('trust proxy', false);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],

          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
          ],

          styleSrc: [
            "'self'",
            "'unsafe-inline'",
          ],

          imgSrc: [
            "'self'",
            'data:',
          ],

          connectSrc: ["'self'"],

          upgradeInsecureRequests:
            process.env.NODE_ENV === 'production'
              ? []
              : null,
        },
      },

      crossOriginEmbedderPolicy: false,
    }),
  );

  app.use(cookieParser(cookieSecret));

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,

    methods: [
      'GET',
      'HEAD',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS',
    ],

    maxAge: 86400,
  });

  app.use(
    (
      req: Request,
      res: Response,
      next: NextFunction,
    ) => {
      console.log(
        `[HTTP] ${new Date().toISOString()} ${req.method} ${req.path}`,
      );

      const isApiRequest =
        req.path === '/api' ||
        req.path.startsWith('/api/');

      const unsafeMethod = ![
        'GET',
        'HEAD',
        'OPTIONS',
      ].includes(req.method);

      if (isApiRequest) {
        res.setHeader(
          'Cache-Control',
          'no-store',
        );
      }

      if (
        isApiRequest &&
        unsafeMethod &&
        (
          !req.headers.origin ||
          !allowedOrigins.includes(
            req.headers.origin,
          )
        )
      ) {
        res.status(403).json({
          statusCode: 403,
          error: 'FORBIDDEN',
          message: 'Untrusted request origin',
          path: req.path,
          timestamp: new Date().toISOString(),
        });

        return;
      }

      next();
    },
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(
    new AllExceptionsFilter(),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Labbaik API')
    .setDescription(
      'Hajj and Umrah Agency Management System',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth(
      'labbaik_session',
      { type: 'apiKey' },
      'session',
    )
    .build();

  const document = SwaggerModule.createDocument(
    app,
    swaggerConfig,
  );

  SwaggerModule.setup(
    'api',
    app,
    document,
  );

  const port = Number(process.env.PORT || 4000);

  await app.listen(port);

  console.log(
    `Labbaik API: http://localhost:${port}/api`,
  );
}

bootstrap();
