import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: ['**/*.@(spec|test).?(c|m)[jt]s?(x)', '**/atelier/{session,double}.qa.ts'],
  timeout: 90000,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4173',
  },
});
