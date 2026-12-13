import { aNewContactRequest } from '../fixtures/index.js';
import { createTestApp, TestApp } from '../support/create-test-app.js';

const FRONTEND = 'https://frontend.ev-platform.test';

describe('CORS (integration)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    process.env.CORS_ORIGINS = FRONTEND;
    testApp = await createTestApp();
  });

  afterAll(async () => {
    await testApp?.close();
    delete process.env.CORS_ORIGINS;
  });

  it('given the frontend origin, when the browser sends a preflight for the contact form, should allow POST with JSON', async () => {
    const response = await testApp
      .http()
      .options('/contact-requests')
      .set('Origin', FRONTEND)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type')
      .expect(204);

    expect(response.headers['access-control-allow-origin']).toBe(FRONTEND);
    expect(response.headers['access-control-allow-methods']).toContain('POST');
    expect(
      response.headers['access-control-allow-headers']?.toLowerCase(),
    ).toContain('content-type');
  });

  it('given the frontend origin, when it posts the contact form, should return 201 with the CORS header', async () => {
    const response = await testApp
      .http()
      .post('/contact-requests')
      .set('Origin', FRONTEND)
      .send(aNewContactRequest())
      .expect(201);

    expect(response.headers['access-control-allow-origin']).toBe(FRONTEND);
  });

  it('given another origin, when the browser sends a preflight, should not allow it', async () => {
    const response = await testApp
      .http()
      .options('/contact-requests')
      .set('Origin', 'https://attacker.example')
      .set('Access-Control-Request-Method', 'POST');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
