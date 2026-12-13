import {
  ContactRequestCreated,
  CreateContactRequest201Response,
  CreateContactRequest400Response,
  ValidationErrorBody,
} from '@ev-platform/api-contract';
import { DataSource } from 'typeorm';
import { aNewContactRequest, TEAM_EMAIL } from '../fixtures/index.js';
import { createTestApp, TestApp } from '../support/create-test-app.js';
import { mailpit } from '../support/mailpit.js';
import { waitFor } from '../support/wait-for.js';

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

  /** Waits until the background team email of every row is done. */
  const waitForEmailsToSettle = async (): Promise<void> => {
    await waitFor(
      async () => {
        const [row] = await dataSource.query<Array<{ total: number | string }>>(
          "SELECT COUNT(*) AS total FROM contact_requests WHERE status = 'pending'",
        );
        return Number(row.total) === 0 ? true : undefined;
      },
      { what: 'the team emails to finish' },
    );
  };

  beforeEach(async () => {
    await dataSource.query('DELETE FROM contact_requests');
    await mailpit.clear();
  });

  // The team email runs after the response. Let it finish, so it cannot
  // write to a row while the next test cleans the table.
  afterEach(async () => {
    await waitForEmailsToSettle();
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

  describe('team email', () => {
    const statusOf = async (id: string): Promise<string> => {
      const [row] = await dataSource.query<Array<{ status: string }>>(
        'SELECT status FROM contact_requests WHERE id = ?',
        [id],
      );
      return row.status;
    };

    it('given a valid form, when it is posted, should send one email to the team and mark the row sent', async () => {
      const { id } = await postContactRequest(aNewContactRequest(), 201);

      const status = await waitFor(
        async () => {
          const current = await statusOf(id);
          return current === 'pending' ? undefined : current;
        },
        { what: 'the row to leave pending' },
      );
      expect(status).toBe('sent');

      const messages = await mailpit.waitForMessages(1);
      expect(messages).toHaveLength(1);
      expect(messages[0].To.map((to) => to.Address)).toEqual([TEAM_EMAIL]);
      expect(messages[0].Subject).toBe('New contact request: Jana Nováková');
      expect(messages[0].Text).toContain(`Request id: ${id}`);
    });

    it('given an invalid form, when it is posted, should send no email', async () => {
      await postContactRequest(aNewContactRequest({ email: 'x' }), 400);

      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(await mailpit.messages()).toHaveLength(0);
    });

    describe('given the SMTP server is down', () => {
      const originalSmtpUrl = process.env.SMTP_URL;
      let downApp: TestApp;

      beforeAll(async () => {
        // Port 1 on the loopback address: nothing listens there.
        process.env.SMTP_URL = 'smtp://127.0.0.1:1';
        downApp = await createTestApp();
      });

      afterAll(async () => {
        await downApp?.close();
        process.env.SMTP_URL = originalSmtpUrl;
      });

      it('when a valid form is posted, should still return 201 and mark the row failed', async () => {
        const response = await downApp
          .http()
          .post('/contact-requests')
          .send(aNewContactRequest())
          .expect(201);
        const { id } = CreateContactRequest201Response.parse(response.body);

        const status = await waitFor(
          async () => {
            const current = await statusOf(id);
            return current === 'pending' ? undefined : current;
          },
          { what: 'the row to leave pending', timeoutMs: 15_000 },
        );
        expect(status).toBe('failed');
        expect(await mailpit.messages()).toHaveLength(0);
      });
    });
  });
});
