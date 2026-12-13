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

  @Column({ type: 'varchar', length: 120 })
  surname: string;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  /** TypeORM reads a MySQL DATE as the string "YYYY-MM-DD". */
  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate: string | null;

  @Column({ type: 'varchar', length: 255 })
  instagram: string;

  @Column({ type: 'varchar', length: 16, default: 'pending' })
  status: string;

  @Column({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt: Date;
}
