import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import session from 'express-session';
import passport from 'passport';
import { SocketAdapter } from './custom-io.adapter';
import * as bodyParser from 'body-parser';
import { LoggingInterceptor } from './logging.interceptor';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // cors: {
    //   origin: ['https://app.vapezoo.com', 'https://dashboard.vapezoo.com'],
    //   credentials: true,
    // },
    cors: true,
  });

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useWebSocketAdapter(new SocketAdapter(app));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // secara otomatis menghapus properti yang tidak ada di DTO
      forbidNonWhitelisted: true, // throw error jika ada properti tak diundang
      transform: true, // ubah payload ke tipe DTO instance
    }),
  );
  app.setGlobalPrefix('/api/v1');

  const configService = app.get(ConfigService);
  const PORT = configService.get<number>('PORT') || 3005;

  app.use(
    session({
      secret: configService.get<string>('SESSION_SECRET'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: configService.get<number>('SESSION_AGE'),
        httpOnly: true,
        secure: configService.get<string>('NODE_ENV') === 'production',
        sameSite: 'strict'
      }
    })
  )

  app.use(bodyParser.json({ limit: '1mb' }));
  app.use(bodyParser.urlencoded({ limit: '1mb', extended: true }));
  app.use(passport.initialize());
  app.use(passport.session());

  await app.listen(PORT);
}
bootstrap();
