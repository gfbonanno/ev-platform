import { DataSource } from 'typeorm';
import { aNewContactRequest } from '../fixtures/index.js';
import { createTestApp, TestApp } from '../support/create-test-app.js';

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('POST /contact-requests (integration)', () => {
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

  it('given a valid form, when it is posted, should return 201 with the id and store a pending row', async () => {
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

  it('given a form without a phone, when it is posted, should return 201 and store it', async () => {
    const { phone: _phone, ...withoutPhone } = aNewContactRequest();

    await testApp
      .http()
      .post('/contact-requests')
      .send(withoutPhone)
      .expect(201);

    expect(await countRows()).toBe(1);
  });

  it('given a padded mixed-case email, when it is posted, should store it trimmed and lowercased', async () => {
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
    ['a form with a missing name', { name: undefined }, 'name'],
    ['a form with a blank name', { name: '   ' }, 'name'],
    [
      'a form with a name over 120 characters',
      { name: 'a'.repeat(121) },
      'name',
    ],
    ['a form with a missing email', { email: undefined }, 'email'],
    ['a form with an invalid email', { email: 'not-an-email' }, 'email'],
    [
      'a form with a phone over 32 characters',
      { phone: '1'.repeat(33) },
      'phone',
    ],
    ['a form with a missing message', { message: undefined }, 'message'],
    [
      'a form with a message over 5000 characters',
      { message: 'a'.repeat(5001) },
      'message',
    ],
    ['a form with consent set to false', { consent: false }, 'consent'],
    ['a form without consent', { consent: undefined }, 'consent'],
  ])(
    'given %s, when it is posted, should return 400 and store nothing',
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

  it('given a body that is not a JSON object, when it is posted, should return 400 and store nothing', async () => {
    await testApp
      .http()
      .post('/contact-requests')
      .set('content-type', 'application/json')
      .send('"just a string"')
      .expect(400);

    expect(await countRows()).toBe(0);
  });
});
