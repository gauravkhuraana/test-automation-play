import { defineConfig, devices } from '@playwright/test'

// By default the tests build-and-serve this repo locally (npm run build first).
// To run them against the live site instead:
//   BASE_URL=https://gauravkhurana.com/test-automation-play/ npx playwright test
const liveUrl = process.env.BASE_URL
const baseURL = liveUrl ?? 'http://localhost:4173/test-automation-play/'

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: liveUrl
    ? undefined
    : {
        command: 'npm run preview -- --port 4173 --strictPort',
        url: 'http://localhost:4173/test-automation-play/',
        reuseExistingServer: !process.env.CI,
      },
})
