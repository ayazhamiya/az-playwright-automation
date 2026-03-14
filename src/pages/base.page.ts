import { type Page } from '@playwright/test';
import type { PageMeta } from '../types/page.types';
import { ElementActions } from './helpers/element.actions';
import { ElementState } from './helpers/element.state';
import { NavigationActions } from './helpers/navigation.actions';
import { WaitActions } from './helpers/wait.actions';
import { AssertionActions } from './helpers/assertion.actions';
import { KeyboardActions } from './helpers/keyboard.actions';
import { TestConfig } from '../config/test.config';
import { createLogger } from '../utils/logger';

/**
 * Base Page — thin composition layer.
 *
 * Instead of a god-class with 30+ methods, this composes
 * focused action modules. Pages access helpers via:
 *   this.actions.click(...)
 *   this.nav.goto(...)
 *   this.wait.forElement(...)
 *   this.assert.url(...)
 *
 * Subclasses pass metadata via super():
 *   constructor(page: Page) {
 *     super(page, { name: 'MyPage', path: '/path', description: '...' });
 *   }
 */
export abstract class BasePage {
  readonly page: Page;
  readonly meta: PageMeta;

  // ─── Composed Helpers ─────────────────────────────
  readonly actions: ElementActions;
  readonly state: ElementState;
  readonly nav: NavigationActions;
  readonly wait: WaitActions;
  readonly assert: AssertionActions;
  readonly keyboard: KeyboardActions;
  protected readonly log: ReturnType<typeof createLogger>;

  constructor(page: Page, meta: PageMeta) {
    this.page = page;
    this.meta = meta;
    this.log = createLogger(meta.name);

    this.actions = new ElementActions(page, meta.name);
    this.state = new ElementState(page);
    this.nav = new NavigationActions(page, meta.name);
    this.wait = new WaitActions(page, meta.name);
    this.assert = new AssertionActions(page, meta.name);
    this.keyboard = new KeyboardActions(page);
  }

  /** Navigate to this page's own path */
  async navigate(): Promise<void> {
    await this.nav.goto(this.meta.path);
  }

  /** Take a full-page screenshot */
  async takeScreenshot(name: string): Promise<Buffer> {
    const screenshot = await this.page.screenshot({
      path: `${TestConfig.reporting.outputDir}/screenshots/${name}.png`,
      fullPage: true,
    });
    this.log.info(`Screenshot: ${name}.png`);
    return screenshot;
  }
}
