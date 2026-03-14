// src/pages/sauce/sauce-products.page.ts
import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from '../base.page';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

const SORT_VALUES: Record<SortOption, string> = {
  az: 'az',
  za: 'za',
  lohi: 'lohi',
  hilo: 'hilo',
};

/**
 * SauceDemo products/inventory page.
 */
export class SauceProductsPage extends BasePage {
  // ─── Locators ─────────────────────────────────────
  readonly productList: Locator;
  readonly productItems: Locator;
  readonly sortDropdown: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    super(page, { name: 'SauceProductsPage', path: '/inventory.html', description: 'SauceDemo product listing page' });
    this.productList = page.locator('.inventory_list');
    this.productItems = page.locator('.inventory_item');
    this.sortDropdown = page.locator('.product_sort_container');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
  }

  // ─── Actions ──────────────────────────────────────

  async sortBy(option: SortOption): Promise<void> {
    this.log.info(`Sort: ${option}`);
    await this.actions.selectOption(this.sortDropdown, { value: SORT_VALUES[option] });
  }

  async addToCart(productName: string): Promise<void> {
    this.log.info(`Add to cart: ${productName}`);
    const item = this.productItems.filter({ hasText: productName });
    const addButton = item.locator('.btn_inventory');
    await this.actions.click(addButton);
  }

  async removeFromCart(productName: string): Promise<void> {
    this.log.info(`Remove from cart: ${productName}`);
    const item = this.productItems.filter({ hasText: productName });
    const removeButton = item.locator('.btn_secondary');
    await this.actions.click(removeButton);
  }

  async goToCart(): Promise<void> {
    await this.actions.click(this.cartLink);
  }

  // ─── State ────────────────────────────────────────

  async getCartCount(): Promise<number> {
    const isVisible = await this.state.isVisible(this.cartBadge);
    if (!isVisible) return 0;
    const text = await this.state.getText(this.cartBadge);
    return parseInt(text, 10);
  }

  async getProductCount(): Promise<number> {
    return this.state.getCount(this.productItems);
  }

  async getProductNames(): Promise<string[]> {
    return this.state.getAllTexts(this.productItems.locator('.inventory_item_name'));
  }

  async getProductPrices(): Promise<number[]> {
    const texts = await this.state.getAllTexts(
      this.productItems.locator('.inventory_item_price'),
    );
    return texts.map((t) => parseFloat(t.replace('$', '')));
  }

  // ─── Assertions ───────────────────────────────────

  async assertIsLoaded(): Promise<void> {
    await expect(this.productList).toBeVisible();
  }
}
