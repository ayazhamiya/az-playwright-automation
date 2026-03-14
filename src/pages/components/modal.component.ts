import { type Page, type Locator } from '@playwright/test';
import { BaseComponent } from './base.component';

export class ModalComponent extends BaseComponent {
  readonly title: Locator;
  readonly body: Locator;
  readonly closeButton: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page, rootSelector = '[data-testid="modal"]') {
    super(page, rootSelector, 'ModalComponent');

    this.title = this.root.locator('[data-testid="modal-title"]');
    this.body = this.root.locator('[data-testid="modal-body"]');
    this.closeButton = this.root.locator('[data-testid="modal-close"]');
    this.confirmButton = this.root.locator('[data-testid="modal-confirm"]');
    this.cancelButton = this.root.locator('[data-testid="modal-cancel"]');
  }

  async getTitle(): Promise<string> {
    return this.state.getText(this.title);
  }

  async confirm(): Promise<void> {
    await this.actions.click(this.confirmButton);
    await this.waitForHidden();
  }

  async cancel(): Promise<void> {
    await this.actions.click(this.cancelButton);
    await this.waitForHidden();
  }

  async close(): Promise<void> {
    await this.actions.click(this.closeButton);
    await this.waitForHidden();
  }
}