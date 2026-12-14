import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Next.js requires "jsx": "preserve" in tsconfig, which would leave JSX
  // untransformed under Vitest; force the automatic runtime here so tests
  // can import .tsx components.
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  test: {
    globals: false,
    environment: 'node',
    include: ['tests/**/*.test.ts', 'scripts/**/*.test.mjs'],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      enabled: true,
      reporter: ['text', 'json', 'json-summary'],
      include: ['src/domain/**/*.ts', 'src/data/**/*.ts', 'src/i18n/**/*.ts', 'src/lib/**/*.ts', 'src/config/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/data/generated/**', 'src/data/sample.ts', 'src/config/**', 'src/i18n/messages.ts', 'src/lib/load-wardrobe.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
