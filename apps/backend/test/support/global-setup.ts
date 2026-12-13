import { MySqlContainer, StartedMySqlContainer } from '@testcontainers/mysql';
import {
  GenericContainer,
  type StartedTestContainer,
  Wait,
} from 'testcontainers';
import { DataSource } from 'typeorm';
import type { TestProject } from 'vitest/node';
import { databaseOptions } from '../../src/database/database-options.js';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
    smtpUrl: string;
    mailpitUrl: string;
  }
}

let mysql: StartedMySqlContainer | undefined;
let mailpit: StartedTestContainer | undefined;

const MAILPIT_SMTP_PORT = 1025;
const MAILPIT_HTTP_PORT = 8025;

/**
 * Starts the Docker services once for the whole integration run:
 * a throwaway MySQL with the migrations applied, and Mailpit as the SMTP
 * server. Hands their addresses to the test workers.
 */
export async function setup(project: TestProject): Promise<void> {
  [mysql, mailpit] = await Promise.all([
    new MySqlContainer('mysql:8.4')
      .withDatabase('ev_platform_test')
      .withUsername('ev')
      .withUserPassword('ev')
      .start(),
    new GenericContainer('axllent/mailpit:v1.20')
      .withExposedPorts(MAILPIT_SMTP_PORT, MAILPIT_HTTP_PORT)
      .withWaitStrategy(Wait.forHttp('/livez', MAILPIT_HTTP_PORT))
      .start(),
  ]);

  const databaseUrl = mysql.getConnectionUri();

  const dataSource = new DataSource(
    databaseOptions({ url: databaseUrl, allowPublicKeyRetrieval: true }),
  );
  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();

  project.provide('databaseUrl', databaseUrl);
  const host = mailpit.getHost();
  project.provide(
    'smtpUrl',
    `smtp://${host}:${mailpit.getMappedPort(MAILPIT_SMTP_PORT)}`,
  );
  project.provide(
    'mailpitUrl',
    `http://${host}:${mailpit.getMappedPort(MAILPIT_HTTP_PORT)}`,
  );
}

export async function teardown(): Promise<void> {
  await Promise.all([mysql?.stop(), mailpit?.stop()]);
}
