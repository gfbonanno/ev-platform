import { DataSource } from 'typeorm';
import { createTestApp, TestApp } from './support/create-test-app.js';

describe('Database (integration)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(async () => {
    await testApp.close();
  });

  it('given a MySQL container, when the app starts, should connect to it', () => {
    expect(testApp.app.get(DataSource).isInitialized).toBe(true);
  });

  it('given the migrations ran, when the schema is read, should have the contact_requests columns in order', async () => {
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
      'surname',
      'email',
      'birth_date',
      'instagram',
      'status',
      'created_at',
    ]);
  });
});
