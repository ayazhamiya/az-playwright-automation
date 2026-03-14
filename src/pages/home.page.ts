import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { NavbarComponent } from './components/navbar.component';
import { ModalComponent } from './components/modal.component';

export class HomePage extends BasePage {
  // ─── Components ───────────────────────────────────
  readonly navbar: NavbarComponent;
  readonly welcomeModal: ModalComponent;

  // ─── Locators ─────────────────────────────────────
  readonly welcomeHeading: Locator;
  readonly dashboardCards: Locator;
  readonly quickActions: Locator;

  constructor(page: Page) {
    super(page, { name: 'HomePage', path: '/', description: 'Application home/dashboard page' });
    this.navbar = new NavbarComponent(page);
    this.welcomeModal = new ModalComponent(page, '[data-testid="welcome-modal"]');
    this.welcomeHeading = page.locator('[data-testid="welcome-heading"]');
    this.dashboardCards = page.locator('[data-testid="dashboard-card"]');
    this.quickActions = page.locator('[data-testid="quick-actions"]');
  }

  // ─── Actions ──────────────────────────────────────

  async dismissWelcomeModal(): Promise<void> {
    if (await this.state.isVisible(this.welcomeModal.root)) {
      await this.welcomeModal.close();
    }
  }

  async getWelcomeText(): Promise<string> {
    return this.state.getText(this.welcomeHeading);
  }

  async getDashboardCardCount(): Promise<number> {
    return this.state.getCount(this.dashboardCards);
  }

  async searchFromNavbar(term: string): Promise<void> {
    await this.navbar.search(term);
  }

  // ─── Assertions ───────────────────────────────────

  async assertIsLoaded(): Promise<void> {
    await this.assert.elementVisible(this.welcomeHeading);
    await this.assert.url(/\//);
    console.log(`[${this.meta.name}] Page loaded successfully`);
  }
}