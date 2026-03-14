import { type Page, type Locator } from '@playwright/test';
import type { ActionOptions } from '../../types/page.types';
import { TestConfig } from '../../config/test.config';
import { createLogger } from '../../utils/logger';

/**
 * Element interaction actions.
 * Handles clicks, fills, selections, checkboxes, hovers, file uploads.
 */
export class ElementActions {
  private readonly log;

  constructor(private readonly page: Page, pageName: string) {
    this.log = createLogger(pageName);
  }

  async click(locator: Locator, options?: ActionOptions): Promise<void> {
    const timeout = options?.timeout ?? TestConfig.timeouts.action;
    await locator.waitFor({ state: 'visible', timeout });
    this.log.debug(`Click: ${locator}`);
    await locator.click({ timeout, force: options?.force, noWaitAfter: options?.noWaitAfter });
  }

  async doubleClick(locator: Locator, options?: ActionOptions): Promise<void> {
    const timeout = options?.timeout ?? TestConfig.timeouts.action;
    await locator.waitFor({ state: 'visible', timeout });
    await locator.dblclick({ timeout });
  }

  async fill(locator: Locator, value: string, options?: ActionOptions): Promise<void> {
    const timeout = options?.timeout ?? TestConfig.timeouts.action;
    await locator.waitFor({ state: 'visible', timeout });
    const display = options?.sensitive
      ? '[REDACTED]'
      : `"${value.substring(0, 20)}${value.length > 20 ? '…' : ''}"`;
    this.log.debug(`Fill: ${locator} → ${display}`);
    await locator.fill(value, { timeout, noWaitAfter: options?.noWaitAfter });
  }

  async type(locator: Locator, value: string, delay = 50): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.pressSequentially(value, { delay });
  }

  async clear(locator: Locator): Promise<void> {
    await locator.fill('');
  }

  async selectOption(
    locator: Locator,
    option: string | { label?: string; value?: string; index?: number },
  ): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.selectOption(option);
  }

  async check(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.check();
  }

  async uncheck(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.uncheck();
  }

  async hover(locator: Locator, options?: ActionOptions): Promise<void> {
    const timeout = options?.timeout ?? TestConfig.timeouts.action;
    await locator.waitFor({ state: 'visible', timeout });
    await locator.hover({ timeout });
  }

  async uploadFile(locator: Locator, filePath: string | string[]): Promise<void> {
    await locator.setInputFiles(filePath);
  }

  async scrollTo(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }
}