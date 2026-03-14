import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  // ─── Locators ─────────────────────────────────────
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly forgotPasswordLink: Locator;
  readonly errorMessage: Locator;
  readonly loadingSpinner: Locator;

  constructor(page: Page) {
    super(page, { name: 'LoginPage', path: '/login', description: 'User authentication page' });
    this.usernameInput = page.locator('[data-testid="login-username"]');
    this.passwordInput = page.locator('[data-testid="login-password"]');
    this.loginButton = page.locator('[data-testid="login-submit"]');
    this.rememberMeCheckbox = page.locator('[data-testid="login-remember-me"]');
    this.forgotPasswordLink = page.locator('[data-testid="login-forgot-password"]');
    this.errorMessage = page.locator('[data-testid="login-error"]');
    this.loadingSpinner = page.locator('[data-testid="login-loading"]');
  }

  // ─── Actions ──────────────────────────────────────

  async login(username: string, password: string): Promise<void> {
    console.log(`[${this.meta.name}] Logging in as: ${username}`);
    await this.actions.fill(this.usernameInput, username);
    await this.actions.fill(this.passwordInput, password);
    await this.actions.click(this.loginButton);
    await this.wait.forElement(this.loadingSpinner, 'hidden');
  }

  async loginWithRememberMe(username: string, password: string): Promise<void> {
    await this.actions.fill(this.usernameInput, username);
    await this.actions.fill(this.passwordInput, password);
    await this.actions.check(this.rememberMeCheckbox);
    await this.actions.click(this.loginButton);
  }

  // ─── State Checks ────────────────────────────────

  async getErrorMessage(): Promise<string> {
    await this.wait.forElement(this.errorMessage, 'visible');
    return this.state.getText(this.errorMessage);
  }

  async isLoginButtonEnabled(): Promise<boolean> {
    return this.state.isEnabled(this.loginButton);
  }
}