import { createTestApp, TestApp } from './support/create-test-app.js';

describe('AppController (e2e)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(async () => {
    await testApp.close();
  });

  it('GET / returns the greeting', () => {
    return testApp.http().get('/').expect(200).expect('Hello World!');
  });
});
