import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { GlobalExceptionFilter } from './common/filters/global-exception-filter';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { xssMiddleware } from './common/middlewares/xssMiddleware';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  //security
  //add security headers and XSS protection
  app.use(helmet());
  app.use(xssMiddleware);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Restaurant API')
    .setDescription(
      'API for managing restaurants, users, and finding nearby restaurants',
    )
    .setVersion('1.0')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, swaggerDocument); // /api to visit swagger docs

  //just in case we have front-end app using this back-end
  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL'),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.useGlobalFilters(new GlobalExceptionFilter(configService));
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, //transform data types
      whitelist: true, //remove properties to avoid overposting (user role = "ADIMN")
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
