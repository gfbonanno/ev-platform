import { aContactRequest } from '@test/fixtures/index.js';
import { ContactRequestMapper } from './contact-request.mapper.js';
import { ContactRequestOrmEntity } from './contact-request.orm-entity.js';

describe('ContactRequestMapper', () => {
  it('maps a domain request to a table row', () => {
    const request = aContactRequest();

    const row = ContactRequestMapper.toOrm(request);

    expect(row).toBeInstanceOf(ContactRequestOrmEntity);
    expect(row).toMatchObject(request.toProps());
  });

  it('maps a row back to the same domain request', () => {
    const request = aContactRequest({ phone: null });

    const restored = ContactRequestMapper.toDomain(
      ContactRequestMapper.toOrm(request),
    );

    expect(restored.toProps()).toEqual(request.toProps());
  });
});
