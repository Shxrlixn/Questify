import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const frontendUrl = process.env.FRONTEND_URL;

  app.enableCors({
    origin: [
      'http://localhost:4200',
      ...(frontendUrl ? [frontendUrl] : []),
    ],
  });

  await app.listen(process.env.PORT || 4000, '0.0.0.0');
}
bootstrap();