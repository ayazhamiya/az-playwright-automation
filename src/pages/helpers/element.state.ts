import { type Page, type Locator } from '@playwright/test';

/**
 * Read-only element state queries.
 * Gets text, values, attributes, visibility — no mutations.
 */
export class ElementState {
  constructor(private readonly page: Page) {}

  async getText(locator: Locator): Promise<string> {
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent()) ?? '';
  }

  async getAllTexts(locator: Locator): Promise<string[]> {
    return locator.allTextContents();
  }

  async getValue(locator: Locator): Promise<string> {
    return locator.inputValue();
  }

  async getAttribute(locator: Locator, attribute: string): Promise<string | null> {
    return locator.getAttribute(attribute);
  }

  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled();
  }

  async isChecked(locator: Locator): Promise<boolean> {
    return locator.isChecked();
  }

  async getCount(locator: Locator): Promise<number> {
    return locator.count();
  }

  async getCssValue(locator: Locator, property: string): Promise<string> {
    return locator.evaluate((el, prop) => {
      return window.getComputedStyle(el).getPropertyValue(prop);
    }, property);
  }
}