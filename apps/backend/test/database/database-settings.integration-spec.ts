import { DataSource } from 'typeorm';
import { databaseSettingsEnvFromUrl } from '../fixtures/index.js';
import { createTestApp, TestApp } from '../support/create-test-app.js';

describe('Database settings (integration)', () => {
  describe('given only the separate DATABASE_* variables, as Kubernetes injects them', () => {
    const originalUrl = process.env.DATABASE_URL as string;
    const settings = databaseSettingsEnvFromUrl(originalUrl);
    let testApp: TestApp;

    beforeAll(async () => {
      Object.assign(process.env, settings);
      delete process.env.DATABASE_URL;
      testApp = await createTestApp();
    });

    afterAll(async () => {
      await testApp?.close();
      for (const key of Object.keys(settings)) delete process.env[key];
      process.env.DATABASE_URL = originalUrl;
    });

    it('when the app starts, should connect to MySQL with them', async () => {
      const dataSource = testApp.app.get(DataSource);

      expect(dataSource.isInitialized).toBe(true);
      const [row] =
        await dataSource.query<Array<{ ok: number | string }>>(
          'SELECT 1 AS ok',
        );
      expect(Number(row.ok)).toBe(1);
    });
  });
});
