// Data source for the TypeORM CLI. The migration scripts in package.json
// run it from the build output: dist/database/data-source.js.
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { databaseConfigFromEnv, databaseOptions } from './database-options.js';

export default new DataSource({
  ...databaseOptions(databaseConfigFromEnv((key) => process.env[key])),
  entities: [join(import.meta.dirname, '../**/*.orm-entity.js')],
});
