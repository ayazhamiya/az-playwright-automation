import { test as base, type APIRequestContext } from '@playwright/test';
import { TestConfig } from '../config/test.config';

/**
 * API fixture type — provides configured API request contexts.
 */
export type ApiFixtures = {
  /** Pre-configured API request context (no auth) */
  apiContext: APIRequestContext;
  /** API request context with auth headers */
  authenticatedApiContext: APIRequestContext;
};

export const apiTest = base.extend<ApiFixtures>({

  // ─── Public API context (no auth) ─────────────────

  apiContext: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: TestConfig.urls.api,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    await use(context);
    await context.dispose();
  },

  // ─── Authenticated API context ────────────────────

  authenticatedApiContext: async ({ playwright }, use) => {
    // Step 1: Get auth token via API login
    const loginContext = await playwright.request.newContext({
      baseURL: TestConfig.urls.api,
    });

    let authToken = '';

    try {
      const response = await loginContext.post('/auth/login', {
        data: {
          username: TestConfig.auth.username,
          password: TestConfig.auth.password,
        },
      });

      if (response.ok()) {
        const body = await response.json();
        authToken = body.token || body.accessToken || '';
      }
    } catch (error) {
      console.warn('[API Fixture] Auth login failed, proceeding without token:', error);
    } finally {
      await loginContext.dispose();
    }

    // Step 2: Create context with auth header
    const context = await playwright.request.newContext({
      baseURL: TestConfig.urls.api,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });

    await use(context);
    await context.dispose();
  },
});