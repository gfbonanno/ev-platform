import { aContactRequest } from '@test/fixtures/index.js';
import { ContactRequestMapper } from './contact-request.mapper.js';
import { ContactRequestOrmEntity } from './contact-request.orm-entity.js';

describe('ContactRequestMapper', () => {
  it('given a domain request, when it is mapped to the table, should copy every field to the row', () => {
    const request = aContactRequest();

    const row = ContactRequestMapper.toOrm(request);

    expect(row).toBeInstanceOf(ContactRequestOrmEntity);
    expect(row).toMatchObject(request.toProps());
  });

  it('given a mapped row, when it is mapped back, should give the same domain request', () => {
    const request = aContactRequest({ birthDate: null });

    const restored = ContactRequestMapper.toDomain(
      ContactRequestMapper.toOrm(request),
    );

    expect(restored.toProps()).toEqual(request.toProps());
  });
});
