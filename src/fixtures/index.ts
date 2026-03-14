import { mergeTests } from '@playwright/test';
import { baseTest, type BaseFixtures } from './base.fixture';
import { authTest, type AuthFixtures, type AuthWorkerFixtures } from './auth.fixture';
import { apiTest, type ApiFixtures } from './api.fixture';

/**
 * Merged test object — combines ALL fixtures into a single import.
 *
 * Usage in test files:
 *   import { test, expect } from '../../src/fixtures';
 *
 *   test('example', async ({ sauceLoginPage, sauceProductsPage, apiContext }) => {
 *     // All fixtures available!
 *   });
 */
export const test = mergeTests(baseTest, authTest, apiTest);

// Re-export expect for convenience
export { expect } from '@playwright/test';

// Re-export types for test files that need them
export type { BaseFixtures } from './base.fixture';
export type { AuthFixtures, AuthWorkerFixtures } from './auth.fixture';
export type { ApiFixtures } from './api.fixture';