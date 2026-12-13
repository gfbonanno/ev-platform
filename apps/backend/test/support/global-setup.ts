import { MySqlContainer, StartedMySqlContainer } from '@testcontainers/mysql';
import { DataSource } from 'typeorm';
import type { TestProject } from 'vitest/node';
import { databaseOptions } from '../../src/database/database-options.js';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

let mysql: StartedMySqlContainer | undefined;

/**
 * Starts the Docker services once for the whole integration run:
 * a throwaway MySQL with the migrations applied. Hands its address to the
 * test workers.
 */
export async function setup(project: TestProject): Promise<void> {
  mysql = await new MySqlContainer('mysql:8.4')
    .withDatabase('ev_platform_test')
    .withUsername('ev')
    .withUserPassword('ev')
    .start();

  const databaseUrl = mysql.getConnectionUri();

  const dataSource = new DataSource(
    databaseOptions({ url: databaseUrl, allowPublicKeyRetrieval: true }),
  );
  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();

  project.provide('databaseUrl', databaseUrl);
}

export async function teardown(): Promise<void> {
  await mysql?.stop();
}
