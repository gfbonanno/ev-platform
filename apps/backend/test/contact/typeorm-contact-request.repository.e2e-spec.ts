import { DataSource } from 'typeorm';
import {
  databaseConfigFromEnv,
  databaseOptions,
} from '../../src/database/database-options.js';
import { ContactRequestOrmEntity } from '../../src/modules/contact/infrastructure/contact-request.orm-entity.js';
import { TypeOrmContactRequestRepository } from '../../src/modules/contact/infrastructure/typeorm-contact-request.repository.js';
import { aContactRequest } from '../fixtures/index.js';

describe('TypeOrmContactRequestRepository (MySQL)', () => {
  let dataSource: DataSource;
  let repository: TypeOrmContactRequestRepository;

  beforeAll(async () => {
    dataSource = new DataSource({
      ...databaseOptions(databaseConfigFromEnv((key) => process.env[key])),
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

  it('gives a new UUID for every request', () => {
    const first = repository.nextId();
    const second = repository.nextId();

    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).not.toBe(first);
  });

  it('saves a request and reads it back unchanged', async () => {
    const request = aContactRequest({ id: repository.nextId() });

    await repository.save(request);
    const found = await repository.findById(request.id);

    expect(found?.toProps()).toEqual(request.toProps());
  });

  it('stores a request without a phone', async () => {
    const request = aContactRequest({ id: repository.nextId(), phone: null });

    await repository.save(request);
    const found = await repository.findById(request.id);

    expect(found?.phone).toBeNull();
  });

  it('writes the expected columns', async () => {
    const request = aContactRequest({ id: repository.nextId() });

    await repository.save(request);
    const [row] = await dataSource.query<Array<Record<string, unknown>>>(
      'SELECT status, email, consent_at FROM contact_requests WHERE id = ?',
      [request.id],
    );

    expect(row.status).toBe('pending');
    expect(row.email).toBe(request.email);
    expect(row.consent_at).toEqual(request.consentAt);
  });

  it('returns null for an unknown id', async () => {
    expect(await repository.findById(repository.nextId())).toBeNull();
  });
});
