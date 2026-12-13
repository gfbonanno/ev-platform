import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';
import { configureHttp } from '../../src/shared/http/configure-http.js';

export interface TestApp {
  app: INestApplication<App>;
  http: () => ReturnType<typeof request>;
  close: () => Promise<void>;
}

/**
 * Boots the real AppModule for integration tests. Tests talk to it only
 * through HTTP, with the `http()` supertest agent.
 */
export async function createTestApp(): Promise<TestApp> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>();
  configureHttp(app, (key) => process.env[key]);
  await app.init();

  return {
    app,
    http: () => request(app.getHttpServer()),
    close: () => app.close(),
  };
}
