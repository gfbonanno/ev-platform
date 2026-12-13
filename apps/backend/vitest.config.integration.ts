import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.integration-spec.ts'],
    // Starts MySQL with Testcontainers once per run. Docker must be running.
    globalSetup: ['./test/support/global-setup.ts'],
    setupFiles: ['./test/support/setup-env.ts'],
    hookTimeout: 120_000,
    // The test files share one database, so they run one after another.
    fileParallelism: false,
  },
});
