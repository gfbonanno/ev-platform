import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import { ContactRequest } from '../domain/contact-request.js';
import { ContactRequestRepository } from '../domain/contact-request.repository.js';
import { ContactRequestMapper } from './contact-request.mapper.js';
import { ContactRequestOrmEntity } from './contact-request.orm-entity.js';

/** MySQL implementation of the contact request port, through TypeORM. */
export class TypeOrmContactRequestRepository
  implements ContactRequestRepository
{
  constructor(private readonly rows: Repository<ContactRequestOrmEntity>) {}

  nextId(): string {
    return randomUUID();
  }

  async save(request: ContactRequest): Promise<void> {
    await this.rows.save(ContactRequestMapper.toOrm(request));
  }

  async findById(id: string): Promise<ContactRequest | null> {
    const row = await this.rows.findOneBy({ id });
    return row ? ContactRequestMapper.toDomain(row) : null;
  }
}
