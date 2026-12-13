import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateContactRequests1765623600000 implements MigrationInterface {
  name = 'CreateContactRequests1765623600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE contact_requests (
        id CHAR(36) NOT NULL,
        name VARCHAR(120) NOT NULL,
        surname VARCHAR(120) NOT NULL,
        email VARCHAR(254) NOT NULL,
        birth_date DATE NULL,
        instagram VARCHAR(255) NOT NULL,
        status VARCHAR(16) NOT NULL DEFAULT 'pending',
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (id),
        INDEX idx_contact_requests_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE contact_requests');
  }
}
