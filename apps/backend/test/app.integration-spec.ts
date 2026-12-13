import { createTestApp, TestApp } from './support/create-test-app.js';

describe('AppController (integration)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(async () => {
    await testApp.close();
  });

  it('given a running app, when GET / is called, should return 200 with the greeting', () => {
    return testApp.http().get('/').expect(200).expect('Hello World!');
  });
});
