import { type Page, type Locator } from '@playwright/test';
import { ElementActions } from '../helpers/element.actions';
import { ElementState } from '../helpers/element.state';
import { WaitActions } from '../helpers/wait.actions';
import { createLogger } from '../../utils/logger';

/**
 * Base Component — reusable UI fragments (navbar, modals, etc.)
 * Components are scoped to a root locator for isolation.
 * Subclasses access interaction helpers via:
 *   this.actions.click(...)
 *   this.state.getText(...)
 *   this.wait.forElement(...)
 */
export abstract class BaseComponent {
  readonly page: Page;
  readonly root: Locator;

  // ─── Composed Helpers ─────────────────────────────
  protected readonly actions: ElementActions;
  protected readonly state: ElementState;
  protected readonly wait: WaitActions;
  protected readonly log: ReturnType<typeof createLogger>;

  constructor(page: Page, rootSelector: string, name?: string) {
    this.page = page;
    this.root = page.locator(rootSelector);

    const displayName = name ?? rootSelector;
    this.log = createLogger(displayName);
    this.actions = new ElementActions(page, displayName);
    this.state = new ElementState(page);
    this.wait = new WaitActions(page, displayName);
  }

  /** Check if this component is visible on the page */
  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }

  /** Wait for this component to appear */
  async waitForVisible(timeout?: number): Promise<void> {
    await this.root.waitFor({ state: 'visible', timeout });
  }

  /** Wait for this component to disappear */
  async waitForHidden(timeout?: number): Promise<void> {
    await this.root.waitFor({ state: 'hidden', timeout });
  }
}