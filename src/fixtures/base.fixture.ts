import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { HomePage } from '../pages/home.page';
import { SauceLoginPage } from '../pages/sauce/sauce-login.page';
import { SauceProductsPage } from '../pages/sauce/sauce-products.page';
import { SauceCartPage } from '../pages/sauce/sauce-cart.page';
import type { TestMeta } from '../types/test-data.types';

/**
 * Base fixture type — declares all injectable page objects.
 * Extend this when adding new pages to the framework.
 */
export type BaseFixtures = {
  // ─── Template pages (swap in your own app's pages) ────────
  /** Login page object */
  loginPage: LoginPage;
  /** Home page object */
  homePage: HomePage;

  // ─── SauceDemo demo pages ──────────────────────────────────
  /** SauceDemo login page (working demo) */
  sauceLoginPage: SauceLoginPage;
  /** SauceDemo products/inventory page (working demo) */
  sauceProductsPage: SauceProductsPage;
  /** SauceDemo shopping cart page (working demo) */
  sauceCartPage: SauceCartPage;

  /** Test metadata (name, tags, timing) */
  testMeta: TestMeta;
};

/**
 * Base test with page object injection.
 *
 * Usage in tests:
 *   import { test, expect } from '@fixtures';
 *   test('example', async ({ sauceLoginPage, sauceProductsPage }) => { ... })
 *
 * Each page object is lazily created per-test — fresh instance every time.
 */
export const baseTest = base.extend<BaseFixtures>({
  // ─── Template Page Objects ────────────────────────────────

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  // ─── SauceDemo Page Objects ───────────────────────────────

  sauceLoginPage: async ({ page }, use) => {
    await use(new SauceLoginPage(page));
  },

  sauceProductsPage: async ({ page }, use) => {
    await use(new SauceProductsPage(page));
  },

  sauceCartPage: async ({ page }, use) => {
    await use(new SauceCartPage(page));
  },

  // ─── Test Metadata ────────────────────────────────────────

  testMeta: async ({}, use, testInfo) => {
    const meta: TestMeta = {
      testName: testInfo.title,
      tags: testInfo.tags,
      startTime: Date.now(),
    };
    await use(meta);
  },
});
