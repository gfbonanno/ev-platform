import { MySqlContainer, StartedMySqlContainer } from '@testcontainers/mysql';
import { DataSource } from 'typeorm';
import type { TestProject } from 'vitest/node';
import { databaseOptions } from '../../src/database/database-options.js';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

let container: StartedMySqlContainer | undefined;

/**
 * Starts a throwaway MySQL in Docker once for the whole integration run,
 * applies the migrations and hands the connection URL to the test workers.
 */
export async function setup(project: TestProject): Promise<void> {
  container = await new MySqlContainer('mysql:8.4')
    .withDatabase('ev_platform_test')
    .withUsername('ev')
    .withUserPassword('ev')
    .start();

  const databaseUrl = container.getConnectionUri();

  const dataSource = new DataSource(
    databaseOptions({ url: databaseUrl, allowPublicKeyRetrieval: true }),
  );
  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();

  project.provide('databaseUrl', databaseUrl);
}

export async function teardown(): Promise<void> {
  await container?.stop();
}
