// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import { TestConfig } from './src/config/test.config';

export default defineConfig({
  testDir: './tests',
  outputDir: TestConfig.reporting.outputDir,

  /* Fail the build on CI if you accidentally left test.only */
  forbidOnly: !!process.env.CI,

  /* Retries */
  retries: TestConfig.execution.retries,

  /* Parallel workers */
  workers: TestConfig.execution.workers,

  /* Timeouts */
  timeout: TestConfig.timeouts.default,
  expect: {
    timeout: TestConfig.timeouts.short,
  },

  /* Reporter configuration */
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'reports/html' }],
    ...(TestConfig.reporting.allure
      ? [['allure-playwright', { outputFolder: 'allure-results' }] as const]
      : []),
    ...(TestConfig.ai.failureAnalysis
      ? [['./src/reporters/ai-failure.reporter.ts'] as const]
      : []),
    ...(TestConfig.elk.enabled
      ? [['./src/reporters/elk.reporter.ts'] as const]
      : []),
  ],

  /* Shared settings for all projects */
  use: {
    baseURL: TestConfig.urls.app,
    headless: TestConfig.browser.headless,
    viewport: TestConfig.browser.viewport,
    locale: TestConfig.browser.locale,
    timezoneId: TestConfig.browser.timezoneId,

    /* Action timeouts */
    actionTimeout: TestConfig.timeouts.action,
    navigationTimeout: TestConfig.timeouts.navigation,

    /* Artifacts */
    screenshot: TestConfig.reporting.screenshot,
    video: TestConfig.reporting.video,
    trace: TestConfig.reporting.trace,

    /* Extra */
    ignoreHTTPSErrors: true,
  },

  /* Projects — browser matrix */
  projects: [
    // ─── Setup: Auth ──────────────────────────────
    {
      name: 'auth-setup',
      testMatch: /.*\.setup\.ts/,
    },

    // ─── Chrome ───────────────────────────────────
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: TestConfig.browser.viewport,
      },
    },

    // ─── Firefox ──────────────────────────────────
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: TestConfig.browser.viewport,
      },
    },

    // ─── Safari ───────────────────────────────────
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        viewport: TestConfig.browser.viewport,
      },
    },

    // ─── Mobile Chrome ────────────────────────────
    {
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 7'],
      },
    },

    // ─── Mobile Safari ────────────────────────────
    {
      name: 'mobile-safari',
      use: {
        ...devices['iPhone 14'],
      },
    },

    // ─── API Tests (no browser needed) ────────────
    {
      name: 'api',
      testMatch: /.*\/api\/.*\.spec\.ts/,
      use: {
        baseURL: TestConfig.urls.api,
      },
    },
  ],
});
