import { type Page } from '@playwright/test';

/**
 * Keyboard and input device actions.
 */
export class KeyboardActions {
  constructor(private readonly page: Page) {}

  async press(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  async enter(): Promise<void> {
    await this.press('Enter');
  }

  async escape(): Promise<void> {
    await this.press('Escape');
  }

  async tab(): Promise<void> {
    await this.press('Tab');
  }

  async selectAll(): Promise<void> {
    await this.press('Control+a');
  }

  async copy(): Promise<void> {
    await this.press('Control+c');
  }

  async paste(): Promise<void> {
    await this.press('Control+v');
  }

  async undo(): Promise<void> {
    await this.press('Control+z');
  }
}