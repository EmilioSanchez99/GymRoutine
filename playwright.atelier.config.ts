import { defineConfig, devices } from '@playwright/test';

const origin = 'http://127.0.0.1:4175';

export default defineConfig({
  testDir: './e2e/atelier',
  testMatch: 'lab.qa.ts',
  workers: 1,
  use: { baseURL: origin },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'node node_modules/vite/bin/vite.js preview --outDir .local/atelier/browser --host 127.0.0.1 --port 4175 --strictPort',
    url: origin,
  },
});

