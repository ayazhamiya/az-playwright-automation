import { test as base, type Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { LoginPage } from '../pages/login.page';
import { TestConfig } from '../config/test.config';
import { createLogger } from '../utils/logger';
import type { UserCredentials } from '../types/test-data.types';

const log = createLogger('AuthFixture');

/**
 * Auth fixture type — provides pre-authenticated contexts.
 */
export type AuthFixtures = {
  /** A page that is already logged in using default credentials */
  authenticatedPage: Page;
  /** Login helper — call with any credentials to get a logged-in page */
  loginAs: (credentials: UserCredentials) => Promise<Page>;
};

/**
 * Auth worker fixture — runs once per worker, not per test.
 * Creates and caches the storage state so login only happens once.
 */
export type AuthWorkerFixtures = {
  /** Path to the cached auth storage state */
  storageStatePath: string;
};

export const authTest = base.extend<AuthFixtures, AuthWorkerFixtures>({

  // ─── Worker-scoped: Auth state (runs once per worker) ────

  storageStatePath: [
    async ({ browser }, use) => {
      const storagePath = path.resolve(TestConfig.auth.storageStatePath);
      const storageDir = path.dirname(storagePath);

      // Create directory if it doesn't exist
      if (!fs.existsSync(storageDir)) {
        fs.mkdirSync(storageDir, { recursive: true });
      }

      // Reuse existing storage state if it exists and is within the configured TTL
      if (fs.existsSync(storagePath)) {
        const stats = fs.statSync(storagePath);
        const ageMs = Date.now() - stats.mtimeMs;

        if (ageMs < TestConfig.auth.cacheTtlMs) {
          log.info('Reusing cached storage state');
          await use(storagePath);
          return;
        }
        log.info(`Cached storage state expired (age: ${Math.round(ageMs / 1000)}s), refreshing`);
      }

      // Perform fresh login
      log.info('Creating new storage state...');
      const context = await browser.newContext();
      const page = await context.newPage();
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.login(TestConfig.auth.username, TestConfig.auth.password);

      // Wait for auth to complete (adjust selector to your app)
      await page.waitForURL('**/*', { timeout: TestConfig.timeouts.navigation });

      // Save storage state
      await context.storageState({ path: storagePath });
      log.info(`Storage state saved: ${storagePath}`);

      await context.close();
      await use(storagePath);
    },
    { scope: 'worker' },
  ],

  // ─── Test-scoped: Pre-authenticated page ──────────

  authenticatedPage: async ({ browser, storageStatePath }, use) => {
    const context = await browser.newContext({
      storageState: storageStatePath,
      viewport: TestConfig.browser.viewport,
      locale: TestConfig.browser.locale,
      timezoneId: TestConfig.browser.timezoneId,
    });

    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  // ─── Test-scoped: Login as any user ───────────────

  loginAs: async ({ browser }, use) => {
    const pages: Page[] = [];

    const loginAsUser = async (credentials: UserCredentials): Promise<Page> => {
      const context = await browser.newContext({
        viewport: TestConfig.browser.viewport,
        locale: TestConfig.browser.locale,
        timezoneId: TestConfig.browser.timezoneId,
      });

      const page = await context.newPage();
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.login(credentials.username, credentials.password);

      pages.push(page);
      return page;
    };

    await use(loginAsUser);

    // Cleanup: close all pages created during the test
    for (const page of pages) {
      await page.context().close();
    }
  },
});