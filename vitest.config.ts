import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // cli.ts is I/O wiring only (no logic), exercised by `npm run verify` and the e2e run.
      exclude: ['**/*.test.ts', 'src/**/test-helpers.ts', 'src/cli.ts'],
      reporter: ['text-summary', 'text'],
      thresholds: { perFile: true, lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
