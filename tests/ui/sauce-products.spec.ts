/**
 * SauceDemo Products Tests
 * Target: https://www.saucedemo.com/inventory.html
 */
import { test, expect } from '../../src/fixtures';

test.describe('SauceDemo — Products', () => {
  test.beforeEach(async ({ sauceLoginPage, sauceProductsPage }) => {
    await sauceLoginPage.navigate();
    await sauceLoginPage.login('standard_user', 'secret_sauce');
    await expect(sauceProductsPage.productList).toBeVisible();
  });

  // ─── Listing ───────────────────────────────────────────────

  test('inventory page shows 6 products @smoke', async ({ sauceProductsPage }) => {
    await sauceProductsPage.assertIsLoaded();
    // SauceDemo contract: exactly 6 products on the standard inventory page
    expect(await sauceProductsPage.getProductCount()).toBe(6);
  });

  test('all product names are visible @regression', async ({ sauceProductsPage }) => {
    const names = await sauceProductsPage.getProductNames();
    expect(names.length).toBe(6);
    names.forEach((name) => expect(name.length).toBeGreaterThan(0));
  });

  test('all products have valid prices @regression', async ({ sauceProductsPage }) => {
    const prices = await sauceProductsPage.getProductPrices();
    expect(prices.length).toBe(6);
    prices.forEach((price) => expect(price).toBeGreaterThan(0));
  });

  // ─── Sorting ───────────────────────────────────────────────

  test('sort by price low-to-high @regression', async ({ sauceProductsPage }) => {
    await sauceProductsPage.sortBy('lohi');
    const prices = await sauceProductsPage.getProductPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sort by price high-to-low @regression', async ({ sauceProductsPage }) => {
    await sauceProductsPage.sortBy('hilo');
    const prices = await sauceProductsPage.getProductPrices();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(sorted);
  });

  test('sort by name Z-to-A @regression', async ({ sauceProductsPage }) => {
    await sauceProductsPage.sortBy('za');
    const names = await sauceProductsPage.getProductNames();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  // ─── Cart Interaction ──────────────────────────────────────

  test('adding a product increments cart badge @smoke', async ({ sauceProductsPage }) => {
    expect(await sauceProductsPage.getCartCount()).toBe(0);
    await sauceProductsPage.addToCart('Sauce Labs Backpack');
    expect(await sauceProductsPage.getCartCount()).toBe(1);
  });

  test('adding multiple products updates cart count @regression', async ({
    sauceProductsPage,
  }) => {
    await sauceProductsPage.addToCart('Sauce Labs Backpack');
    await sauceProductsPage.addToCart('Sauce Labs Bike Light');
    expect(await sauceProductsPage.getCartCount()).toBe(2);
  });

  test('removing a product decrements cart badge @regression', async ({
    sauceProductsPage,
  }) => {
    await sauceProductsPage.addToCart('Sauce Labs Backpack');
    await sauceProductsPage.removeFromCart('Sauce Labs Backpack');
    expect(await sauceProductsPage.getCartCount()).toBe(0);
  });
});
