import { DataSource } from 'typeorm';
import { resolveDatabaseConfig } from '../../src/database/database-config.js';
import { databaseOptions } from '../../src/database/database-options.js';
import { ContactRequestOrmEntity } from '../../src/modules/contact/infrastructure/contact-request.orm-entity.js';
import { TypeOrmContactRequestRepository } from '../../src/modules/contact/infrastructure/typeorm-contact-request.repository.js';
import { aContactRequest } from '../fixtures/index.js';

describe('TypeOrmContactRequestRepository (integration)', () => {
  let dataSource: DataSource;
  let repository: TypeOrmContactRequestRepository;

  beforeAll(async () => {
    dataSource = new DataSource({
      ...databaseOptions(resolveDatabaseConfig((key) => process.env[key])),
      entities: [ContactRequestOrmEntity],
    });
    await dataSource.initialize();
    repository = new TypeOrmContactRequestRepository(
      dataSource.getRepository(ContactRequestOrmEntity),
    );
  });

  beforeEach(async () => {
    await dataSource.query('DELETE FROM contact_requests');
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  it('given two calls, when nextId is called, should return two different UUIDs', () => {
    const first = repository.nextId();
    const second = repository.nextId();

    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).not.toBe(first);
  });

  it('given a saved request, when it is read back, should be unchanged', async () => {
    const request = aContactRequest({ id: repository.nextId() });

    await repository.save(request);
    const found = await repository.findById(request.id);

    expect(found?.toProps()).toEqual(request.toProps());
  });

  it('given a request without a birth date, when it is saved, should store the birth date as null', async () => {
    const request = aContactRequest({
      id: repository.nextId(),
      birthDate: null,
    });

    await repository.save(request);
    const found = await repository.findById(request.id);

    expect(found?.birthDate).toBeNull();
  });

  it('given a saved request, when the row is queried, should hold every column', async () => {
    const request = aContactRequest({ id: repository.nextId() });

    await repository.save(request);
    const [row] = await dataSource.query<Array<Record<string, unknown>>>(
      `SELECT name, surname, email, instagram, status,
              DATE_FORMAT(birth_date, '%Y-%m-%d') AS birth_date
       FROM contact_requests WHERE id = ?`,
      [request.id],
    );

    expect(row).toEqual({
      name: 'Jana',
      surname: 'Nováková',
      email: 'jana.novakova@example.cz',
      instagram: '@jana.novakova',
      status: 'pending',
      birth_date: '1990-05-31',
    });
  });

  it('given an unknown id, when a request is found by id, should return null', async () => {
    expect(await repository.findById(repository.nextId())).toBeNull();
  });

  it('given a saved pending request, when it is marked sent and saved again, should update the same row', async () => {
    const request = aContactRequest({ id: repository.nextId() });
    await repository.save(request);

    request.markEmailSent();
    await repository.save(request);
    const found = await repository.findById(request.id);

    expect(found?.toProps()).toEqual(request.toProps());
    const [row] = await dataSource.query<Array<{ total: number | string }>>(
      'SELECT COUNT(*) AS total FROM contact_requests',
    );
    expect(Number(row.total)).toBe(1);
  });

  it('given a failed send, when the request is saved, should store the failed status', async () => {
    const request = aContactRequest({ id: repository.nextId() });
    request.markEmailFailed();

    await repository.save(request);
    const found = await repository.findById(request.id);

    expect(found?.status).toBe('failed');
  });
});
