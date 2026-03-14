import { type Page, type Locator } from '@playwright/test';
import { BaseComponent } from './base.component';

export class NavbarComponent extends BaseComponent {
  // ─── Locators ─────────────────────────────────────
  readonly logo: Locator;
  readonly homeLink: Locator;
  readonly profileMenu: Locator;
  readonly logoutButton: Locator;
  readonly searchInput: Locator;
  readonly notificationBell: Locator;

  constructor(page: Page) {
    super(page, '[data-testid="navbar"]', 'NavbarComponent');

    this.logo = this.root.locator('[data-testid="navbar-logo"]');
    this.homeLink = this.root.locator('[data-testid="navbar-home"]');
    this.profileMenu = this.root.locator('[data-testid="navbar-profile-menu"]');
    this.logoutButton = this.root.locator('[data-testid="navbar-logout"]');
    this.searchInput = this.root.locator('[data-testid="navbar-search"]');
    this.notificationBell = this.root.locator('[data-testid="navbar-notifications"]');
  }

  async openProfileMenu(): Promise<void> {
    await this.actions.click(this.profileMenu);
  }

  async logout(): Promise<void> {
    await this.openProfileMenu();
    await this.actions.click(this.logoutButton);
  }

  async search(term: string): Promise<void> {
    await this.actions.fill(this.searchInput, term);
    await this.searchInput.press('Enter');
  }

  async getNotificationCount(): Promise<number> {
    const badge = this.notificationBell.locator('[data-testid="notification-count"]');
    if (await badge.isVisible()) {
      return parseInt((await this.state.getText(badge)) || '0', 10);
    }
    return 0;
  }
}