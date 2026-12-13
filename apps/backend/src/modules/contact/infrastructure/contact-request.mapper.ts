import {
  ContactRequest,
  ContactRequestStatus,
} from '../domain/contact-request.js';
import { ContactRequestOrmEntity } from './contact-request.orm-entity.js';

export const ContactRequestMapper = {
  toOrm(request: ContactRequest): ContactRequestOrmEntity {
    const row = new ContactRequestOrmEntity();
    Object.assign(row, request.toProps());
    return row;
  },

  toDomain(row: ContactRequestOrmEntity): ContactRequest {
    return ContactRequest.restore({
      id: row.id,
      name: row.name,
      surname: row.surname,
      email: row.email,
      birthDate: row.birthDate,
      instagram: row.instagram,
      status: row.status as ContactRequestStatus,
      createdAt: row.createdAt,
    });
  },
};
