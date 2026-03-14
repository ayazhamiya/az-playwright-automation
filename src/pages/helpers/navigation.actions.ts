import { type Page } from '@playwright/test';
import type { NavigationOptions } from '../../types/page.types';
import { TestConfig } from '../../config/test.config';
import { createLogger } from '../../utils/logger';

/**
 * Navigation actions.
 * Handles page navigation, URL management, and load states.
 */
export class NavigationActions {
  private readonly log;

  constructor(private readonly page: Page, pageName: string) {
    this.log = createLogger(pageName);
  }

  async goto(path: string, options?: NavigationOptions): Promise<void> {
    const url = path.startsWith('http') ? path : `${TestConfig.urls.app}${path}`;
    this.log.info(`Navigate: ${url}`);
    await this.page.goto(url, {
      timeout: options?.timeout ?? TestConfig.timeouts.navigation,
      waitUntil: options?.waitUntil ?? 'domcontentloaded',
    });
  }

  async waitForUrl(urlPattern: string | RegExp, timeout?: number): Promise<void> {
    await this.page.waitForURL(urlPattern, {
      timeout: timeout ?? TestConfig.timeouts.navigation,
    });
  }

  async waitForLoadState(
    state: 'load' | 'domcontentloaded' | 'networkidle' = 'domcontentloaded',
  ): Promise<void> {
    await this.page.waitForLoadState(state);
  }

  async reload(options?: NavigationOptions): Promise<void> {
    this.log.info('Reload');
    await this.page.reload({
      timeout: options?.timeout ?? TestConfig.timeouts.navigation,
      waitUntil: options?.waitUntil ?? 'domcontentloaded',
    });
  }

  async goBack(options?: NavigationOptions): Promise<void> {
    await this.page.goBack({
      timeout: options?.timeout ?? TestConfig.timeouts.navigation,
      waitUntil: options?.waitUntil,
    });
  }

  async goForward(options?: NavigationOptions): Promise<void> {
    await this.page.goForward({
      timeout: options?.timeout ?? TestConfig.timeouts.navigation,
      waitUntil: options?.waitUntil,
    });
  }

  get currentUrl(): string {
    return this.page.url();
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }
}