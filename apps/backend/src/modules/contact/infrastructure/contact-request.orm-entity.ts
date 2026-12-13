import { Column, Entity, PrimaryColumn } from 'typeorm';

/**
 * The `contact_requests` table as TypeORM sees it. Only the infrastructure
 * layer knows this class: the mapper turns it into the domain entity.
 * The schema itself comes from the migrations, never from synchronize.
 */
@Entity({ name: 'contact_requests' })
export class ContactRequestOrmEntity {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  phone: string | null;

  @Column({ type: 'text' })
  message: string;

  @Column({ name: 'consent_at', type: 'datetime', precision: 3 })
  consentAt: Date;

  @Column({ type: 'varchar', length: 16, default: 'pending' })
  status: string;

  @Column({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt: Date;
}
