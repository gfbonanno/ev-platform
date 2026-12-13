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

  const storedRow = async (id: string): Promise<Record<string, unknown>> => {
    const [row] = await dataSource.query<Array<Record<string, unknown>>>(
      `SELECT name, surname, email, instagram, status,
              DATE_FORMAT(birth_date, '%Y-%m-%d') AS birth_date
       FROM contact_requests WHERE id = ?`,
      [id],
    );
    return row;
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
    expect(await storedRow(response.body.id)).toEqual({
      name: 'Jana',
      surname: 'Nováková',
      email: 'jana.novakova@example.cz',
      birth_date: '1990-05-31',
      instagram: '@jana.novakova',
      status: 'pending',
    });
  });

  it('given a form with an empty birth date, when it is posted, should return 201 and store the birth date as null', async () => {
    const response = await testApp
      .http()
      .post('/contact-requests')
      .send(aNewContactRequest({ birthDate: '' }))
      .expect(201);

    expect(await storedRow(response.body.id)).toMatchObject({
      birth_date: null,
    });
  });

  it('given a form without the birth date field, when it is posted, should return 201 and store the birth date as null', async () => {
    const { birthDate: _birthDate, ...withoutBirthDate } = aNewContactRequest();

    const response = await testApp
      .http()
      .post('/contact-requests')
      .send(withoutBirthDate)
      .expect(201);

    expect(await storedRow(response.body.id)).toMatchObject({
      birth_date: null,
    });
  });

  it('given an Instagram profile link, when it is posted, should return 201 and store the link', async () => {
    const response = await testApp
      .http()
      .post('/contact-requests')
      .send(
        aNewContactRequest({
          instagram: 'https://www.instagram.com/jana.novakova/',
        }),
      )
      .expect(201);

    expect(await storedRow(response.body.id)).toMatchObject({
      instagram: 'https://www.instagram.com/jana.novakova/',
    });
  });

  it('given padded fields and a mixed-case email, when it is posted, should store them trimmed and the email lowercased', async () => {
    const response = await testApp
      .http()
      .post('/contact-requests')
      .send(
        aNewContactRequest({
          name: ' Jana ',
          surname: ' Nováková ',
          email: '  Jana@Example.CZ ',
          instagram: ' @jana ',
        }),
      )
      .expect(201);

    expect(await storedRow(response.body.id)).toMatchObject({
      name: 'Jana',
      surname: 'Nováková',
      email: 'jana@example.cz',
      instagram: '@jana',
    });
  });

  it.each<[string, Record<string, unknown>, string]>([
    ['a form with a missing name', { name: undefined }, 'name'],
    ['a form with a blank name', { name: '   ' }, 'name'],
    [
      'a form with a name over 120 characters',
      { name: 'a'.repeat(121) },
      'name',
    ],
    ['a form with a missing surname', { surname: undefined }, 'surname'],
    ['a form with a blank surname', { surname: '' }, 'surname'],
    ['a form with a missing email', { email: undefined }, 'email'],
    ['a form with an invalid email', { email: 'not-an-email' }, 'email'],
    ['a form with an email that is not text', { email: 42 }, 'email'],
    [
      'a form with a birth date that is not ISO',
      { birthDate: '31.05.1990' },
      'birthDate',
    ],
    [
      'a form with a birth date that does not exist',
      { birthDate: '2001-02-30' },
      'birthDate',
    ],
    [
      'a form with a birth date in the future',
      { birthDate: '2999-01-01' },
      'birthDate',
    ],
    [
      'a form with a missing Instagram profile',
      { instagram: undefined },
      'instagram',
    ],
    [
      'a form with an invalid Instagram profile',
      { instagram: 'jana novakova' },
      'instagram',
    ],
    [
      'a form with a link that is not Instagram',
      { instagram: 'https://example.com/jana' },
      'instagram',
    ],
  ])(
    'given %s, when it is posted, should return 400 naming the field and store nothing',
    async (_case, override, field) => {
      const response = await testApp
        .http()
        .post('/contact-requests')
        .send({ ...aNewContactRequest(), ...override })
        .expect(400);

      expect(JSON.stringify(response.body.message)).toContain(`${field}:`);
      expect(await countRows()).toBe(0);
    },
  );

  it('given several invalid fields, when it is posted, should return 400 with one message per field', async () => {
    const response = await testApp
      .http()
      .post('/contact-requests')
      .send(aNewContactRequest({ name: '', instagram: 'not valid' }))
      .expect(400);

    expect(response.body.message).toEqual([
      'name: is missing or not valid',
      'instagram: is missing or not valid',
    ]);
    expect(await countRows()).toBe(0);
  });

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
