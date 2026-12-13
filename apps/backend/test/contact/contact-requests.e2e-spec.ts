import { DataSource } from 'typeorm';
import { aNewContactRequest } from '../fixtures/index.js';
import { createTestApp, TestApp } from '../support/create-test-app.js';

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('POST /contact-requests (e2e)', () => {
  let testApp: TestApp;
  let dataSource: DataSource;

  const countRows = async (): Promise<number> => {
    const [row] = await dataSource.query<Array<{ total: number | string }>>(
      'SELECT COUNT(*) AS total FROM contact_requests',
    );
    return Number(row.total);
  };

  beforeAll(async () => {
    testApp = await createTestApp();
    dataSource = testApp.app.get(DataSource);
  });

  beforeEach(async () => {
    await dataSource.query('DELETE FROM contact_requests');
  });

  afterAll(async () => {
    await testApp.close();
  });

  it('stores a valid request and returns 201 with its id', async () => {
    const response = await testApp
      .http()
      .post('/contact-requests')
      .send(aNewContactRequest())
      .expect(201);

    expect(response.body).toEqual({ id: expect.stringMatching(UUID) });

    const [row] = await dataSource.query<Array<Record<string, unknown>>>(
      'SELECT name, email, phone, message, status, consent_at FROM contact_requests WHERE id = ?',
      [response.body.id],
    );
    expect(row).toMatchObject({
      name: 'Jana Nováková',
      email: 'jana.novakova@example.cz',
      phone: '+420 601 234 567',
      message: 'I would like an offer for a home charger.',
      status: 'pending',
    });
    expect(row.consent_at).toBeInstanceOf(Date);
  });

  it('accepts a request without a phone', async () => {
    const { phone: _phone, ...withoutPhone } = aNewContactRequest();

    await testApp
      .http()
      .post('/contact-requests')
      .send(withoutPhone)
      .expect(201);

    expect(await countRows()).toBe(1);
  });

  it('normalizes the email before it stores it', async () => {
    const response = await testApp
      .http()
      .post('/contact-requests')
      .send(aNewContactRequest({ email: '  Jana@Example.CZ ' }))
      .expect(201);

    const [row] = await dataSource.query<Array<{ email: string }>>(
      'SELECT email FROM contact_requests WHERE id = ?',
      [response.body.id],
    );
    expect(row.email).toBe('jana@example.cz');
  });

  it.each([
    ['a missing name', { name: undefined }, 'name'],
    ['a blank name', { name: '   ' }, 'name'],
    ['a name over 120 characters', { name: 'a'.repeat(121) }, 'name'],
    ['a missing email', { email: undefined }, 'email'],
    ['an invalid email', { email: 'not-an-email' }, 'email'],
    ['a phone over 32 characters', { phone: '1'.repeat(33) }, 'phone'],
    ['a missing message', { message: undefined }, 'message'],
    [
      'a message over 5000 characters',
      { message: 'a'.repeat(5001) },
      'message',
    ],
    ['consent set to false', { consent: false }, 'consent'],
    ['a missing consent', { consent: undefined }, 'consent'],
  ])(
    'rejects %s with 400 and stores nothing',
    async (_case, override, field) => {
      const response = await testApp
        .http()
        .post('/contact-requests')
        .send({ ...aNewContactRequest(), ...override })
        .expect(400);

      expect(JSON.stringify(response.body.message)).toContain(field);
      expect(await countRows()).toBe(0);
    },
  );

  it('rejects a body that is not JSON object data', async () => {
    await testApp
      .http()
      .post('/contact-requests')
      .set('content-type', 'application/json')
      .send('"just a string"')
      .expect(400);

    expect(await countRows()).toBe(0);
  });
});
