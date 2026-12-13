import {
  ContactRequestCreated,
  CreateContactRequest201Response,
  CreateContactRequest400Response,
  ValidationErrorBody,
} from '@ev-platform/api-contract';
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

  /**
   * Posts a body, checks the status and checks the response body against
   * the contract schema for that status in packages/api-contract.
   */
  async function postContactRequest(
    body: unknown,
    status: 201,
  ): Promise<ContactRequestCreated>;
  async function postContactRequest(
    body: unknown,
    status: 400,
  ): Promise<ValidationErrorBody>;
  async function postContactRequest(
    body: unknown,
    status: 201 | 400,
  ): Promise<ContactRequestCreated | ValidationErrorBody> {
    const request = testApp.http().post('/contact-requests');
    const response = await (
      typeof body === 'string'
        ? request.set('content-type', 'application/json').send(body)
        : request.send(body as object)
    ).expect(status);

    const schema =
      status === 201
        ? CreateContactRequest201Response
        : CreateContactRequest400Response;
    const result = schema.safeParse(response.body);
    expect(
      result.success,
      `response breaks the contract: ${JSON.stringify(response.body)}`,
    ).toBe(true);
    return response.body;
  }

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
    const response = await postContactRequest(aNewContactRequest(), 201);

    expect(response).toEqual({ id: expect.stringMatching(UUID) });
    expect(await storedRow(response.id)).toEqual({
      name: 'Jana',
      surname: 'Nováková',
      email: 'jana.novakova@example.cz',
      birth_date: '1990-05-31',
      instagram: '@jana.novakova',
      status: 'pending',
    });
  });

  it('given a form with an empty birth date, when it is posted, should return 201 and store the birth date as null', async () => {
    const response = await postContactRequest(
      aNewContactRequest({ birthDate: '' }),
      201,
    );

    expect(await storedRow(response.id)).toMatchObject({
      birth_date: null,
    });
  });

  it('given a form with a null birth date, when it is posted, should return 201 and store the birth date as null', async () => {
    const response = await postContactRequest(
      { ...aNewContactRequest(), birthDate: null },
      201,
    );

    expect(await storedRow(response.id)).toMatchObject({ birth_date: null });
  });

  it('given a form without the birth date field, when it is posted, should return 201 and store the birth date as null', async () => {
    const { birthDate: _birthDate, ...withoutBirthDate } = aNewContactRequest();

    const response = await postContactRequest(withoutBirthDate, 201);

    expect(await storedRow(response.id)).toMatchObject({
      birth_date: null,
    });
  });

  it('given an Instagram profile link, when it is posted, should return 201 and store the link', async () => {
    const response = await postContactRequest(
      aNewContactRequest({
        instagram: 'https://www.instagram.com/jana.novakova/',
      }),
      201,
    );

    expect(await storedRow(response.id)).toMatchObject({
      instagram: 'https://www.instagram.com/jana.novakova/',
    });
  });

  it('given padded fields and a mixed-case email, when it is posted, should store them trimmed and the email lowercased', async () => {
    const response = await postContactRequest(
      aNewContactRequest({
        name: ' Jana ',
        surname: ' Nováková ',
        email: '  Jana@Example.CZ ',
        instagram: ' @jana ',
      }),
      201,
    );

    expect(await storedRow(response.id)).toMatchObject({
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
      const response = await postContactRequest(
        { ...aNewContactRequest(), ...override },
        400,
      );

      expect(JSON.stringify(response.message)).toContain(`${field}:`);
      expect(await countRows()).toBe(0);
    },
  );

  it('given several invalid fields, when it is posted, should return 400 with one message per field', async () => {
    const response = await postContactRequest(
      aNewContactRequest({ name: '', instagram: 'not valid' }),
      400,
    );

    expect(response.message).toEqual([
      'name: is missing or not valid',
      'instagram: is missing or not valid',
    ]);
    expect(await countRows()).toBe(0);
  });

  it('given a body that is not a JSON object, when it is posted, should return 400 and store nothing', async () => {
    await postContactRequest('"just a string"', 400);

    expect(await countRows()).toBe(0);
  });
});
