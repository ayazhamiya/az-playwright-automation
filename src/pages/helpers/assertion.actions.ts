import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Page-level assertion helpers.
 * Wraps Playwright expect for consistent assertion patterns.
 */
export class AssertionActions {
  constructor(private readonly page: Page, private readonly pageName: string) {}

  async url(expected: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(expected);
  }

  async title(expected: string | RegExp): Promise<void> {
    await expect(this.page).toHaveTitle(expected);
  }

  async elementVisible(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeVisible({ timeout });
  }

  async elementHidden(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeHidden({ timeout });
  }

  async elementText(locator: Locator, expected: string | RegExp, timeout?: number): Promise<void> {
    if (typeof expected === 'string') {
      await expect(locator).toHaveText(expected, { timeout });
    } else {
      await expect(locator).toHaveText(expected, { timeout });
    }
  }

  async elementContainsText(locator: Locator, expected: string | RegExp, timeout?: number): Promise<void> {
    await expect(locator).toContainText(expected, { timeout });
  }

  async elementValue(locator: Locator, expected: string | RegExp, timeout?: number): Promise<void> {
    await expect(locator).toHaveValue(expected, { timeout });
  }

  async elementEnabled(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeEnabled({ timeout });
  }

  async elementDisabled(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeDisabled({ timeout });
  }

  async elementChecked(locator: Locator, timeout?: number): Promise<void> {
    await expect(locator).toBeChecked({ timeout });
  }

  async elementCount(locator: Locator, expected: number): Promise<void> {
    await expect(locator).toHaveCount(expected);
  }

  async elementAttribute(locator: Locator, name: string, value: string | RegExp): Promise<void> {
    await expect(locator).toHaveAttribute(name, value);
  }
}