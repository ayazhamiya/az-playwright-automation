/**
 * SauceDemo Cart Tests
 * Target: https://www.saucedemo.com/cart.html
 */
import { test, expect } from '../../src/fixtures';

test.describe('SauceDemo — Shopping Cart', () => {
  test.beforeEach(async ({ sauceLoginPage, sauceProductsPage }) => {
    await sauceLoginPage.navigate();
    await sauceLoginPage.login('standard_user', 'secret_sauce');
    await expect(sauceProductsPage.productList).toBeVisible();
  });

  // ─── Cart Contents ─────────────────────────────────────────

  test('empty cart shows no items @smoke', async ({ sauceProductsPage, sauceCartPage }) => {
    await sauceProductsPage.goToCart();
    await sauceCartPage.assertIsEmpty();
  });

  test('added product appears in cart @smoke', async ({
    sauceProductsPage,
    sauceCartPage,
  }) => {
    await sauceProductsPage.addToCart('Sauce Labs Backpack');
    await sauceProductsPage.goToCart();
    await sauceCartPage.assertHasItem('Sauce Labs Backpack');
  });

  test('cart shows correct item count @regression', async ({
    sauceProductsPage,
    sauceCartPage,
  }) => {
    await sauceProductsPage.addToCart('Sauce Labs Backpack');
    await sauceProductsPage.addToCart('Sauce Labs Bike Light');
    await sauceProductsPage.goToCart();
    expect(await sauceCartPage.getItemCount()).toBe(2);
  });

  test('item can be removed from cart @regression', async ({
    sauceProductsPage,
    sauceCartPage,
  }) => {
    await sauceProductsPage.addToCart('Sauce Labs Backpack');
    await sauceProductsPage.goToCart();
    await sauceCartPage.removeItem('Sauce Labs Backpack');
    await sauceCartPage.assertIsEmpty();
  });

  // ─── Checkout Flow ─────────────────────────────────────────

  test('checkout button navigates to checkout step one @regression', async ({
    sauceProductsPage,
    sauceCartPage,
    page,
  }) => {
    await sauceProductsPage.addToCart('Sauce Labs Backpack');
    await sauceProductsPage.goToCart();
    await sauceCartPage.proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one/);
  });

  test('continue shopping returns to inventory @regression', async ({
    sauceProductsPage,
    sauceCartPage,
    page,
  }) => {
    await sauceProductsPage.goToCart();
    await sauceCartPage.continueShopping();
    await expect(page).toHaveURL(/inventory/);
  });
});
