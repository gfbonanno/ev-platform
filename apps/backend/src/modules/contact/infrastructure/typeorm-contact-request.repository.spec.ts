import { aContactRequest, aTypeOrmRepositoryMock } from '@test/fixtures/index.js';
import { ContactRequestMapper } from './contact-request.mapper.js';
import { ContactRequestOrmEntity } from './contact-request.orm-entity.js';
import { TypeOrmContactRequestRepository } from './typeorm-contact-request.repository.js';

describe('TypeOrmContactRequestRepository', () => {
  it('saves the request as a table row', async () => {
    const rows = aTypeOrmRepositoryMock<ContactRequestOrmEntity>();
    const repository = new TypeOrmContactRequestRepository(rows.repository);
    const request = aContactRequest();

    await repository.save(request);

    expect(rows.save).toHaveBeenCalledWith(ContactRequestMapper.toOrm(request));
  });

  it('finds a request by id', async () => {
    const request = aContactRequest();
    const rows = aTypeOrmRepositoryMock<ContactRequestOrmEntity>();
    rows.findOneBy.mockResolvedValue(ContactRequestMapper.toOrm(request));
    const repository = new TypeOrmContactRequestRepository(rows.repository);

    const found = await repository.findById(request.id);

    expect(rows.findOneBy).toHaveBeenCalledWith({ id: request.id });
    expect(found?.toProps()).toEqual(request.toProps());
  });

  it('returns null when no row matches', async () => {
    const rows = aTypeOrmRepositoryMock<ContactRequestOrmEntity>();
    const repository = new TypeOrmContactRequestRepository(rows.repository);

    expect(await repository.findById('missing')).toBeNull();
  });
});
