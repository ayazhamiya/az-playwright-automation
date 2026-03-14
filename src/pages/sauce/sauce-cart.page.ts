// src/pages/sauce/sauce-cart.page.ts
import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from '../base.page';

/**
 * SauceDemo shopping cart page.
 */
export class SauceCartPage extends BasePage {
  // ─── Locators ─────────────────────────────────────
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page, { name: 'SauceCartPage', path: '/cart.html', description: 'SauceDemo shopping cart page' });
    this.cartItems = page.locator('.cart_item');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  // ─── Actions ──────────────────────────────────────

  async removeItem(productName: string): Promise<void> {
    this.log.info(`Remove: ${productName}`);
    const item = this.cartItems.filter({ hasText: productName });
    const removeButton = item.locator('[data-test*="remove"]');
    await this.actions.click(removeButton);
  }

  async proceedToCheckout(): Promise<void> {
    await this.actions.click(this.checkoutButton);
    await this.wait.forNetworkIdle();
  }

  async continueShopping(): Promise<void> {
    await this.actions.click(this.continueShoppingButton);
  }

  // ─── State ────────────────────────────────────────

  async getItemCount(): Promise<number> {
    return this.state.getCount(this.cartItems);
  }

  async getItemNames(): Promise<string[]> {
    return this.state.getAllTexts(this.cartItems.locator('.inventory_item_name'));
  }

  async hasItem(productName: string): Promise<boolean> {
    const count = await this.cartItems.filter({ hasText: productName }).count();
    return count > 0;
  }

  // ─── Assertions ───────────────────────────────────

  async assertIsEmpty(): Promise<void> {
    await expect(this.cartItems).toHaveCount(0);
  }

  async assertHasItem(productName: string): Promise<void> {
    await expect(this.cartItems.filter({ hasText: productName })).toBeVisible();
  }
}
