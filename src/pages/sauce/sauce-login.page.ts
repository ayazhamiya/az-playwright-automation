// src/pages/sauce/sauce-login.page.ts
import { type Page, type Locator } from '@playwright/test';
import { BasePage } from '../base.page';

/**
 * SauceDemo login page — https://www.saucedemo.com/
 * Used as a working demo page for the framework template.
 */
export class SauceLoginPage extends BasePage {
  // ─── Locators ─────────────────────────────────────
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorContainer: Locator;
  readonly errorCloseButton: Locator;

  constructor(page: Page) {
    super(page, { name: 'SauceLoginPage', path: '/', description: 'SauceDemo login page' });
    this.usernameInput = page.locator('#user-name');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#login-button');
    this.errorContainer = page.locator('[data-test="error"]');
    this.errorCloseButton = page.locator('.error-button');
  }

  // ─── Actions ──────────────────────────────────────

  async login(username: string, password: string): Promise<void> {
    this.log.info(`Logging in as: ${username}`);
    await this.actions.fill(this.usernameInput, username);
    await this.actions.fill(this.passwordInput, password, { sensitive: true });
    await this.actions.click(this.loginButton);
  }

  async dismissError(): Promise<void> {
    await this.actions.click(this.errorCloseButton);
  }

  // ─── State ────────────────────────────────────────

  async getErrorMessage(): Promise<string> {
    await this.wait.forElement(this.errorContainer, 'visible');
    return this.state.getText(this.errorContainer);
  }

  async isErrorVisible(): Promise<boolean> {
    return this.state.isVisible(this.errorContainer);
  }
}
