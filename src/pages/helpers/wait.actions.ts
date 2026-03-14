import { type Page, type Locator } from '@playwright/test';
import { TestConfig } from '../../config/test.config';

/**
 * Wait/synchronization actions.
 * Handles element waits, network waits, and response waits.
 */
export class WaitActions {
  constructor(private readonly page: Page, private readonly pageName: string) {}

  async forElement(
    locator: Locator,
    state: 'visible' | 'hidden' | 'attached' | 'detached' = 'visible',
    timeout?: number,
  ): Promise<void> {
    await locator.waitFor({
      state,
      timeout: timeout ?? TestConfig.timeouts.default,
    });
  }

  async forResponse(urlPattern: string | RegExp, timeout?: number): Promise<void> {
    await this.page.waitForResponse(urlPattern, {
      timeout: timeout ?? TestConfig.timeouts.api,
    });
  }

  async forRequest(urlPattern: string | RegExp, timeout?: number): Promise<void> {
    await this.page.waitForRequest(urlPattern, {
      timeout: timeout ?? TestConfig.timeouts.api,
    });
  }

  async forNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async forSelector(selector: string, state: 'visible' | 'hidden' = 'visible', timeout?: number): Promise<void> {
    await this.page.locator(selector).waitFor({
      state,
      timeout: timeout ?? TestConfig.timeouts.default,
    });
  }

  /**
   * Wait for a condition to be true (polling).
   * Prefer Playwright built-in waits — use this as a last resort.
   */
  async forCondition(
    conditionFn: () => Promise<boolean>,
    options: { timeout?: number; interval?: number; message?: string } = {},
  ): Promise<void> {
    const { timeout = TestConfig.timeouts.default, interval = 250, message = 'Condition not met' } = options;
    const start = Date.now();

    while (Date.now() - start < timeout) {
      if (await conditionFn()) return;
      await this.page.waitForTimeout(interval);
    }

    throw new Error(`[${this.pageName}] Timeout: ${message} (waited ${timeout}ms)`);
  }

  /** Hard wait — use sparingly, always prefer explicit waits */
  async forTimeout(ms: number): Promise<void> {
    console.warn(`[${this.pageName}] Hard wait: ${ms}ms — consider explicit waits`);
    await this.page.waitForTimeout(ms);
  }
}