import { DataSource } from 'typeorm';
import { createTestApp, TestApp } from './support/create-test-app.js';

describe('Database (e2e)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(async () => {
    await testApp.close();
  });

  it('connects the app to MySQL', () => {
    expect(testApp.app.get(DataSource).isInitialized).toBe(true);
  });

  it('applies the contact_requests migration', async () => {
    const rows: Array<{ column_name: string }> = await testApp.app
      .get(DataSource)
      .query(
        `SELECT column_name AS column_name FROM information_schema.columns
         WHERE table_schema = DATABASE() AND table_name = 'contact_requests'
         ORDER BY ordinal_position`,
      );

    expect(rows.map((row) => row.column_name)).toEqual([
      'id',
      'name',
      'email',
      'phone',
      'message',
      'consent_at',
      'status',
      'created_at',
    ]);
  });
});
